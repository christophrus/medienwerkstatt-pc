// Abwege rund um den Editor, „Speichern unter“ und das Umbenennen: Was ist schiefgegangen, und wie geht es zurück?
// Die Wege im Explorer (falscher Ordner, Explorer zu) prüft LessonView selbst.
import { editorGeaendert, pathOf, textFertig, vonUrsprung } from '../core/store';
import { Bedingung, Lektion, ROOT, Schritt, State } from '../core/types';

import { minimiertAbweg, umgezogenAbweg } from './fehlt';

export interface Abweg {
  text: string;
  ziele: string[];
  /** Gilt auch dann, wenn man gerade im falschen Ordner ist (der Rückweg führt dorthin) */
  vorrang?: boolean;
}

const EDITOR_EREIGNISSE = [
  'text', 'editor_menue_geoeffnet', 'speichern_dialog_geoeffnet', 'gespeichert', 'rueckfrage_geoeffnet',
];

/** Geht dieser Schritt nur bei offenem Editor? */
export function brauchtEditor({ bis }: Schritt): boolean {
  return 'speichernOrt' in bis || 'editorGespeichertUndZu' in bis || ('ereignis' in bis && EDITOR_EREIGNISSE.includes(bis.ereignis));
}

const DATEI_MENUE = ['menue:speichern-unter', 'editor-menue:datei'];

/**
 * Schritt „Rückfrage beantworten“: Alle Umwege führen zurück zum X und zur Rückfrage. So ist der Editor
 * am Ende immer zu, und der neue Satz ist gespeichert.
 * Die Texte bleiben beim Tippen gleich: Ein neuer Text würde vorgelesen und dabei die Tastatur sperren.
 */
function schliessAbweg(datei: string, s: State): Abweg | null {
  if (s.rueckfrage) return null;
  const X = 'fenster-schliessen:Editor';
  if (!s.fenster.Editor) {
    if (!s.verworfen) return null;
    return {
      text: `Hoppla, jetzt wurde nicht gespeichert, und dein neuer Satz ist weg. Das macht nichts, wir holen ihn zurück! Mach einen Doppelklick auf „${datei}“.`,
      ziele: [`element:${datei}`, 'taskleiste:Explorer'],
    };
  }
  if (s.verworfen) {
    return {
      text: 'Hoppla, hier fehlt dein neuer Satz. Klick unter den Text und tippe noch mal: Eintritt frei. Danach klick oben rechts auf das X, und dann auf „Speichern“.',
      ziele: [textFertig() ? X : 'editor-textfeld'],
    };
  }
  return editorGeaendert(s)
    ? { text: 'Hoppla, die Frage ist wieder zu. Klick noch mal oben rechts auf das X, und dann auf „Speichern“.', ziele: [X] }
    : { text: 'Hoppla, der Editor ist noch offen. Gespeichert ist schon alles. Klick jetzt oben rechts auf das X.', ziele: [X] };
}

