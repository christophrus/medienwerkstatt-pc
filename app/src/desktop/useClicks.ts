// Eigene Doppelklick-Erkennung mit einstellbarem Zeitfenster (settings.doppelklickMs).
import { useCallback, useRef } from 'react';
import { getState } from '../core/store';

/** Erlaubte Mausbewegung zwischen zwei Klicks (Pixel) – großzügig für unruhige Hände. */
const TOLERANZ = 14;

interface Last {
  key: string;
  t: number;
  x: number;
  y: number;
}

/**
 * Liefert eine Funktion `istDoppelklick(key, event)`.
 * Aufruf bei jedem Linksklick; gibt true zurück, wenn es der zweite Klick
 * auf dasselbe Ziel (key) innerhalb des Zeitfensters war.
 */
export function useClicks() {
  const last = useRef<Last | null>(null);
  return useCallback((key: string, e: { clientX: number; clientY: number }): boolean => {
    const now = performance.now();
    const ms = getState().settings.doppelklickMs;
    const prev = last.current;
    if (
      prev &&
      prev.key === key &&
      now - prev.t <= ms &&
      Math.hypot(e.clientX - prev.x, e.clientY - prev.y) <= TOLERANZ
    ) {
      last.current = null;
      return true;
    }
    last.current = { key, t: now, x: e.clientX, y: e.clientY };
    return false;
  }, []);
}
