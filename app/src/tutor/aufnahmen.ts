// Fertige Tonaufnahmen (erzeugt mit tools/vertonen.mjs). Was hier fehlt, liest die Computerstimme.
import liste from '../stimmen/aufnahmen.json';
import { fuelle } from '../core/quests';
import type { Figur } from './speech';

interface Aufnahme { figur: string; text: string; datei: string }
const ALLE = liste as Aufnahme[];
const DATEIEN = import.meta.glob<string>('../stimmen/*.mp3', { query: '?inline', import: 'default', eager: true });

/** Für die Namensnennung (Bedingung von ElevenLabs im kostenlosen Tarif) */
export const HAT_AUFNAHMEN = ALLE.length > 0;

/** Texte mit {name} kommen hier schon gefüllt an. Die Aufnahme selbst sagt den Namen nicht. */
let profilName = '';
export function setzeProfilName(name: string) { profilName = name; }

/** Tonquellen für alle Teile, oder null, wenn auch nur einer fehlt (sonst wechselt mittendrin die Stimme). */
export function findeAufnahmen(teile: string[], figur: Figur): string[] | null {
  const quellen: string[] = [];
  for (const teil of teile) {
    const a = ALLE.find((x) => x.figur === figur && fuelle(x.text, profilName) === teil);
    const quelle = a && DATEIEN[`../stimmen/${a.datei}`];
    if (!quelle) return null;
    quellen.push(quelle);
  }
  return quellen.length ? quellen : null;
}