export function editorAbweg(l: Lektion, sch: Schritt, s: State): Abweg | null {
  if (!brauchtEditor(sch)) return null;
  const { bis } = sch;
  const ereignis = 'ereignis' in bis ? bis.ereignis : null;
  /** Datei, um die es in der Lektion geht (wenn sie schon gespeichert ist) */
  const datei = Object.keys(l.start.inhalte ?? {})[0]?.split('/').pop();

  if (s.fenster.Editor?.minimiert && !s.rueckfrage) return minimiertAbweg('Editor');
  if ('editorGespeichertUndZu' in bis) return schliessAbweg(datei ?? '', s);

  if (!s.fenster.Editor) {
    return datei
      ? {
        text: `Hoppla, der Editor ist zu. Das macht nichts! Mach einen Doppelklick auf „${datei}“, dann geht die Datei wieder auf.`,
        ziele: [`element:${datei}`, 'taskleiste:Explorer'],
      }
      : {
        text: 'Hoppla, der Editor ist zu, und der Text ist weg. Das macht nichts! Öffne den Editor noch mal mit dem Startknopf und schreib deinen Text neu.',
        ziele: ['startmenue:Editor', 'startknopf'],
      };
  }
  if (s.rueckfrage) return null;

  // ---------- Speichern am richtigen Ort ----------
  const ziel = 'speichernOrt' in bis ? bis.speichernOrt : ereignis === 'gespeichert' && 'ort' in bis ? bis.ort : undefined;
  if (ziel) {
    const teile = ziel.split('/');
    if (s.speichern) {
      const hier = pathOf(s.speichern.ort, s);
      if (hier.toLowerCase() === ziel.toLowerCase()) return null;
      const name = s.nodes[s.speichern.ort]?.name ?? '';
      if (ziel.startsWith(`${hier}/`)) {
        // Schon auf dem richtigen Weg. Beim Ordner-Schritt sagt das der Schritttext selbst.
        if (ereignis !== 'gespeichert') return null;
        const naechster = teile[hier.split('/').length];
        return {
          text: `Hoppla, hier ist noch nicht der richtige Platz. Öffne erst den Ordner „${naechster}“ mit einem Doppelklick.`,
          ziele: [`speichern-ordner:${naechster}`],
        };
      }
      // „Speichern unter“ beginnt immer bei den Dokumenten: Im ersten Ordner-Schritt ist das kein Abweg.
      if (hier === 'Dokumente' && teile.length === 1) return null;
      return {
        text: `Hoppla, du bist gerade bei „${name}“. Das macht nichts! Klick im Fenster links auf „${teile[0]}“.`,
        ziele: [`speichern-seitenleiste:${teile[0]}`],
      };
    }
    const n = s.editor.dateiId ? s.nodes[s.editor.dateiId] : undefined;
    const platz = n?.parentId ? pathOf(n.parentId, s) : null;
    if (n && platz !== null && platz.toLowerCase() !== ziel.toLowerCase()) {
      return {
        text: `Hoppla, „${n.name}“ liegt jetzt bei „${platz.split('/').pop()}“. Sie soll aber in den Ordner „${teile[teile.length - 1]}“. Das macht nichts! Klick oben im Editor auf „Datei“ und dann auf „Speichern unter …“.`,
        ziele: DATEI_MENUE,
      };
    }
    const soll = 'name' in bis ? bis.name : undefined;
    if (n && soll && n.name.toLowerCase() !== soll.toLowerCase()) {
      return {
        text: `Hoppla, die Datei heißt jetzt „${n.name}“. Sie soll aber „${ohneEndung(soll)}“ heißen. Das macht nichts! Klick oben im Editor auf „Datei“ und dann auf „Speichern unter …“.`,
        ziele: DATEI_MENUE,
      };
    }
    if (!n) {
      return {
        text: 'Hoppla, das Fenster zum Speichern ist zu. Das macht nichts! Klick oben im Editor auf „Datei“ und dann auf „Speichern unter …“.',
        ziele: DATEI_MENUE,
      };
    }
  }

  // ---------- Nichts zu speichern (z. B. nach „Nicht speichern“ neu geöffnet) ----------
  if (datei && !editorGeaendert(s)) {
    if (ereignis === 'rueckfrage_geoeffnet') {
      return {
        text: 'Hoppla, es ist schon alles gespeichert. Dann fragt der Computer nicht. Schreib noch etwas dazu, zum Beispiel: Bis bald! Danach klick auf das X.',
        ziele: ['editor-textfeld'],
      };
    }
  }
  return null;
}

const ohneEndung = (name: string) => name.replace(/\.[^.]+$/, '');

/** Um welche Datei geht es in diesem Umbenennen-Schritt (ursprünglicher Name)? */
function umbenennDatei(b: Bedingung): string | null {
  if ('umbenannt' in b) return b.umbenannt;
  if ('wirdUmbenannt' in b) return b.wirdUmbenannt;
  if ('eines' in b) return b.eines.map(umbenennDatei).find((x) => x !== null) ?? null;
  return null;
}

