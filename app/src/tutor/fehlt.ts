// Gemeinsame Prüfung für alle Desktop-Lektionen: Ist noch alles da, was der Schritt braucht?
// Dateien und Ordner am alten Platz (Lektion.bleibt), das richtige Element in der Zwischenablage (Schritt.ablage),
// die Fenster offen und zu sehen (Schritt.fenster, Schritt.sichtbar). Fehlt etwas, führt ein „Hoppla!“ zurück.
// Immer nur ein Handgriff auf einmal: Erst zum richtigen Ordner, dann das Anklicken.
import { aktivesFenster, findByPath } from '../core/store';
import { FsNode, Lektion, ROOT, Schritt, State } from '../core/types';
import type { Abweg } from './abweg';

const TROST = 'Das macht nichts!';

interface Wort { der: string; er: string; ihn: string }
const ORDNER: Wort = { der: 'der Ordner', er: 'Er', ihn: 'ihn' };
const FOTO: Wort = { der: 'das Foto', er: 'Es', ihn: 'es' };
const DATEI: Wort = { der: 'die Datei', er: 'Sie', ihn: 'sie' };
const wort = (n: FsNode): Wort => (n.type === 'folder' ? ORDNER : n.icon === 'image' ? FOTO : DATEI);

const ohneEndung = (n: FsNode, name: string) => (n.type === 'folder' ? name : name.replace(/\.[^.]+$/, ''));

type Weg = Pick<Abweg, 'text' | 'ziele'>;

/** Nächster Handgriff, um im Explorer zu diesem Ordner zu kommen; null = man ist schon da */
function wegZu(ordner: string, s: State): Weg | null {
  const taskleiste = ['taskleiste:Explorer', 'desktop:Explorer'];
  if (!s.explorer.open) return { text: 'Klick unten in der Taskleiste auf die gelbe Mappe, dann geht der Explorer auf.', ziele: taskleiste };
  if (aktivesFenster(s) !== 'Explorer') return { text: 'Klick unten in der Taskleiste auf die gelbe Mappe, dann kommt der Explorer nach vorn.', ziele: taskleiste };
  if (s.explorer.location === ordner) return null;
  const n = s.nodes[ordner];
  if (!n) return null;
  if (n.parentId === null) return { text: `Klick links auf „${n.name}“.`, ziele: [`seitenleiste:${n.name}`] };
  return wegZu(n.parentId, s) ?? { text: `Mach einen Doppelklick auf „${n.name}“.`, ziele: [`element:${n.name}`] };
}

/** Dateien und Ordner, die an ihrem Platz bleiben müssen: gelöscht, umbenannt oder verschoben? */
function ortAbweg(l: Lektion, s: State): Abweg | null {
  for (const pfad of l.bleibt ?? []) {
    if (findByPath(pfad, s)) continue;
    const n = Object.values(s.nodes).find((x) => x.herkunft === pfad);
    const teile = pfad.split('/');
    const name = teile.pop()!;
    const heimat = findByPath(teile.join('/'), s);
    if (!n || !heimat) continue;
    const w = wort(n);
    const mit = (kopf: string, weg: Weg): Abweg => {
      // „Speichern unter“ liegt über dem Explorer und muss erst weg
      const x = s.speichern ? { text: 'Klick im Fenster unten auf „Abbrechen“.', ziele: ['speichern-abbrechen'] } : weg;
      return { text: `${kopf} ${x.text}`, ziele: x.ziele, vorrang: true };
    };

    if (n.parentId === ROOT.trash) {
      // Diese Datei soll in dieser Lektion weg
      if (l.schritte.some(({ bis }) => 'imPapierkorb' in bis && bis.imPapierkorb === name)) continue;
      return mit(`Hoppla, ${w.der} „${n.name}“ liegt jetzt im Papierkorb. Das macht nichts, wir holen ${w.ihn} zurück!`, wegZu(ROOT.trash, s) ?? {
        text: `Mach einen Rechtsklick auf „${n.name}“ und klick auf „Wiederherstellen“.`,
        ziele: ['menue:wiederherstellen', `element:${n.name}`],
      });
    }
    if (n.parentId === heimat.id) {
      return mit(`Hoppla, ${w.der} heißt jetzt „${n.name}“. ${w.er} soll aber „${ohneEndung(n, name)}“ heißen. ${TROST}`, wegZu(heimat.id, s) ?? {
        text: `Mach einen Rechtsklick darauf, klick auf „Umbenennen“, tippe ${ohneEndung(n, name)} und drück Enter.`,
        ziele: s.renamingId === n.id ? ['umbenennen-feld'] : ['menue:umbenennen', `element:${n.name}`],
      });
    }
    const hier = s.nodes[n.parentId ?? '']?.name ?? '';
    if (l.schritte.some(({ bis }) => 'verschoben' in bis) && heimat.parentId === null) {
      return mit(`Hoppla, ${w.der} „${n.name}“ liegt jetzt bei „${hier}“. ${w.er} soll aber bei „${heimat.name}“ bleiben. ${TROST}`, wegZu(n.parentId!, s) ?? {
        text: `Zieh ${w.ihn} mit der Maus links auf „${heimat.name}“.`,
        ziele: [`element:${n.name}`],
      });
    }
    const kopf = `Hoppla, ${w.der} „${n.name}“ liegt jetzt bei „${hier}“. ${w.er} soll aber bei „${heimat.name}“ bleiben. ${TROST}`;
    if (s.clipboard?.mode === 'cut' && s.clipboard.ids.includes(n.id)) {
      return mit(kopf, wegZu(heimat.id, s) ?? {
        text: 'Mach einen Rechtsklick auf eine freie, weiße Stelle und klick auf „Einfügen“.',
        ziele: ['menue:einfuegen', 'hintergrund'],
      });
    }
    return mit(kopf, wegZu(n.parentId!, s) ?? {
      text: `Mach einen Rechtsklick auf „${n.name}“ und klick auf „Ausschneiden“.`,
      ziele: ['menue:ausschneiden', `element:${n.name}`],
    });
  }
  return null;
}

