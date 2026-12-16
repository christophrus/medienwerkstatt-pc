// Kontextmenü im Windows-11-Stil. Positioniert sich selbst innerhalb des Desktop-Containers.
import { ReactNode, RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  copy, createFolder, createTextFile, cut, emit, open, paste, remove, restore, startRename, useStore,
} from '../core/store';
import { ROOT } from '../core/types';
import {
  ChevronRight, CopyIcon, CutIcon, DeleteIcon, FolderIcon, InfoIcon, OpenIcon, PasteIcon, PlusIcon,
  RefreshIcon, RenameIcon, RestoreIcon, SortIcon, TextIcon, ViewIcon,
} from './Icons';

export const TASKBAR_HEIGHT = 52;
const SUBMENU_W = 240;
const SUBMENU_H = 96;

export interface MenuState {
  /** Position relativ zum Desktop-Container */
  x: number;
  y: number;
  kind: 'desktop' | 'bg' | 'element';
  id?: string;
}

interface Props {
  menu: MenuState;
  containerRef: RefObject<HTMLDivElement | null>;
  /** announce=true: Menü schließt ohne Auswahl → menue_geschlossen melden */
  onClose: (announce: boolean) => void;
  onAskPurge: (id: string) => void;
}

function Item(props: {
  tutor?: string;
  icon?: ReactNode;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  arrow?: boolean;
  onHover?: () => void;
  title?: string;
}) {
  const { tutor, icon, label, onClick, disabled, arrow, onHover, title } = props;
  return (
    <button
      type="button"
      role="menuitem"
      className={'w11-menu-item' + (disabled ? ' w11-menu-item--disabled' : '')}
      data-tutor={tutor}
      aria-disabled={disabled || undefined}
      title={title}
      onMouseEnter={onHover}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onClick?.();
      }}
    >
      <span className="w11-menu-item-icon">{icon}</span>
      <span className="w11-menu-item-label">{label}</span>
      {arrow && <ChevronRight className="w11-menu-item-arrow" />}
    </button>
  );
}

