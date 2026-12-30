// Vollbild: Browser erlauben das erst nach einem Klick, deshalb schaltet das Anklicken des Profils um.
// Das Kreuz, das Chrome am oberen Bildrand einblendet, kann eine Seite nicht abschalten. Darum fragt die App nach,
// sobald das Vollbild endet: Ein Klick, und es geht dort weiter, wo man war.
import { useEffect, useRef, useSyncExternalStore } from 'react';

const aktiv = () => !!document.fullscreenElement;
/** Vollbild über F11 oder die Verknüpfung: Das kann die Seite nicht selbst beenden, also lassen wir es in Ruhe. */
const vomBrowser = () => !aktiv() && matchMedia('(display-mode: fullscreen)').matches;

/** Soll die App im Vollbild laufen? Endet es trotzdem, kommt die Rückfrage. */
let gewuenscht = false;
let frage = false;
const hoerer = new Set<() => void>();
function setzeFrage(ja: boolean) {
  if (frage === ja) return;
  frage = ja;
  hoerer.forEach((f) => f());
}
document.addEventListener('fullscreenchange', () => setzeFrage(gewuenscht && !aktiv()));

/** Solange die Rückfrage offen ist, wartet das Gespräch. */
export const useVollbildFrage = () => useSyncExternalStore((f) => { hoerer.add(f); return () => { hoerer.delete(f); }; }, () => frage);

interface Tastatursperre { lock?: (tasten: string[]) => Promise<void> }

/** Esc beendet das Vollbild dann nur noch, wenn man es lange gedrückt hält. Kurz gedrückt schließt es weiter z. B. Menüs. */
async function sperreEscape() {
  const tastatur = (navigator as Navigator & { keyboard?: Tastatursperre }).keyboard;
  if (!tastatur?.lock) return;
  try {
    // Müsste der Browser erst um Erlaubnis fragen, lassen wir es: Das Fenster würde nur verwirren.
    const erlaubt = await navigator.permissions.query({ name: 'keyboard-lock' as PermissionName }).then((p) => p.state, () => 'granted');
    if (erlaubt === 'granted' && aktiv()) await tastatur.lock(['Escape']);
  } catch { /* nicht unterstützt: Dann hilft die Rückfrage */ }
}

/** Nur direkt in einem Klick aufrufen. Lehnt der Browser ab, bleibt einfach das Fenster. */
export function setzeVollbild(an: boolean) {
  gewuenscht = an;
  if (an && !aktiv() && !vomBrowser() && document.fullscreenEnabled) {
    document.documentElement.requestFullscreen().then(sperreEscape).catch(() => { gewuenscht = false; setzeFrage(false); });
  } else if (!an) {
    setzeFrage(false);
    if (aktiv()) document.exitFullscreen().catch(() => { /* schon beendet */ });
  }
}

function subscribe(f: () => void) {
  const mq = matchMedia('(display-mode: fullscreen)');
  document.addEventListener('fullscreenchange', f);
  mq.addEventListener('change', f);
  return () => {
    document.removeEventListener('fullscreenchange', f);
    mq.removeEventListener('change', f);
  };
}

/** Sichtbarer Ausgang aus dem Vollbild (mit Rückfrage). Mit `auchAn` lässt es sich dort auch wieder einschalten. */
export function VollbildKnopf({ className, auchAn }: { className: string; auchAn?: boolean }) {
  const an = useSyncExternalStore(subscribe, aktiv);
  const fremd = useSyncExternalStore(subscribe, vomBrowser);
  if (!an && (!auchAn || fremd || !document.fullscreenEnabled)) return null;
  return (
    <button className={`${className} pw-noprint`} onClick={() => (an ? setzeFrage(true) : setzeVollbild(true))}>
      {an ? 'Vollbild verlassen' : 'Vollbild'}
    </button>
  );
}

/** Liegt über allem, damit man nicht aus Versehen im kleinen Fenster weiterklickt. */
export function VollbildFrage() {
  const offen = useVollbildFrage();
  const weiter = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!offen) return undefined;
    const vorher = document.activeElement;
    weiter.current?.focus();
    return () => { if (vorher instanceof HTMLElement && vorher.isConnected) vorher.focus(); };
  }, [offen]);
  if (!offen) return null;
  const zurueck = () => { setzeFrage(false); setzeVollbild(true); };
  return (
    <div className="pw-vollbild-frage pw-noprint" role="dialog" aria-modal="true" aria-labelledby="pw-vollbild-titel">
      <div className="pw-vollbild-karte">
        <h2 id="pw-vollbild-titel">{aktiv() ? 'Vollbild verlassen?' : 'Das große Bild ist zu.'}</h2>
        <p>{aktiv() ? 'Du kannst auch einfach weitermachen.' : 'Das macht nichts! Klick auf den großen Knopf. Dann geht es weiter, wo du warst.'}</p>
        <button ref={weiter} className="pw-btn pw-weiter" onClick={zurueck}>Weiter im Vollbild <span aria-hidden="true">▶</span></button>
        <button className="pw-btn pw-sec" onClick={() => setzeVollbild(false)}>Ohne Vollbild</button>
      </div>
    </div>
  );
}
