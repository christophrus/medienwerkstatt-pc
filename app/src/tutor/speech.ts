// Vorlesen. Alles läuft über sprich(): Gibt es eine fertige Aufnahme (aufnahmen.ts), wird sie abgespielt,
// sonst spricht die Computerstimme des Browsers.
import { findeAufnahmen } from './aufnahmen';

export type Figur = 'ilona' | 'klaus';

const WEIBLICH = ['katja', 'hedda', 'vicki', 'marlene', 'anna', 'petra', 'amala', 'seraphina', 'google deutsch', 'female', 'weiblich'];
const MAENNLICH = ['stefan', 'conrad', 'hans', 'markus', 'killian', 'florian', 'male', 'männlich'];

function deutscheStimmen(): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === 'undefined') return [];
  return speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('de'));
}

function waehleStimme(figur: Figur): { voice?: SpeechSynthesisVoice; pitch: number } {
  const de = deutscheStimmen();
  if (de.length === 0) return { pitch: 1 };
  const passt = (v: SpeechSynthesisVoice, liste: string[]) => liste.some((n) => v.name.toLowerCase().includes(n));
  const gewuenscht = figur === 'ilona' ? WEIBLICH : MAENNLICH;
  const gegenteil = figur === 'ilona' ? MAENNLICH : WEIBLICH;
  const treffer =
    de.find((v) => passt(v, gewuenscht) && v.lang === 'de-DE') ??
    de.find((v) => passt(v, gewuenscht)) ??
    de.find((v) => !passt(v, gegenteil) && v.lang === 'de-DE') ??
    de[0];
  // Gibt es nur eine Stimme, unterscheiden wir die Figuren über die Tonhöhe.
  const eindeutig = passt(treffer, gewuenscht);
  return { voice: treffer, pitch: eindeutig ? 1 : figur === 'ilona' ? 1.15 : 0.8 };
}

export function istSprachausgabeMoeglich(): boolean {
  return typeof speechSynthesis !== 'undefined';
}

// ---------- Stimmen laden ----------
// Chrome liefert die Stimmen erst kurz nach dem Start (Ereignis 'voiceschanged'). Wer vorher spricht,
// bekommt die Standardstimme, und das Programm hält die Sprachausgabe für nicht vorhanden.
// Deshalb wartet jede Ausgabe, bis die Stimmen da sind (höchstens 3 s nach dem Start).
let stimmenGeladen = false;
const wartende: (() => void)[] = [];
function stimmenSindDa() {
  if (stimmenGeladen) return;
  stimmenGeladen = true;
  wartende.splice(0).forEach((f) => f());
}
if (istSprachausgabeMoeglich()) {
  if (speechSynthesis.getVoices().length > 0) stimmenGeladen = true;
  else {
    speechSynthesis.addEventListener?.('voiceschanged', () => { if (speechSynthesis.getVoices().length > 0) stimmenSindDa(); });
    window.setTimeout(stimmenSindDa, 3000);
  }
} else stimmenGeladen = true;
function nachDenStimmen(f: () => void) {
  if (!stimmenGeladen && speechSynthesis.getVoices().length > 0) stimmenSindDa();
  if (stimmenGeladen) f(); else wartende.push(f);
}

// ---------- Spricht gerade jemand? (damit die Übungsfläche erst danach frei wird) ----------
let spricht = false;
let sicherheit = 0;
const hoerer = new Set<() => void>();
function setzeSpricht(wert: boolean) {
  if (spricht === wert) return;
  spricht = wert;
  hoerer.forEach((f) => f());
}
/** Ob gerade vorgelesen wird. Für useSyncExternalStore. */
export const sprichtGerade = () => spricht;
export function beiSprechwechsel(f: () => void): () => void {
  hoerer.add(f);
  return () => { hoerer.delete(f); };
}

/** Wie weit der aktuelle Text ist (0 bis 1), für den Balken auf der gesperrten Übungsfläche. */
let stand: () => number = () => 0;
export const sprechStand = () => stand();

/** Direkt nach cancel() verschluckt Chrome manchmal den nächsten Satz. Darum merken, wann zuletzt abgebrochen wurde. */
let letzterAbbruch = -Infinity;
/** Die Aufnahme, die gerade läuft */
let ton: HTMLAudioElement | null = null;
const ABBRUCH_PAUSE_MS = 200;
function abbrechen() {
  if (ton) { ton.onended = null; ton.onerror = null; ton.onplaying = null; ton.pause(); ton = null; }
  if (!istSprachausgabeMoeglich()) return;
  if (speechSynthesis.speaking || speechSynthesis.pending || speechSynthesis.paused) {
    protokoll('cancel', `speaking=${speechSynthesis.speaking} pending=${speechSynthesis.pending} paused=${speechSynthesis.paused}`);
    speechSynthesis.cancel();
    letzterAbbruch = Date.now();
  }
}