/** Liegt das richtige Element in der Zwischenablage, und wurde es kopiert (nicht ausgeschnitten)? */
function ablageAbweg(sch: Schritt, s: State): Abweg | null {
  if (!sch.ablage) return null;
  const cb = s.clipboard;
  const n = cb ? s.nodes[cb.ids.find((id) => s.nodes[id]?.herkunft === sch.ablage) ?? cb.ids[0]] : undefined;
  const richtig = n?.herkunft === sch.ablage;
  if (cb?.mode === 'copy' && richtig) return null;
  // Der Schritt „Kopieren“ selbst fängt mit leerer Zwischenablage an
  if (!cb && 'inAblage' in sch.bis) return null;
  const soll = findByPath(sch.ablage, s);
  if (!soll?.parentId) return null;
  let kopf = `Hoppla, „${soll.name}“ ist nicht mehr in der Zwischenablage. ${TROST} Wir kopieren noch mal.`;
  if (cb?.mode === 'cut' && richtig) {
    kopf = `Hoppla, das war „Ausschneiden“. Dann wäre ${wort(soll).der} hier weg. ${TROST} Wir nehmen lieber „Kopieren“.`;
  } else if (n) {
    kopf = `Hoppla, das war „${n.name}“. Wir brauchen aber „${soll.name}“. ${TROST}`;
  }
  const weg = wegZu(soll.parentId, s) ?? {
    text: `Mach einen Rechtsklick auf „${soll.name}“ und klick auf „Kopieren“.`,
    ziele: ['menue:kopieren', `element:${soll.name}`],
  };
  return { text: `${kopf} ${weg.text}`, ziele: weg.ziele, vorrang: true };
}

const PROGRAMM: Record<string, { ist: string; liegt: string; zurueck: string; symbol: string }> = {
  Editor: { ist: 'der Editor ist', liegt: 'er liegt', zurueck: 'kommt er', symbol: 'sein' },
  Fotos: { ist: 'die Fotos sind', liegt: 'sie liegen', zurueck: 'kommen sie', symbol: 'ihr' },
  Explorer: { ist: 'der Explorer ist', liegt: 'er liegt', zurueck: 'kommt er', symbol: 'sein' },
};

/** Das Fenster ist minimiert: zurück über die Taskleiste */
export function minimiertAbweg(name: string): Abweg {
  const p = PROGRAMM[name];
  return {
    text: `Hoppla, ${p.ist} noch da, ${p.liegt} nur unten in der Taskleiste. Klick dort auf ${p.symbol} Symbol, dann ${p.zurueck} zurück.`,
    ziele: [`taskleiste:${name}`],
  };
}

