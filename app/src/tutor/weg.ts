// Hilfsfunktionen für den Weg: robust gegen Lektionen, die (noch) nicht existieren.
import { QUESTS } from '../core/quests';
import { lektion } from '../core/lessons';
import type { Quest } from '../core/types';

export const vorhanden = (id: string) => !!lektion(id);

/** Alle vorhandenen Lektions-IDs in Wegreihenfolge. */
export const alleIds = () => QUESTS.flatMap((q) => q.lektionen).filter(vorhanden);

/** Empfohlene nächste Aufgabe (wie naechsteLektion, überspringt aber noch nicht vorhandene Lektionen). */
export function naechsteVorhandene(erledigt: string[]): string | undefined {
  return alleIds().find((id) => !erledigt.includes(id));
}

/** Aufgabe nach `id` (wie folgeLektion, überspringt noch nicht vorhandene Lektionen). */
export function folgeVorhanden(id: string): string | undefined {
  const alle = alleIds();
  const i = alle.indexOf(id);
  return i >= 0 ? alle[i + 1] : undefined;
}

/** Vorherige vorhandene Aufgabe in derselben Quest (oder undefined am Quest-Anfang). */
export function vorherInQuest(id: string): string | undefined {
  const q = QUESTS.find((x) => x.lektionen.includes(id));
  if (!q) return undefined;
  const ids = q.lektionen.filter(vorhanden);
  const i = ids.indexOf(id);
  return i > 0 ? ids[i - 1] : undefined;
}

/** Noch keine Aufgabe geschafft, in der man „Los geht’s“ klicken muss? Dann wird der Knopf unten rechts erklärt. */
export const knopfNochNeu = (erledigt: string[]) => !erledigt.some((id) => vorhanden(id) && !lektion(id)?.ohneKlick);

export const questFertig = (q: Quest, erledigt: string[]) =>
  q.lektionen.length > 0 && q.lektionen.every((id) => erledigt.includes(id));

export const questVorhanden = (q: Quest) => q.lektionen.some(vorhanden);

export const alleErledigt = (erledigt: string[]) => QUESTS.every((q) => questFertig(q, erledigt));