// ---------- Protokoll (zum Nachsehen, wenn die Stimme hakt: index.html?sprachlog) ----------
export interface ProtokollEintrag { t: number; was: string; text: string }
let protokollListe: ProtokollEintrag[] = [];
const protokollHoerer = new Set<() => void>();
const START = Date.now();
export function protokoll(was: string, text = '') {
  protokollListe = [...protokollListe.slice(-59), { t: Date.now() - START, was, text }];
  protokollHoerer.forEach((f) => f());
}
export const protokollEintraege = () => protokollListe;
export function beiProtokoll(f: () => void): () => void {
  protokollHoerer.add(f);
  return () => { protokollHoerer.delete(f); };
}

export function stoppeVorlesen() {
  token++;
  clearInterval(beobachter);
  clearTimeout(sicherheit);
  setzeSpricht(false);
  abbrechen();
}

let token = 0;
/** Chrome räumt Sprach-Objekte weg, die niemand mehr festhält – dann kommt nie ein „Ende“. Deshalb festhalten. */
let aktuell: SpeechSynthesisUtterance | null = null;
let beobachter = 0;

/**
 * Liest einen Text mit der Stimme der Figur vor. Bricht vorherige Ausgabe ab.
 * Mehrere Texte (Liste) werden nacheinander gesprochen.
 * `onEnde(echt)` kommt genau einmal: `echt` = es wurde wirklich gesprochen (false: Browser hat nie angefangen).
 */
export function sprich(eingabe: string | string[], figur: Figur, onEnde?: (echt: boolean) => void) {
  const teile = (Array.isArray(eingabe) ? eingabe : [eingabe]).filter(Boolean);
  const text = teile.join(' ');
  token++;
  const mein = token;
  protokoll(`gewünscht (${figur})`, text.slice(0, 40));
  clearInterval(beobachter);
  clearTimeout(sicherheit);
  const quellen = findeAufnahmen(teile, figur);
  if ((!quellen && !istSprachausgabeMoeglich()) || !text) return;
  abbrechen();
  stand = () => 0;
  setzeSpricht(true);
  if (quellen) {
    spieleAb(quellen, text, onEnde, mein, () => {
      if (istSprachausgabeMoeglich()) nachDenStimmen(() => { if (mein === token) sprichJetzt(text, figur, onEnde, mein); });
      else { setzeSpricht(false); onEnde?.(false); }
    });
    return;
  }
  if (!stimmenGeladen) {
    // Schon sperren, solange die Stimmen laden – danach richtig sprechen.
    nachDenStimmen(() => { if (mein === token) sprichJetzt(text, figur, onEnde, mein); });
    return;
  }
  sprichJetzt(text, figur, onEnde, mein);
}

/** Spielt fertige Aufnahmen nacheinander ab. Geht das gar nicht erst los, übernimmt `ersatz` (Computerstimme). */
function spieleAb(quellen: string[], text: string, onEnde: ((echt: boolean) => void) | undefined, mein: number, ersatz: () => void) {
  const kurz = text.slice(0, 40);
  let gestartet = false;
  let erledigt = false;
  const schluss = (grund: string) => {
    if (erledigt || mein !== token) return;
    erledigt = true;
    clearTimeout(sicherheit);
    abbrechen();
    protokoll(`Aufnahme Ende (${grund})`, kurz);
    if (!gestartet) { ersatz(); return; }
    setzeSpricht(false);
    onEnde?.(true);
  };
  const teil = (i: number) => {
    const a = new Audio(quellen[i]);
    ton = a;
    stand = () => (i + (a.duration > 0 ? a.currentTime / a.duration : 0)) / quellen.length;
    a.onplaying = () => { gestartet = true; protokoll(`Aufnahme ${i + 1} von ${quellen.length}`, kurz); };
    a.onended = () => { if (i + 1 < quellen.length) teil(i + 1); else schluss('fertig'); };
    a.onerror = () => schluss('Fehler');
    a.play().catch(() => { if (ton === a) schluss('nicht abspielbar'); });
  };
  sicherheit = window.setTimeout(() => schluss('Sicherheitsnetz'), text.length * 130 + 6000);
  teil(0);
}

