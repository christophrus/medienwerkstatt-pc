// Alle Texte, die in einer Station vorgelesen werden, mit Figur. Grundlage für tools/vertonen.mjs.
import { Quest, Sprecher } from './types';
import { QUESTS, feierText, folgeLektion } from './quests';
import { LEKTIONEN } from './lessons';

export const GUT_GEMACHT = 'Gut gemacht!';
/** Kommt am Ende der letzten Aufgabe ohne Klicken: Ab jetzt geht es nicht mehr alles von allein weiter. */
export const KNOPF_ERKLAERUNG = 'Klicken kannst du jetzt! Darum gibt es ab jetzt unten rechts einen Knopf. Wenn es nicht weitergeht, schau immer dort nach. Klick jetzt auf „Weiter zur nächsten Aufgabe“.';

/** Wenn jemand die Tasten auf dem gezeichneten Bild anklickt */
export const ECHTE_TASTATUR = 'Die Tastatur auf dem Bildschirm ist nur ein Bild. Sie hilft dir beim Suchen. Drück die Taste bitte auf deiner echten Tastatur, die vor dir steht.';

export interface Sprechtext { figur: Sprecher; text: string }

export function sprechtexte(questId: string): Sprechtext[] {
  const quest = QUESTS.find((q) => q.id === questId);
  if (!quest) throw new Error(`Station ${questId} gibt es nicht`);
  const alle: Sprechtext[] = [];
  const dazu = (figur: Sprecher, text: string) => {
    if (!alle.some((x) => x.figur === figur && x.text === text)) alle.push({ figur, text });
  };
  const sag = (x: { sprecher: Sprecher; text: string }) => dazu(x.sprecher, x.text);

  quest.anfang.forEach(sag);
  for (const id of quest.lektionen) {
    const l = LEKTIONEN.find((x) => x.id === id);
    if (!l) continue;
    l.intro.forEach(sag);
    for (const s of l.schritte) {
      if (s.einwurf) sag(s.einwurf);
      sag(s);
      dazu('ilona', s.tipp);
      dazu(s.sprecher, GUT_GEMACHT);
    }
    l.erfolg.forEach(sag);
    if (l.ueberleitung) sag(l.ueberleitung);
    if (l.ohneKlick && !LEKTIONEN.find((x) => x.id === folgeLektion(id))?.ohneKlick) dazu('ilona', KNOPF_ERKLAERUNG);
  }
  if (quest.id === 'q2') dazu('ilona', ECHTE_TASTATUR);
  quest.ende.forEach(sag);
  dazu(feierSprecher(quest), feierText(quest));
  return alle;
}

/** Die Feier spricht, wer zuletzt dran war. */
const feierSprecher = (q: Quest): Sprecher => q.ende[q.ende.length - 1]?.sprecher ?? 'ilona';
