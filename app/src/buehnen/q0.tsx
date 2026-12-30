import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { emit } from '../core/store';
import { Buehne, useZeigerMelder } from './common';
import type { BuehnenProps } from './index';
import { ZeigeBild, type BildId } from './ZeigeBild';

// ======================================================================
// Q0 · Zeiger: Ein dunkler Ausstellungsraum, der Zeiger macht Licht.
// Fortschritt = Anzahl aufgehellter Kacheln (von 40). Ab 32 geht das ganze Licht an.
// ======================================================================

const SP = 8;
const ZE = 5;
const GENUG = 32;
const STERNE = [
  [8, 14], [22, 40], [35, 12], [47, 58], [60, 22], [73, 46], [88, 16], [15, 76], [40, 84],
  [66, 78], [90, 70], [52, 36], [28, 62], [80, 88],
];

export function Zeiger(_: BuehnenProps) {
  const gesehen = useRef(new Set<number>());
  const [version, setVersion] = useState(0);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const melde = useZeigerMelder();

  function bewegt(e: RPointerEvent<HTMLDivElement>) {
    melde();
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setPos({ x: px * 100, y: py * 100 });
    const cx = Math.min(SP - 1, Math.max(0, Math.floor(px * SP)));
    const cy = Math.min(ZE - 1, Math.max(0, Math.floor(py * ZE)));
    const vorher = gesehen.current.size;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cx + dx;
      const y = cy + dy;
      if (x >= 0 && x < SP && y >= 0 && y < ZE) gesehen.current.add(y * SP + x);
    }
    const jetzt = gesehen.current.size;
    if (jetzt !== vorher) {
      setVersion((v) => v + 1);
      emit({ type: 'spiel_fortschritt', wert: jetzt });
    }
  }

  const alles = gesehen.current.size >= GENUG;
  void version;

  return (
    <Buehne klasse="bn-zeiger" onPointerMove={bewegt}>
      <div className="bn-raum" data-tutor="flaeche">
        <div className="bn-raum-wand">
          <span className="bn-rahmen" style={{ left: '12%', top: '16%' }}>🖼️</span>
          <span className="bn-rahmen" style={{ left: '44%', top: '10%' }}>🌻</span>
          <span className="bn-rahmen" style={{ left: '74%', top: '18%' }}>🖼️</span>
        </div>
        <div className="bn-raum-boden" />
        {STERNE.map(([x, y], i) => (
          <span key={i} className="bn-stern" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 5) * 0.7}s` }}>✨</span>
        ))}
      </div>
      <div className={`bn-nebel ${alles ? 'bn-nebel-weg' : ''}`} aria-hidden>
        {Array.from({ length: SP * ZE }, (_, i) => (
          <div key={i} className={`bn-nebel-kachel ${gesehen.current.has(i) ? 'bn-weg' : ''}`} />
        ))}
      </div>
      {pos && <div className="bn-leuchten" style={{ left: `${pos.x}%`, top: `${pos.y}%` }} />}
    </Buehne>
  );
}

// ======================================================================
// Q0 · Zeigen: Vier große Bilder wackeln, leuchten und lachen, wenn man auf sie zeigt.
// gezeigt {name: sonne|blume|haus|katze}; spiel_fortschritt = Anzahl Bilder mit Stern.
// Nur das Bild, das gerade dran ist, reagiert (Reihenfolge wie die Schritte der Lektion q0-zeigen).
// ======================================================================

const BILDER: { id: BildId; label: string; farbe: string }[] = [
  { id: 'sonne', label: 'Sonne', farbe: '#ffe9a8' },
  { id: 'blume', label: 'Blume', farbe: '#ffd3e0' },
  { id: 'haus', label: 'Haus', farbe: '#cfe7ff' },
  { id: 'katze', label: 'Katze', farbe: '#d8f0d0' },
];

/** Welche Bilder nacheinander gesucht werden – passt zu den Schritten der Lektion. */
const REIHENFOLGE = [['sonne'], ['blume'], ['haus', 'katze']];

export function Zeigen(_: BuehnenProps) {
  const gesehen = useRef(new Set<string>());
  const [, setV] = useState(0);
  const [wackel, setWackel] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const gesucht = () => REIHENFOLGE.find((g) => g.some((id) => !gesehen.current.has(id))) ?? [];

  function gezeigt(id: string) {
    // Andere Bilder bleiben still: Es gibt nur für das gesuchte Bild Wackeln und Stern.
    // Schon gefunden, z. B. in der „Gut gemacht!“-Pause: noch einmal melden, sonst käme die Anleitung nicht weiter.
    if (gesehen.current.has(id)) { emit({ type: 'gezeigt', name: id }); return; }
    if (!gesucht().includes(id)) return;
    setWackel(id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setWackel(null), 1100);
    gesehen.current.add(id);
    setV((v) => v + 1);
    emit({ type: 'gezeigt', name: id });
    emit({ type: 'spiel_fortschritt', wert: gesehen.current.size });
  }

  return (
    <Buehne klasse="bn-zeigen">
      <div className="bn-bilder">
        {BILDER.map((b) => (
          <div
            key={b.id}
            className={`bn-bild ${wackel === b.id ? 'bn-wackelt' : ''}`}
            style={{ background: b.farbe }}
            data-tutor={`bild:${b.id}`}
            onPointerEnter={() => gezeigt(b.id)}
          >
            <ZeigeBild id={b.id} froh={gesehen.current.has(b.id)} />
            <span className="bn-bild-label">{b.label}</span>
            {gesehen.current.has(b.id) && <span className="bn-bild-stern">⭐</span>}
          </div>
        ))}
      </div>
    </Buehne>
  );
}

// ======================================================================
// Q0 · Klicken: Ballons anklicken. 8 Ballons: 3 sehr groß, 3 mittel, 2 kleiner.
// geklickt {name:'ballon'}; spiel_fortschritt = Anzahl geplatzter Ballons.
// ======================================================================

const GESAMT = 8;
const FARBEN = ['#ff9eb5', '#ffd166', '#8fd3f4', '#a8e6a3', '#c9b6f2', '#ffb48a'];
const SLOTS = [[22, 38], [50, 26], [78, 38], [30, 66], [62, 60], [78, 74]];
const groesse = (i: number) => (i < 3 ? 30 : i < 6 ? 21 : 14);

interface Ballon { id: number; slot: number; size: number; farbe: string }
interface Pop { id: number; x: number; y: number; farbe: string }

export function Klicken(_: BuehnenProps) {
  const spawned = useRef(0);
  const gepoppt = useRef(0);
  const naechsteId = useRef(1);
  const timers = useRef<number[]>([]);
  const [ballons, setBallons] = useState<Ballon[]>([]);
  const [pops, setPops] = useState<Pop[]>([]);

  useEffect(() => {
    const ts = timers.current;
    return () => ts.forEach((x) => window.clearTimeout(x));
  }, []);

  function neuer(vorhanden: Ballon[]): Ballon | null {
    if (spawned.current >= GESAMT) return null;
    const frei = SLOTS.map((_, i) => i).filter((i) => !vorhanden.some((b) => b.slot === i));
    const slot = frei[Math.floor(Math.random() * frei.length)];
    const b = { id: naechsteId.current++, slot, size: groesse(spawned.current), farbe: FARBEN[spawned.current % FARBEN.length] };
    spawned.current++;
    return b;
  }

  useEffect(() => {
    // Start mit zwei Ballons (StrictMode-sicher über Refs)
    if (spawned.current > 0) return;
    const a = neuer([])!;
    const b = neuer([a])!;
    setBallons([a, b]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function platzen(b: Ballon) {
    const [x, y] = SLOTS[b.slot];
    setBallons((l) => l.filter((q) => q.id !== b.id));
    const pop = { id: b.id, x, y, farbe: b.farbe };
    setPops((l) => [...l, pop]);
    timers.current.push(window.setTimeout(() => setPops((l) => l.filter((p) => p.id !== b.id)), 2200));
    gepoppt.current++;
    emit({ type: 'geklickt', name: 'ballon' });
    emit({ type: 'spiel_fortschritt', wert: gepoppt.current });
    timers.current.push(window.setTimeout(() => {
      setBallons((l) => {
        const n = neuer(l);
        return n ? [...l, n] : l;
      });
    }, 900));
  }

  return (
    <Buehne klasse="bn-klicken">
      <div className="bn-wolke" style={{ top: '8%', animationDuration: '90s' }}>☁️</div>
      <div className="bn-wolke" style={{ top: '22%', animationDuration: '130s', animationDelay: '-50s' }}>☁️</div>
      <div className="bn-huegel" />
      {ballons.map((b) => (
        <button
          key={b.id}
          type="button"
          className="bn-ballon"
          data-tutor="ballon"
          tabIndex={-1}
          style={{ left: `${SLOTS[b.slot][0]}%`, top: `${SLOTS[b.slot][1]}%`, ['--b' as string]: `${b.size}cqmin`, ['--f' as string]: b.farbe }}
          onClick={() => platzen(b)}
        >
          <span className="bn-ballon-koerper" />
        </button>
      ))}
      {pops.map((p) => (
        <div key={p.id} className="bn-konfetti" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{
              ['--a' as string]: `${i * 30}deg`,
              ['--d' as string]: `${400 + (i % 3) * 200}%`,
              background: i % 2 ? p.farbe : FARBEN[(i + p.id) % FARBEN.length],
            }} />
          ))}
        </div>
      ))}
    </Buehne>
  );
}
