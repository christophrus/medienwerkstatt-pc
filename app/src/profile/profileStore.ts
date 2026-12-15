// Profile: lokal im Browser gespeichert (localStorage), kein Passwort.
import { useSyncExternalStore } from 'react';
import { QUESTS } from '../core/quests';

export interface Profil {
  id: string;
  name: string;
  symbol: string;
  sprache: boolean;
  /** Beim Anklicken des Profils auf Vollbild schalten */
  vollbild: boolean;
  doppelklickMs: 600 | 900 | 1300;
  erledigt: string[];
  /** Zuletzt gestartete Lektion (für „Letztes Mal …“) */
  letzteLektion?: string;
  /** IDs der Quests, deren Anfangsszene schon gezeigt wurde */
  begonneneQuests: string[];
}

export const SYMBOLE = ['🌻', '🐟', '🌳', '⭐', '🐱', '🚲', '🍎', '🎵', '☂️', '🦋', '⚓', '🏠'];

const KEY = 'pw-profile-v1';

/** Bringt gespeicherte oder importierte Daten in Form. `null`: das ist kein Profil. */
function pruefeProfil(p: any): Profil | null {
  if (!p || typeof p.id !== 'string' || !p.id || typeof p.name !== 'string') return null;
  const texte = (x: unknown): string[] => (Array.isArray(x) ? Array.from(new Set(x.filter((y): y is string => typeof y === 'string'))) : []);
  const erledigt = texte(p.erledigt);
  // Migration: Quests, in denen schon etwas erledigt wurde, gelten als begonnen.
  const abgeleitet = QUESTS.filter((q) => q.lektionen.some((l) => erledigt.includes(l))).map((q) => q.id);
  return {
    id: p.id,
    name: p.name,
    symbol: typeof p.symbol === 'string' ? p.symbol : SYMBOLE[0],
    sprache: p.sprache !== false,
    vollbild: p.vollbild !== false,
    doppelklickMs: p.doppelklickMs === 900 || p.doppelklickMs === 1300 ? p.doppelklickMs : 600,
    erledigt,
    letzteLektion: typeof p.letzteLektion === 'string' ? p.letzteLektion : undefined,
    begonneneQuests: Array.from(new Set([...texte(p.begonneneQuests), ...abgeleitet])),
  };
}

function ladeAusSpeicher(): Profil[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.map(pruefeProfil).filter((p): p is Profil => p !== null);
  } catch {
    return [];
  }
}

let profile: Profil[] = ladeAusSpeicher();
const listeners = new Set<() => void>();

function setze(neu: Profil[]) {
  profile = neu;
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    /* Speichern nicht möglich (z. B. gesperrt) – Profil bleibt bis zum Neuladen */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Liste aller Profile (React-Hook). */
export function useProfile(): Profil[] {
  return useSyncExternalStore(subscribe, () => profile);
}

export function legeProfilAn(daten: Omit<Profil, 'id' | 'erledigt' | 'letzteLektion' | 'begonneneQuests'>): Profil {
  const p: Profil = { ...daten, id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, erledigt: [], begonneneQuests: [] };
  setze([...profile, p]);
  return p;
}

export function aendereProfil(id: string, patch: Partial<Omit<Profil, 'id'>>) {
  setze(profile.map((p) => (p.id === id ? { ...p, ...patch } : p)));
}

export function loescheProfil(id: string) {
  setze(profile.filter((p) => p.id !== id));
}

export function markiereErledigt(id: string, lektionId: string) {
  const p = profile.find((x) => x.id === id);
  if (!p || p.erledigt.includes(lektionId)) return;
  aendereProfil(id, { erledigt: [...p.erledigt, lektionId] });
}

export function merkeLetzte(id: string, lektionId: string) {
  const p = profile.find((x) => x.id === id);
  if (!p || p.letzteLektion === lektionId) return;
  aendereProfil(id, { letzteLektion: lektionId });
}

export function beginneQuest(id: string, questId: string) {
  const p = profile.find((x) => x.id === id);
  if (!p || p.begonneneQuests.includes(questId)) return;
  aendereProfil(id, { begonneneQuests: [...p.begonneneQuests, questId] });
}

// ---------- Export und Import (Profil auf einen anderen PC mitnehmen) ----------

const DATEI_FORMAT = 'pc-werkstatt-profil';

/** Inhalt der Exportdatei. Die `id` bleibt gleich: So erkennt der andere PC das Profil wieder. */
export function profilAlsDatei(p: Profil): { dateiname: string; inhalt: string } {
  const d = new Date();
  const datum = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const name = p.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'ohne Namen';
  return {
    dateiname: `PC-Werkstatt Profil ${name} ${datum}.json`,
    inhalt: JSON.stringify({ format: DATEI_FORMAT, version: 1, profil: p }, null, 2),
  };
}

export type ImportErgebnis =
  | { art: 'neu' | 'ergaenzt' | 'unveraendert'; profil: Profil }
  | { art: 'fehler' };

/**
 * Übernimmt ein Profil aus einer Exportdatei. Ist es auf diesem PC schon da, kommt der Lernstand
 * dazu: Was hier schon geschafft ist, geht nie verloren; Name, Bild und Einstellungen bleiben.
 */
export function importiereProfil(inhalt: string): ImportErgebnis {
  let neu: Profil | null = null;
  try {
    const data = JSON.parse(inhalt);
    if (data?.format === DATEI_FORMAT) neu = pruefeProfil(data.profil);
  } catch {
    /* keine JSON-Datei */
  }
  if (!neu || !neu.name.trim()) return { art: 'fehler' };

  const alt = profile.find((p) => p.id === neu!.id);
  if (!alt) {
    const p: Profil = { ...neu, name: neu.name.trim().slice(0, 24), symbol: SYMBOLE.includes(neu.symbol) ? neu.symbol : SYMBOLE[0] };
    setze([...profile, p]);
    return { art: 'neu', profil: p };
  }
  const dazu = neu.erledigt.filter((l) => !alt.erledigt.includes(l));
  if (dazu.length === 0) return { art: 'unveraendert', profil: alt };
  const p: Profil = {
    ...alt,
    erledigt: [...alt.erledigt, ...dazu],
    letzteLektion: neu.letzteLektion ?? alt.letzteLektion,
    begonneneQuests: Array.from(new Set([...alt.begonneneQuests, ...neu.begonneneQuests])),
  };
  setze(profile.map((x) => (x.id === p.id ? p : x)));
  return { art: 'ergaenzt', profil: p };
}