/** Sind die Fenster offen und zu sehen? Ist das Startmenü noch auf? */
function fensterAbweg(l: Lektion, sch: Schritt, s: State): Abweg | null {
  const { bis } = sch;
  for (const name of [...(sch.fenster ?? []), ...(sch.sichtbar ?? [])]) {
    if (s.fenster[name]) continue;
    return {
      text: `Hoppla, ${PROGRAMM[name].ist} zu. ${TROST} Klick auf den Startknopf und dann auf die Kachel „${name}“.`,
      ziele: [`startmenue:${name}`, 'startknopf'],
    };
  }
  for (const name of sch.sichtbar ?? []) {
    if (s.fenster[name].minimiert) return minimiertAbweg(name);
    if ('ereignis' in bis && bis.ereignis === 'fenster_verschoben' && s.fenster[name].maximiert) {
      return {
        text: 'Hoppla, das Fenster ist ganz groß. Dann kann man es nicht verschieben. Klick erst oben rechts auf den mittleren Knopf, dann wird es wieder kleiner.',
        ziele: [`fenster-maximieren:${name}`],
      };
    }
  }
  // Programm soll aufgehen, ist aber schon offen und nur verdeckt
  if ('fenster' in bis && bis.zustand === 'aktiv' && s.fenster[bis.fenster] && sch.ziel?.includes(`startmenue:${bis.fenster}`)) {
    const p = PROGRAMM[bis.fenster];
    return {
      text: `Hoppla, ${p.ist} schon offen. Klick unten in der Taskleiste auf ${p.symbol} Symbol, dann ${p.zurueck} nach vorn.`,
      ziele: [`taskleiste:${bis.fenster}`],
    };
  }
  const davor = l.schritte[l.schritte.indexOf(sch) - 1]?.bis;
  if (davor && 'ereignis' in davor && davor.ereignis === 'startmenue_geoeffnet' && !s.startmenue) {
    return { text: `Hoppla, das Startmenü ist wieder zu. ${TROST} Klick noch mal auf den Startknopf.`, ziele: ['startknopf'] };
  }
  return null;
}

/** Neuen Ordner anlegen und benennen: Textdokument erwischt, Ordner wieder weg, falscher Name? */
function neuerOrdnerAbweg(sch: Schritt, s: State): Abweg | null {
  const { bis } = sch;
  const neu = (pfad: string) => {
    const ort = findByPath(pfad, s)?.id;
    return Object.values(s.nodes).filter((n) => n.parentId === ort && !n.herkunft);
  };
  const NEU = {
    text: 'Mach einen Rechtsklick auf eine freie, weiße Stelle. Zeig dann auf „Neu“ und klick auf „Ordner“.',
    ziele: ['menue:neu-ordner', 'menue:neu', 'hintergrund'],
  };
  if ('neuerOrdner' in bis) {
    if (!neu(bis.neuerOrdner).some((n) => n.type === 'file' && n.icon === 'text')) return null;
    return { text: `Hoppla, das ist ein Textdokument geworden. Wir brauchen aber einen Ordner. ${TROST} ${NEU.text}`, ziele: NEU.ziele };
  }
  if (!('existiert' in bis) || bis.typ !== 'folder') return null;
  const teile = bis.existiert.split('/');
  const name = teile.pop()!;
  const ordner = neu(teile.join('/')).filter((n) => n.type === 'folder');
  const n = ordner.find((x) => x.id === s.neuId) ?? ordner[ordner.length - 1];
  if (!n) return { text: `Hoppla, der neue Ordner ist weg. ${TROST} Wir machen einfach noch einen. ${NEU.text}`, ziele: NEU.ziele };
  if (s.renamingId === n.id) return null;
  return {
    text: `Hoppla, der Ordner heißt jetzt „${n.name}“. Er soll aber „${name}“ heißen. ${TROST} Mach einen Rechtsklick darauf, klick auf „Umbenennen“, tippe ${name} und drück Enter.`,
    ziele: ['menue:umbenennen', `element:${n.name}`, 'element:neu'],
  };
}

