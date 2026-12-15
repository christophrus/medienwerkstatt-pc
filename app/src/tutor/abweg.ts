// Abwege rund um den Editor und „Speichern unter“: Was ist schiefgegangen, und wie geht es zurück?
// Die Wege im Explorer (falscher Ordner, Explorer zu) prüft LessonView selbst.
import { editorGeaendert, pathOf, textFertig } from '../core/store';
import { Lektion, Schritt, State } from '../core/types';

export interface Abweg { text: string; ziele: string[] }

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
      if (hier === ziel) return null;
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
    if (n && platz !== null && platz !== ziel) {
      return {
        text: `Hoppla, „${n.name}“ liegt jetzt bei „${platz.split('/').pop()}“. Sie soll aber in den Ordner „${teile[teile.length - 1]}“. Das macht nichts! Klick oben im Editor auf „Datei“ und dann auf „Speichern unter …“.`,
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