export default function ContextMenu({ menu, containerRef, onClose, onAskPurge }: Props) {
  const nodes = useStore((s) => s.nodes);
  const clipboard = useStore((s) => s.clipboard);
  const location = useStore((s) => s.explorer.location);
  const freigeschaltet = useStore((s) => s.freigeschaltet);
  const labels = useStore((s) => s.settings.beschriftungen);

  const ref = useRef<HTMLDivElement>(null);
  const neuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: menu.x, y: menu.y, flip: false, up: false });
  const [subOpen, setSubOpen] = useState(false);
  const subRef = useRef(false);
  const timer = useRef<number | null>(null);

  const inTrash = location === ROOT.trash;
  const node = menu.id ? nodes[menu.id] : undefined;
  /** Rechtsklick auf eines von mehreren markierten Elementen: Das Menü gilt für alle */
  const selectedIds = useStore((s) => s.selectedIds);
  const gemeint = node && selectedIds.includes(node.id) ? selectedIds : node ? [node.id] : [];

  // Platz prüfen: am Rand umklappen, nie aus dem Container hinaus.
  useLayoutEffect(() => {
    const el = ref.current;
    const c = containerRef.current;
    if (!el || !c) return;
    const cw = c.clientWidth;
    const ch = c.clientHeight - TASKBAR_HEIGHT;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let x = menu.x;
    let y = menu.y;
    if (x + w > cw) x -= w;
    if (y + h > ch) y -= h;
    x = Math.max(4, Math.min(x, cw - w - 4));
    y = Math.max(4, Math.min(y, ch - h - 4));
    const flip = x + w + SUBMENU_W > cw;
    const neu = neuRef.current;
    const up = neu ? y + neu.offsetTop + SUBMENU_H > ch : false;
    setPos({ x, y, flip, up });
  }, [menu, containerRef]);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const clearTimer = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };
  const openSub = () => {
    clearTimer();
    if (!subRef.current) {
      subRef.current = true;
      setSubOpen(true);
      emit({ type: 'untermenue_geoeffnet', name: 'neu' });
    }
  };
  const closeSubLater = (ms = 450) => {
    clearTimer();
    timer.current = window.setTimeout(() => {
      subRef.current = false;
      setSubOpen(false);
    }, ms);
  };

  /** Menü ohne Meldung schließen, dann Aktion ausführen. */
  const act = (fn: () => void) => () => {
    onClose(false);
    fn();
  };

  const purgeErlaubt = freigeschaltet.includes('endgueltig-loeschen');
  let body: ReactNode = null;

  if (menu.kind === 'element' && node && inTrash) {
    body = (
      <>
        <Item
          tutor="menue:wiederherstellen"
          icon={<RestoreIcon />}
          label="Wiederherstellen"
          onClick={act(() => restore(gemeint))}
        />
        <Item
          tutor="menue:endgueltig-loeschen"
          icon={<DeleteIcon />}
          label="Endgültig löschen"
          disabled={!purgeErlaubt}
          title={purgeErlaubt ? undefined : 'Das lernst du später.'}
          onClick={() => {
            onClose(false);
            onAskPurge(node.id);
          }}
        />
        <div className="w11-menu-sep" />
        <Item icon={<InfoIcon />} label="Eigenschaften" disabled />
      </>
    );
  } else if (menu.kind === 'element' && node) {
    const iconBtn = (tutor: string, title: string, icon: ReactNode, fn: () => void) => (
      <button
        type="button"
        role="menuitem"
        className="w11-menu-icon"
        data-tutor={tutor}
        title={title}
        aria-label={title}
        onClick={(e) => {
          e.stopPropagation();
          act(fn)();
        }}
      >
        {icon}
        {labels && <span className="w11-menu-icon-label">{title}</span>}
      </button>
    );
    body = (
      <>
        <div className="w11-menu-iconrow">
          {iconBtn('menue:ausschneiden', 'Ausschneiden', <CutIcon size={24} />, () => cut(gemeint))}
          {iconBtn('menue:kopieren', 'Kopieren', <CopyIcon size={24} />, () => copy(gemeint))}
          {iconBtn('menue:umbenennen', 'Umbenennen', <RenameIcon size={24} />, () => startRename(node.id))}
          {iconBtn('menue:loeschen', 'Löschen', <DeleteIcon size={24} />, () => remove(gemeint))}
        </div>
        <div className="w11-menu-sep" />
        <Item tutor="menue:oeffnen" icon={<OpenIcon />} label="Öffnen" onClick={act(() => open(node.id))} />
        <Item icon={<InfoIcon />} label="Eigenschaften" disabled />
      </>
    );
  } else if (menu.kind === 'desktop') {
    body = (
      <>
        <Item icon={<ViewIcon />} label="Ansicht" arrow disabled />
        <Item icon={<SortIcon />} label="Sortieren nach" arrow disabled />
        <Item icon={<RefreshIcon />} label="Aktualisieren" disabled />
      </>
    );
  } else if (menu.kind === 'bg' && inTrash) {
    body = (
      <>
        <Item icon={<ViewIcon />} label="Ansicht" arrow disabled />
        <Item icon={<SortIcon />} label="Sortieren nach" arrow disabled />
      </>
    );
  } else if (menu.kind === 'bg') {
    body = (
      <>
        <Item icon={<ViewIcon />} label="Ansicht" arrow disabled onHover={() => closeSubLater(150)} />
        <Item icon={<SortIcon />} label="Sortieren nach" arrow disabled onHover={() => closeSubLater(150)} />
        <div className="w11-menu-sep" />
        <Item
          tutor="menue:einfuegen"
          icon={<PasteIcon />}
          label="Einfügen"
          disabled={!clipboard}
          onHover={() => closeSubLater(150)}
          onClick={act(() => {
            paste(location);
          })}
        />
        <div
          ref={neuRef}
          className="w11-sub-wrap"
          onMouseEnter={openSub}
          onMouseLeave={() => closeSubLater()}
        >
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={subOpen}
            className={'w11-menu-item' + (subOpen ? ' w11-menu-item--open' : '')}
            data-tutor="menue:neu"
            onClick={(e) => {
              e.stopPropagation();
              openSub();
            }}
          >
            <span className="w11-menu-item-icon"><PlusIcon /></span>
            <span className="w11-menu-item-label">Neu</span>
            <ChevronRight className="w11-menu-item-arrow" />
          </button>
          {subOpen && (
            <div
              className={'w11-menu w11-submenu' + (pos.flip ? ' w11-submenu--left' : '') + (pos.up ? ' w11-submenu--up' : '')}
              role="menu"
              onMouseEnter={openSub}
            >
              <Item
                tutor="menue:neu-ordner"
                icon={<FolderIcon size={24} />}
                label="Ordner"
                onClick={act(() => createFolder(location))}
              />
              <Item
                tutor="menue:neu-textdokument"
                icon={<TextIcon size={24} />}
                label="Textdokument"
                onClick={act(() => createTextFile(location))}
              />
            </div>
          )}
        </div>
      </>
    );
  }

  if (!body) return null;

  return (
    <div
      ref={ref}
      className="w11-menu w11-menu--main"
      role="menu"
      style={{ left: pos.x, top: pos.y }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {body}
    </div>
  );
}