function sprichJetzt(text: string, figur: Figur, onEnde: ((echt: boolean) => void) | undefined, mein: number) {
  const { voice, pitch } = waehleStimme(figur);
  let gestartet = false;
  let beendet = false;
  let versuch = 0;
  let t0 = 0;
  const kurz = text.slice(0, 40);

  const fertig = (grund: string) => {
    if (beendet) return;
    beendet = true;
    if (mein !== token) return;
    protokoll(`Ende (${grund})`, kurz);
    clearInterval(beobachter);
    clearTimeout(sicherheit);
    aktuell = null;
    setzeSpricht(false);
    onEnde?.(gestartet);
  };

  const neu = () => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    if (voice) u.voice = voice;
    u.rate = 0.9;
    u.pitch = pitch;
    // Manche Stimmen melden jedes Wort, sonst wird die Dauer geschätzt.
    let beginn = 0;
    let zeichen = -1;
    u.onboundary = (e) => { zeichen = e.charIndex; };
    stand = () => (!beginn ? 0 : zeichen >= 0 ? zeichen / text.length : Math.min(0.95, (Date.now() - beginn) / (text.length * 75)));
    u.onstart = () => {
      if (aktuell !== u) return;
      gestartet = true;
      beginn = Date.now();
      protokoll(`Start nach ${Date.now() - t0} ms`, kurz);
    };
    u.onend = () => { if (aktuell === u) fertig('Meldung'); };
    u.onerror = (e) => {
      if (aktuell !== u) return;
      protokoll(`Fehler: ${e.error}`, kurz);
      if (e.error !== 'interrupted' && e.error !== 'canceled') fertig('Fehler');
    };
    aktuell = u;
    return u;
  };

  const los = () => {
    if (mein !== token) return;
    t0 = Date.now();
    // Chrome kann im Zustand „angehalten“ hängen bleiben – dann spricht es erst viel später.
    if (speechSynthesis.paused) speechSynthesis.resume();
    protokoll(`speak (${voice?.name ?? 'Standardstimme'}${versuch ? ', 2. Versuch' : ''})`, kurz);
    speechSynthesis.speak(neu());
    clearInterval(beobachter);
    beobachter = window.setInterval(() => {
      if (mein !== token) { clearInterval(beobachter); return; }
      const lauf = Date.now() - t0;
      if (gestartet) {
        // Nicht nur auf die Ende-Meldung verlassen: selbst nachsehen, ob Chrome noch spricht.
        if (!speechSynthesis.speaking && !speechSynthesis.pending) fertig('nachgesehen');
      } else if (lauf > 1500 && versuch === 0) {
        // Hängt die Warteschlange (Satz startet nicht)? Chrome zurücksetzen und noch einmal versuchen.
        versuch = 1;
        protokoll('startet nicht – setze Sprachausgabe zurück', kurz);
        clearInterval(beobachter);
        speechSynthesis.cancel();
        letzterAbbruch = Date.now();
        window.setTimeout(los, ABBRUCH_PAUSE_MS);
      } else if (lauf > 2500) {
        fertig('nie gestartet');
      }
    }, 250);
    clearTimeout(sicherheit);
    sicherheit = window.setTimeout(() => fertig('Sicherheitsnetz'), text.length * 130 + 6000);
  };
  // Direkt nach cancel() verschluckt Chrome manchmal den nächsten Satz – kurz warten.
  const warte = letzterAbbruch + ABBRUCH_PAUSE_MS - Date.now();
  if (warte > 0) window.setTimeout(los, warte); else los();
}

/**
 * Gespräche laufen von allein weiter: Text (ggf. vorlesen) und danach nach `nachMs`
 * automatisch `fertig` aufrufen. Wird wirklich gesprochen, geht es nach dem Satzende weiter;
 * sonst nach der Lesezeit (Textlänge×90 ms + 2 s). Liefert eine Funktion zum Abbrechen.
 */
export function sprichUndWarte(text: string, figur: Figur, vorlesen: boolean, fertig: () => void, nachMs = 1500): () => void {
  let timer = 0;
  let erledigt = false;
  let abgebrochen = false;
  const nach = (ms: number) => {
    if (erledigt) return;
    erledigt = true;
    stand = () => 1;
    clearTimeout(timer);
    clearTimeout(netz);
    timer = window.setTimeout(fertig, ms);
  };
  const lesezeit = text.length * 90 + 2000;
  const start = Date.now();
  let netz = 0;
  if (vorlesen && (istSprachausgabeMoeglich() || findeAufnahmen([text], figur))) {
    // Sicherheitsnetz: z. B. wenn „Noch mal vorlesen“ diesen Satz ersetzt hat und sein Ende nie kommt
    netz = window.setTimeout(() => nach(nachMs), text.length * 130 + 8000);
    sprich(text, figur, (echt) => {
      if (abgebrochen) return;
      if (echt) nach(nachMs);
      else timer = window.setTimeout(() => nach(0), Math.max(0, lesezeit - (Date.now() - start)));
    });
  } else {
    stand = () => (Date.now() - start) / lesezeit;
    timer = window.setTimeout(fertig, lesezeit);
  }
  return () => { abgebrochen = true; erledigt = true; clearTimeout(timer); clearTimeout(netz); };
}
