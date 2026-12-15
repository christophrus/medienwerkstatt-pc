// Vollbild: Browser erlauben das erst nach einem Klick, deshalb schaltet das Anklicken des Profils um.
import { useSyncExternalStore } from 'react';

const aktiv = () => !!document.fullscreenElement;
/** Vollbild über F11 oder die Verknüpfung: Das kann die Seite nicht selbst beenden, also lassen wir es in Ruhe. */
const vomBrowser = () => !aktiv() && matchMedia('(display-mode: fullscreen)').matches;

/** Nur direkt in einem Klick aufrufen. Lehnt der Browser ab, bleibt einfach das Fenster. */
export function setzeVollbild(an: boolean) {
  if (an && !aktiv() && !vomBrowser() && document.fullscreenEnabled) {
    document.documentElement.requestFullscreen().catch(() => { /* nicht erlaubt */ });
  } else if (!an && aktiv()) {
    document.exitFullscreen().catch(() => { /* schon beendet */ });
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

/** Sichtbarer Ausgang aus dem Vollbild. Mit `auchAn` lässt es sich dort auch wieder einschalten. */
export function VollbildKnopf({ className, auchAn }: { className: string; auchAn?: boolean }) {
  const an = useSyncExternalStore(subscribe, aktiv);
  const fremd = useSyncExternalStore(subscribe, vomBrowser);
  if (!an && (!auchAn || fremd || !document.fullscreenEnabled)) return null;
  return (
    <button className={`${className} pw-noprint`} onClick={() => setzeVollbild(!an)}>
      {an ? 'Vollbild verlassen' : 'Vollbild'}
    </button>
  );
}