/** Ziehen und Markieren: danebengezogen, im falschen Ordner gelandet, nicht alles markiert? */
function ziehAbweg(sch: Schritt, s: State): Abweg | null {
  const teile = 'eines' in sch.bis ? sch.bis.eines : [sch.bis];
  const bis = teile.find((b) => 'verschoben' in b);
  if (!bis || !('verschoben' in bis)) return null;
  const markieren = teile.some((b) => 'allesMarkiert' in b);
  const ziel = findByPath(bis.nach, s);
  const heimat = findByPath(bis.verschoben[0].split('/').slice(0, -1).join('/'), s);
  if (!ziel || !heimat) return null;
  const fotos = Object.values(s.nodes).filter((n) => n.herkunft && bis.verschoben.includes(n.herkunft));
  const fach = bis.nach.split('/')[0];

  // ---------- Woanders gelandet ----------
  const weg = fotos.filter((n) => n.parentId !== ziel.id && n.parentId !== heimat.id);
  if (weg.length) {
    const ort = weg[0].parentId!;
    const dort = weg.filter((n) => n.parentId === ort);
    const viele = dort.length > 1;
    const wo = ort === ROOT.trash ? 'im Papierkorb' : `bei „${s.nodes[ort].name}“`;
    const kopf = viele
      ? `Hoppla, die Fotos liegen jetzt ${wo}. ${TROST}`
      : `Hoppla, das Foto „${dort[0].name}“ liegt jetzt ${wo}. ${TROST}`;
    const el = [`element:${dort[0].name}`];
    const x = wegZu(ort, s) ?? (ort === ROOT.trash
      ? {
        text: viele
          ? 'Zieh im Weißen einen Rahmen um die Fotos. Mach dann einen Rechtsklick auf eines davon und klick auf „Wiederherstellen“.'
          : 'Mach einen Rechtsklick darauf und klick auf „Wiederherstellen“.',
        ziele: ['menue:wiederherstellen', ...el],
      }
      : {
        text: viele
          ? `Zieh im Weißen einen Rahmen um die Fotos. Fass dann eines an und zieh sie zusammen links auf „${fach}“.`
          : `Zieh es mit der Maus links auf „${fach}“.`,
        ziele: el,
      });
    return { text: `${kopf} ${x.text}`, ziele: x.ziele, vorrang: true };
  }

  const rest = fotos.filter((n) => n.parentId === heimat.id);
  if (markieren) {
    if (s.zugDaneben) {
      return { text: `Hoppla, du hast ein Foto angefasst. ${TROST} Fang lieber rechts unten im Weißen an. Dann entsteht ein Rahmen.`, ziele: ['hintergrund'] };
    }
    if (!s.selectedIds.some((id) => rest.some((n) => n.id === id))) return null;
    return { text: `Hoppla, noch sind nicht alle Fotos blau. ${TROST} Fang noch mal rechts unten im Weißen an und zieh den Rahmen weiter, bis nach links oben.`, ziele: ['hintergrund'] };
  }
  if (bis.verschoben.length > 1 && !rest.every((n) => s.selectedIds.includes(n.id))) {
    return {
      text: rest.length > 1
        ? `Hoppla, hier sind Fotos nicht mehr blau. ${TROST} Zieh noch mal im Weißen einen Rahmen um alle Fotos. Danach zieh sie zusammen links auf „${ziel.name}“.`
        : `Hoppla, ein Foto ist noch hier. ${TROST} Zieh es auch noch links auf „${ziel.name}“.`,
      ziele: rest.length > 1 ? ['hintergrund'] : rest.map((n) => `element:${n.name}`),
    };
  }
  if (s.zugDaneben) {
    return {
      text: `Hoppla, noch nicht angekommen. ${TROST} Probier es noch mal: Halte die linke Maustaste gedrückt, bis „${ziel.name}“ blau leuchtet. Erst dann loslassen.`,
      ziele: rest.map((n) => `element:${n.name}`),
    };
  }
  return null;
}

/** Beim Umbenennen aus Versehen in einen anderen Ordner gezogen */
export function umgezogenAbweg(n: FsNode, s: State): Abweg | null {
  const heimat = n.herkunft ? findByPath(n.herkunft.split('/').slice(0, -1).join('/'), s) : undefined;
  if (!heimat || heimat.parentId !== null || !n.parentId || n.parentId === heimat.id) return null;
  const w = wort(n);
  const x = wegZu(n.parentId, s) ?? { text: `Zieh ${w.ihn} mit der Maus links auf „${heimat.name}“.`, ziele: [`element:${n.name}`] };
  return { text: `Hoppla, ${w.der} „${n.name}“ liegt jetzt bei „${s.nodes[n.parentId].name}“. ${TROST} ${x.text}`, ziele: x.ziele, vorrang: true };
}

export function fehltAbweg(l: Lektion, sch: Schritt, s: State): Abweg | null {
  if (s.rueckfrage) return null;
  return ortAbweg(l, s) ?? ablageAbweg(sch, s) ?? fensterAbweg(l, sch, s) ?? neuerOrdnerAbweg(sch, s) ?? ziehAbweg(sch, s);
}
