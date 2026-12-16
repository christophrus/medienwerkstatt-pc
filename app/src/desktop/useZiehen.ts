// Ziehen im Explorer: Dateien auf einen Ordner ziehen (verschieben) und mit einem Rahmen mehrere markieren.
// Ablegen kann man überall, wo data-ablage=<Ordner-Id> steht (Ordner, Seitenleiste, Papierkorb auf dem Desktop).
import { PointerEvent as RPointerEvent, RefObject, useEffect, useRef, useState } from 'react';
import { getState, kannAblegen, select, selectMany, verschiebe, zugDaneben } from '../core/store';

/** Erst ab so viel Bewegung ist es ein Ziehen. So bleibt ein etwas zittriger Klick ein Klick. */
const AB_PX = 10;

export interface Zug { ids: string[]; x: number; y: number; ziel: string | null }
export interface Markierrahmen { left: number; top: number; width: number; height: number; ids: string[] }

/** Nach dem Ziehen meldet der Browser noch einen Klick. Der soll nichts auswählen oder öffnen. */
function schluckeKlick() {
  const weg = (e: MouseEvent) => { e.stopPropagation(); e.preventDefault(); };
  window.addEventListener('click', weg, true);
  window.setTimeout(() => window.removeEventListener('click', weg, true), 0);
}

export function useZiehen(inhalt: RefObject<HTMLDivElement | null>, imPapierkorb: boolean) {
  const [zug, setZug] = useState<Zug | null>(null);
  const [rahmen, setRahmen] = useState<Markierrahmen | null>(null);
  const aufraeumen = useRef<(() => void) | null>(null);
  useEffect(() => () => aufraeumen.current?.(), []);

  /** Bewegen und Loslassen gelten überall, auch außerhalb des Fensters. Escape bricht ab (los(null)). */
  function verfolge(bewegt: (e: PointerEvent) => void, los: (e: PointerEvent | null) => void) {
    aufraeumen.current?.();
    const ende = (e: PointerEvent | null) => { aufraeumen.current?.(); los(e); };
    const up = (e: PointerEvent) => ende(e);
    const ab = () => ende(null);
    const taste = (e: KeyboardEvent) => { if (e.key === 'Escape') ende(null); };
    window.addEventListener('pointermove', bewegt);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', ab);
    window.addEventListener('keydown', taste);
    aufraeumen.current = () => {
      window.removeEventListener('pointermove', bewegt);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', ab);
      window.removeEventListener('keydown', taste);
      aufraeumen.current = null;
    };
  }

  function elementDown(e: RPointerEvent, id: string) {
    if (e.button !== 0 || imPapierkorb || getState().renamingId) return;
    const selbst = e.currentTarget;
    const x0 = e.clientX;
    const y0 = e.clientY;
    let aktiv: Zug | null = null;
    verfolge((ev) => {
      if (!aktiv) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < AB_PX) return;
        if (!getState().selectedIds.includes(id)) select(id);
        zugDaneben(false);
      }
      const ids = getState().selectedIds;
      const unter = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>('[data-ablage]')?.dataset.ablage;
      aktiv = { ids, x: ev.clientX, y: ev.clientY, ziel: unter && kannAblegen(ids, unter) ? unter : null };
      setZug(aktiv);
    }, (ev) => {
      setZug(null);
      if (!aktiv) return;
      // Auf sich selbst losgelassen: Das war nur ein verwackelter Klick
      if (ev && selbst.contains(document.elementFromPoint(ev.clientX, ev.clientY))) return;
      schluckeKlick();
      if (ev && aktiv.ziel) verschiebe(aktiv.ids, aktiv.ziel);
      else zugDaneben(true);
    });
  }

  function flaecheDown(e: RPointerEvent) {
    const el = inhalt.current;
    if (e.button !== 0 || !el || getState().renamingId || (e.target as Element).closest('.w11-item')) return;
    const r0 = el.getBoundingClientRect();
    if (e.clientX - r0.left > el.clientWidth || e.clientY - r0.top > el.clientHeight) return; // Rollbalken
    const x0 = e.clientX - r0.left + el.scrollLeft;
    const y0 = e.clientY - r0.top + el.scrollTop;
    let aktiv: Markierrahmen | null = null;
    verfolge((ev) => {
      const r = el.getBoundingClientRect();
      const x = Math.max(0, Math.min(ev.clientX - r.left, el.clientWidth)) + el.scrollLeft;
      const y = Math.max(0, Math.min(ev.clientY - r.top, el.clientHeight)) + el.scrollTop;
      if (!aktiv && Math.hypot(x - x0, y - y0) < AB_PX) return;
      if (!aktiv) zugDaneben(false);
      const left = Math.min(x, x0);
      const top = Math.min(y, y0);
      const width = Math.abs(x - x0);
      const height = Math.abs(y - y0);
      const ids = [...el.querySelectorAll<HTMLElement>('[data-id]')].filter((it) => {
        const b = it.getBoundingClientRect();
        const l = b.left - r.left + el.scrollLeft;
        const t = b.top - r.top + el.scrollTop;
        return l < left + width && l + b.width > left && t < top + height && t + b.height > top;
      }).map((it) => it.dataset.id!);
      aktiv = { left, top, width, height, ids };
      setRahmen(aktiv);
    }, (ev) => {
      setRahmen(null);
      if (!aktiv) return;
      schluckeKlick();
      // Erst beim Loslassen gilt die Auswahl. Sonst ginge die Anleitung mitten im Ziehen weiter.
      if (ev) selectMany(aktiv.ids);
    });
  }

  return { zug, rahmen, elementDown, flaecheDown };
}