/** Umbenennen: Foto gelöscht, falsches Foto erwischt, vertippt oder Namensfeld wieder zu. */
export function umbenennAbweg(l: Lektion, sch: Schritt, s: State): Abweg | null {
  const alt = umbenennDatei(sch.bis);
  const datei = alt ? vonUrsprung(alt, s) : undefined;
  if (!alt || !datei) return null;

  if (datei.parentId === ROOT.trash) {
    return {
      text: `Hoppla, das Foto liegt jetzt im Papierkorb. Das macht nichts, wir holen es zurück! Klick links auf „Papierkorb“. Mach dort einen Rechtsklick auf „${datei.name}“ und klick auf „Wiederherstellen“.`,
      ziele: ['menue:wiederherstellen', `element:${datei.name}`, 'seitenleiste:Papierkorb', 'desktop:Papierkorb'],
      vorrang: true,
    };
  }

  const umgezogen = umgezogenAbweg(datei, s);
  if (umgezogen) return umgezogen;

  // ---------- Ein anderes Element erwischt ----------
  const nr = l.schritte.indexOf(sch);
  /** Neuer Name, den ein früherer Schritt diesem Element gegeben hat, sonst der ursprüngliche */
  const richtig = (urname: string) => {
    for (const { bis } of l.schritte.slice(0, nr)) {
      if ('umbenannt' in bis && bis.umbenannt === urname) return bis.zu.split('/').pop()!;
    }
    return urname;
  };
  const falsch = Object.values(s.nodes).find((n) => n.urname && n.id !== datei.id && n.parentId !== ROOT.trash
    && n.name.toLowerCase() !== richtig(n.urname).toLowerCase()
    // Ein späteres Foto schon richtig benannt: prima, das ist kein Abweg
    && !l.schritte.some(({ bis }) => 'umbenannt' in bis && bis.umbenannt === n.urname && pathOf(n.id, s).toLowerCase() === bis.zu.toLowerCase()));
  if (falsch) {
    return {
      text: `Hoppla, das war ein anderes Foto. Es heißt jetzt „${falsch.name}“. Das macht nichts! Mach einen Rechtsklick darauf, klick auf „Umbenennen“, tippe ${ohneEndung(richtig(falsch.urname!))} und drück Enter.`,
      ziele: s.renamingId === falsch.id ? ['umbenennen-feld'] : ['menue:umbenennen', `element:${falsch.name}`],
    };
  }
  if (s.renamingId === datei.id) return null;
  const offen = s.renamingId ? s.nodes[s.renamingId] : undefined;
  if (offen) {
    return {
      text: `Hoppla, das ist „${offen.name}“, also etwas anderes. Klick auf eine freie, weiße Stelle, dann behält es seinen Namen. Danach mach einen Rechtsklick auf „${datei.name}“.`,
      ziele: ['hintergrund'],
    };
  }

  if (!('umbenannt' in sch.bis)) return null;
  const ziele = ['menue:umbenennen', `element:${datei.name}`];
  const neu = ohneEndung(sch.bis.zu.split('/').pop()!);
  if (datei.urname && datei.name !== alt) {
    if (pathOf(datei.id, s).toLowerCase() === sch.bis.zu.toLowerCase()) return null;
    return {
      text: `Hoppla, das Foto heißt jetzt „${datei.name}“. Es soll aber „${neu}“ heißen. Das macht nichts! Mach einen Rechtsklick darauf und klick wieder auf „Umbenennen“.`,
      ziele,
    };
  }
  // Das Namensfeld war schon offen (Schritt davor) und ist ohne neuen Namen zugegangen
  const davor = l.schritte[nr - 1]?.bis;
  if (davor && 'wirdUmbenannt' in davor && davor.wirdUmbenannt === alt) {
    return {
      text: `Hoppla, das Feld für den Namen ist wieder zu. Das macht nichts! Mach noch mal einen Rechtsklick auf „${datei.name}“ und klick auf „Umbenennen“.`,
      ziele,
    };
  }
  return null;
}
