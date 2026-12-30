import { useEffect, useState, useSyncExternalStore } from 'react';
import { beiSprechwechsel, sprichtGerade } from './speech';

/** So lange darf jemand den Knopf selbst suchen, bevor die Hand darauf zeigt. */
const KNOPF_HILFE_MS = 10000;

/** Wird true, wenn der Knopf nach dem Vorlesen (sonst nach der Lesezeit) 10 Sekunden lang nicht geklickt wurde. */
export function useKnopfHilfe(aktiv: boolean, text: string, vorlesen: boolean): boolean {
  const spricht = useSyncExternalStore(beiSprechwechsel, sprichtGerade);
  const [da, setDa] = useState(false);
  useEffect(() => {
    setDa(false);
    if (!aktiv || spricht) return undefined;
    const t = window.setTimeout(() => setDa(true), KNOPF_HILFE_MS + (vorlesen ? 0 : text.length * 90));
    return () => clearTimeout(t);
  }, [aktiv, spricht, text, vorlesen]);
  return aktiv && da;
}

interface Rahmen { left: number; top: number; width: number; height: number }

/** Findet das erste Ziel, das im DOM existiert, und liefert dessen Rechteck (wird laufend nachgeführt). */
function useZielRahmen(ziele: string[] | undefined, aktiv: boolean): Rahmen | null {
  const [r, setR] = useState<Rahmen | null>(null);
  const key = (ziele ?? []).join('|');
  useEffect(() => {
    if (!aktiv || !ziele || ziele.length === 0) { setR(null); return; }
    const messen = () => {
      let el: Element | null = null;
      for (const z of ziele) {
        el = document.querySelector(`[data-tutor="${CSS.escape(z)}"]`);
        if (el) break;
      }
      if (!el) { setR((alt) => (alt ? null : alt)); return; }
      const b = el.getBoundingClientRect();
      if (b.width === 0 && b.height === 0) { setR((alt) => (alt ? null : alt)); return; }
      const neu = { left: Math.round(b.left), top: Math.round(b.top), width: Math.round(b.width), height: Math.round(b.height) };
      setR((alt) => (alt && alt.left === neu.left && alt.top === neu.top && alt.width === neu.width && alt.height === neu.height ? alt : neu));
    };
    messen();
    const t = setInterval(messen, 200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, aktiv]);
  return r;
}

/** Ruhiger Rahmen um das Ziel (Hilfe-Stufe 2) und optional die zeigende Hand (Stufe 3). */
export function Hinweis({ ziele, hand, amRand }: { ziele: string[] | undefined; hand: boolean; /** Für Knöpfe: von unten an den Rand zeigen, ohne Faden, damit alle Texte lesbar bleiben */ amRand?: boolean }) {
  const r = useZielRahmen(ziele, true);
  const [da, setDa] = useState(false);
  const zeigt = !!r;
  useEffect(() => {
    if (!hand || !zeigt) { setDa(false); return; }
    const t = setTimeout(() => setDa(true), 60);
    return () => clearTimeout(t);
  }, [hand, zeigt]);

  if (!r) return null;
  // Fingerspitze der Hand liegt bei (26, 3) im Hand-Element.
  const zielX = r.left + r.width / 2 - 26;
  const zielY = r.top + (amRand ? r.height - 14 : r.height * 0.65) - 3;
  const startX = Math.min(window.innerWidth - 100, zielX + 260);
  const startY = Math.min(window.innerHeight - 20, zielY + 200);

  return (
    <>
      <div className="pw-glow" style={{ left: r.left - 4, top: r.top - 4, width: r.width + 8, height: r.height + 8 }} />
      {hand && (
        <div className="pw-hand" style={{ transform: da ? `translate(${zielX}px, ${zielY}px)` : `translate(${startX}px, ${startY}px)` }}>
          {!amRand && <div className="pw-thread" />}
          <div className="pw-hand-inner">
            <svg width="90" height="120" viewBox="0 0 90 120" aria-hidden="true">
              <circle cx="44" cy="62" r="3.5" fill="#6b5430" />
              {/* Handgelenk */}
              <rect x="24" y="96" width="34" height="18" rx="4" fill="#8aa7b3" stroke="#5f7d89" strokeWidth="2" />
              {/* Daumen */}
              <ellipse cx="14" cy="76" rx="8" ry="13" transform="rotate(-25 14 76)" fill="#e8c9a0" stroke="#8a6a43" strokeWidth="2" />
              {/* Handfläche */}
              <rect x="12" y="50" width="52" height="50" rx="16" fill="#e8c9a0" stroke="#8a6a43" strokeWidth="2" />
              {/* eingerollte Finger */}
              <circle cx="44" cy="58" r="9" fill="#e8c9a0" stroke="#8a6a43" strokeWidth="2" />
              <circle cx="54" cy="65" r="9" fill="#e8c9a0" stroke="#8a6a43" strokeWidth="2" />
              <circle cx="60" cy="76" r="8" fill="#e8c9a0" stroke="#8a6a43" strokeWidth="2" />
              {/* Zeigefinger */}
              <rect x="18" y="2" width="17" height="62" rx="8.5" fill="#e8c9a0" stroke="#8a6a43" strokeWidth="2" />
              <line x1="22" y1="30" x2="31" y2="30" stroke="#8a6a43" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      )}
    </>
  );
}
