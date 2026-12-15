// Gemeinsamer Fensterrahmen: Titelleiste mit Minimieren / Maximieren / Schließen,
// Verschieben per Ziehen, Stapelreihenfolge per Klick.
import { PointerEvent, ReactNode, useRef } from 'react';
import {
  activateWindow, aktivesFenster, closeProgram, minimizeWindow, setWindowRect, toggleMaximize,
  useStore, windowMoved,
} from '../core/store';
import { CloseIcon, MaximizeIcon, MinimizeIcon } from './Icons';

/** Ab dieser Strecke (px) gilt Ziehen als „verschoben“. */
const MIN_BEWEGUNG = 8;

const RestoreWinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <rect x="4.5" y="8.5" width="11" height="11" rx="2" />
    <path d="M8.5 8.5V6.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-2" />
  </svg>
);

interface Drag {
  px: number;
  py: number;
  x: number;
  y: number;
  w: number;
  h: number;
  cw: number;
  ch: number;
  moved: boolean;
}

interface Props {
  name: string;
  title: string;
  icon: ReactNode;
  children: ReactNode;
  /** Zusätzliche CSS-Klasse für den Standardplatz (Größe/Position) des Programms */
  className?: string;
}

export default function WindowFrame({ name, title, icon, children, className }: Props) {
  const f = useStore((s) => s.fenster[name]);
  const z = useStore((s) => s.fensterStapel.indexOf(name));
  const aktiv = useStore((s) => aktivesFenster(s) === name);
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);

  if (!f) return null;

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || f.maximiert) return;
    if ((e.target as Element).closest('button')) return;
    const el = frameRef.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    const r = el.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    drag.current = {
      px: e.clientX, py: e.clientY, x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height,
      cw: h.width, ch: h.height, moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    if (!d.moved && Math.hypot(dx, dy) >= MIN_BEWEGUNG) d.moved = true;
    if (!d.moved) return;
    // im Desktop-Bereich (über der Taskleiste) halten
    const maxX = Math.max(0, d.cw - d.w);
    const maxY = Math.max(0, d.ch - 52 - d.h);
    setWindowRect(name, {
      x: Math.min(maxX, Math.max(0, d.x + dx)),
      y: Math.min(maxY, Math.max(0, d.y + dy)),
      w: d.w,
      h: d.h,
    });
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (d?.moved) windowMoved(name);
  };

  const eigenePos = f.x !== undefined && !f.maximiert;
  const style = {
    zIndex: 10 + Math.max(0, z),
    display: f.minimiert ? 'none' : undefined,
    ...(eigenePos
      ? { left: f.x, top: f.y, width: f.w, height: f.h, right: 'auto', bottom: 'auto' }
      : {}),
  } as const;

  return (
    <div
      ref={frameRef}
      className={
        'w11-window' + (className ? ' ' + className : '') + (f.maximiert ? ' w11-window--max' : '') +
        (aktiv ? ' w11-window--active' : '')
      }
      style={style}
      role="dialog"
      aria-label={title}
      data-tutor={`fenster:${name}`}
      onPointerDownCapture={() => activateWindow(name)}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div
        className="w11-titlebar"
        data-tutor={`titelleiste:${name}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <span className="w11-titlebar-icon">{icon}</span>
        <span className="w11-titlebar-text">{title}</span>
        <div className="w11-titlebar-buttons">
          <button
            type="button"
            className="w11-winbtn"
            title="Minimieren"
            aria-label="Minimieren"
            data-tutor={`fenster-minimieren:${name}`}
            onClick={() => minimizeWindow(name)}
          >
            <MinimizeIcon />
          </button>
          <button
            type="button"
            className="w11-winbtn"
            title={f.maximiert ? 'Verkleinern' : 'Maximieren'}
            aria-label={f.maximiert ? 'Verkleinern' : 'Maximieren'}
            data-tutor={`fenster-maximieren:${name}`}
            onClick={() => toggleMaximize(name)}
          >
            {f.maximiert ? <RestoreWinIcon /> : <MaximizeIcon />}
          </button>
          <button
            type="button"
            className="w11-winbtn w11-winbtn--close"
            title="Schließen"
            aria-label="Schließen"
            data-tutor={`fenster-schliessen:${name}`}
            onClick={() => closeProgram(name)}
          >
            {name === 'Explorer' && <span className="w11-alias" data-tutor="explorer-schliessen" />}
            <CloseIcon />
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
