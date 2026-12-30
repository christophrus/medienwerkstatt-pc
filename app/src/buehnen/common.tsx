import { useEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
import { emit, getState } from '../core/store';
import type { BuehnenProps } from './index';
import './buehnen.css';

/** Container jeder Bühne: füllt alles, Container-Query-Einheiten (cqmin, cqw, cqh) möglich. */
export function Buehne({ klasse, children, onPointerMove }: {
  klasse: string;
  children: ReactNode;
  onPointerMove?: (e: RPointerEvent<HTMLDivElement>) => void;
}) {
  return (
    <div className={`bn-stage ${klasse}`} onPointerMove={onPointerMove}>
      {children}
    </div>
  );
}

/** Meldet 'zeiger_bewegt' höchstens ~4x pro Sekunde. */
export function useZeigerMelder() {
  const last = useRef(0);
  return () => {
    const now = performance.now();
    if (now - last.current > 250) {
      last.current = now;
      emit({ type: 'zeiger_bewegt' });
    }
  };
}

/** Eigene Doppelklick-Erkennung mit einstellbarem Tempo. */
export function useDoppelklick<K extends string | number>(
  einfach: (id: K) => void,
  doppel: (id: K) => void,
  /** Wird aufgerufen, wenn nach dem Einfachklick das Zeitfenster abgelaufen ist. */
  nurEinfach?: (id: K) => void,
) {
  const letzter = useRef<{ id: K; t: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (id: K) => {
    const ms = getState().settings.doppelklickMs;
    const now = performance.now();
    const l = letzter.current;
    if (l && l.id === id && now - l.t <= ms) {
      letzter.current = null;
      window.clearTimeout(timer.current);
      doppel(id);
      return;
    }
    letzter.current = { id, t: now };
    einfach(id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (letzter.current && letzter.current.id === id) {
        letzter.current = null;
        nurEinfach?.(id);
      }
    }, ms + 40);
  };
}

// ---------- Tastatur ----------

/** Taste (KeyboardEvent.key) → Kennung der Bildschirm-Taste. */
export function tastenId(key: string): string {
  if (key === ' ') return 'leer';
  if (key.length === 1) return key.toLowerCase();
  return key.toLowerCase(); // enter, backspace, shift
}

function istEingabefeld(el: EventTarget | null): boolean {
  const e = el as HTMLElement | null;
  if (!e || !e.tagName) return false;
  return e.tagName === 'INPUT' || e.tagName === 'TEXTAREA' || e.isContentEditable;
}

const GESPERRT = new Set(['Backspace', ' ', 'Enter', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End', 'PageUp', 'PageDown']);

/**
 * Tastatur-Ereignisse der Bühne. Meldet jede Taste als 'taste' (ohne Wiederholungen)
 * und ruft dann den Handler. Browser-Standardaktionen (Rücktaste, Leertaste …) werden verhindert.
 */
export function useTastatur(
  onKey: (e: KeyboardEvent) => void,
  onUp?: (e: KeyboardEvent) => void,
) {
  const kd = useRef(onKey);
  const ku = useRef(onUp);
  kd.current = onKey;
  ku.current = onUp;
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (istEingabefeld(e.target)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Dead' || e.key === 'Unidentified' || e.key === 'Process') return;
      if (e.key.length === 1 || GESPERRT.has(e.key)) e.preventDefault();
      if (!e.repeat) emit({ type: 'taste', taste: e.key });
      kd.current(e);
    };
    const up = (e: KeyboardEvent) => ku.current?.(e);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);
}

/** Zustand "gedrückte Taste leuchtet kurz auf" + "Umschalt gehalten". */
export function useTastenLicht() {
  const [licht, setLicht] = useState<{ id: string; n: number } | null>(null);
  const [shift, setShift] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    const weg = () => setShift(false);
    window.addEventListener('blur', weg);
    return () => window.removeEventListener('blur', weg);
  }, []);
  return {
    licht: licht?.id ?? null,
    shift,
    down(e: KeyboardEvent) {
      if (e.key === 'Shift') setShift(true);
      setLicht((l) => ({ id: tastenId(e.key), n: (l?.n ?? 0) + 1 }));
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setLicht(null), 380);
    },
    up(e: KeyboardEvent) {
      if (e.key === 'Shift') setShift(false);
    },
  };
}

/** Name im Ereignis 'geklickt', wenn jemand die gezeichnete Tastatur anklickt */
export const BILDTASTATUR = 'Bildtastatur';

const REIHEN = ['qwertzuiopü', 'asdfghjklöä', 'yxcvbnmß'];

/** Vereinfachte, große Bildschirm-Tastatur. markiert = sanft hervorgehobene Tasten (erste = Ziel für den Tutor). */
export function Bildtastatur({ markiert = [], licht, shift }: {
  markiert?: string[];
  licht: string | null;
  shift: boolean;
}) {
  const klasse = (id: string, extra = '') =>
    `bn-tk ${extra} ${markiert.includes(id) ? 'bn-tk-markiert' : ''} ${licht === id || (id === 'shift' && shift) ? 'bn-tk-an' : ''}`;
  const ziel = (id: string) =>
    markiert[0] === id ? <span className="bn-tk-ziel" data-tutor="taste:naechste" /> : null;
  const taste = (id: string, label: ReactNode, extra = '') => (
    <div key={id} className={klasse(id, extra)} data-tutor={`taste:${id}`}>
      {label}
      {ziel(id)}
    </div>
  );
  // Wer auf das Bild klickt, statt zu tippen, sieht es direkt dort (Ilona sagt es auch, siehe LessonView).
  const [geklickt, setGeklickt] = useState(false);
  useEffect(() => { if (licht) setGeklickt(false); }, [licht]);
  return (
    <div className="bn-tastatur" onPointerDown={() => { setGeklickt(true); emit({ type: 'geklickt', name: BILDTASTATUR }); }}>
      <div className={`bn-tk-hinweis${geklickt ? ' bn-tk-hinweis-an' : ''}`}>
        {geklickt ? 'Das ist nur ein Bild. Drück auf deine echte Tastatur!' : 'Nur ein Bild zum Suchen. Gedrückt wird auf der echten Tastatur.'}
      </div>
      {REIHEN.map((reihe, i) => (
        <div className="bn-tk-reihe" key={reihe} style={{ paddingLeft: `${i * 2.2}cqw` }}>
          {i === 2 && taste('shift', <>⇧<small>Umschalt</small></>, 'bn-tk-breit')}
          {[...reihe].map((c) => taste(c, c === 'ß' ? c : c.toUpperCase()))}
          {i === 0 && taste('backspace', <>⌫<small>Rücktaste</small></>, 'bn-tk-breit')}
          {i === 1 && taste('enter', <>↵<small>Enter</small></>, 'bn-tk-breit')}
        </div>
      ))}
      <div className="bn-tk-reihe bn-tk-unten">
        {taste('leer', <small>Leertaste</small>, 'bn-tk-leer')}
      </div>
    </div>
  );
}

export type { BuehnenProps };
