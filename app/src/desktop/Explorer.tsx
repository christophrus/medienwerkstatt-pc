// Explorer-Fenster: Titelleiste, Navigation, Seitenleiste, Symbolansicht.
import { Fragment, MouseEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  cancelRename, childrenOf, emit, navigate, navigateUp, open, rename, select, useStore,
} from '../core/store';

/** Meldet einmal pro Betreten {type:'gezeigt'} (für die Explorer-Tour). */
const gezeigt = (name: string) => () => emit({ type: 'gezeigt', name });
import { FsNode, ROOT, ROOT_NAMES } from '../core/types';
import {
  BackIcon, ChevronRight, ForwardIcon, FolderIcon, NodeIcon,
  SideIcon, TrashIcon, UpIcon,
} from './Icons';
import { useClicks } from './useClicks';
import { useZiehen } from './useZiehen';
import WindowFrame from './WindowFrame';

export type MenuOpener = (e: MouseEvent, kind: 'bg' | 'element', id?: string) => void;

const SIDEBAR = [ROOT.desktop, ROOT.dokumente, ROOT.bilder, ROOT.musik] as const;

function rootOf(id: string, nodes: Record<string, FsNode>): string {
  let cur = nodes[id];
  while (cur && cur.parentId !== null) cur = nodes[cur.parentId];
  return cur?.id ?? id;
}

function RenameField({ node }: { node: FsNode }) {
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const dot = node.type === 'file' ? node.name.lastIndexOf('.') : -1;
    el.setSelectionRange(0, dot > 0 ? dot : node.name.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commit = () => {
    if (done.current) return;
    done.current = true;
    rename(node.id, ref.current?.value ?? node.name);
  };

  return (
    <input
      ref={ref}
      className="w11-rename"
      data-tutor="umbenennen-feld"
      defaultValue={node.name}
      spellCheck={false}
      autoComplete="off"
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') {
          e.preventDefault();
          commit();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          done.current = true;
          cancelRename();
        }
      }}
      onBlur={commit}
    />
  );
}

export default function Explorer({ onMenu }: { onMenu: MenuOpener }) {
  const nodes = useStore((s) => s.nodes);
  const location = useStore((s) => s.explorer.location);
  const selectedIds = useStore((s) => s.selectedIds);
  const renamingId = useStore((s) => s.renamingId);
  const neuId = useStore((s) => s.neuId);
  const clipboard = useStore((s) => s.clipboard);
  const clicked = useClicks();
  const inhalt = useRef<HTMLDivElement>(null);
  const { zug, rahmen, elementDown, flaecheDown } = useZiehen(inhalt, location === ROOT.trash);
  /** Leuchtet, solange man beim Ziehen darüber ist */
  const ablage = (id: string) => (zug?.ziel === id ? ' w11-ablage' : '');
  const ausgewaehlt = selectedIds.filter((id) => nodes[id]?.parentId === location).length;

  // Eigener Verlauf für Zurück/Vor
  const hist = useRef<{ list: string[]; i: number }>({ list: [location], i: 0 });
  const [, bump] = useState(0);
  useEffect(() => {
    const h = hist.current;
    if (h.list[h.i] === location) return;
    h.list = h.list.slice(0, h.i + 1).concat(location);
    h.i = h.list.length - 1;
    bump((n) => n + 1);
  }, [location]);
  const h = hist.current;
  const canBack = h.i > 0;
  const canForward = h.i < h.list.length - 1;
  const goHistory = (delta: number) => {
    const ni = h.i + delta;
    if (ni < 0 || ni >= h.list.length) return;
    h.i = ni;
    navigate(h.list[ni]);
  };

  const here = nodes[location];
  const inTrash = location === ROOT.trash;
  const items = childrenOf(location);
  const activeRoot = rootOf(location, nodes);
  const hasParent = !!here?.parentId;

  const crumbs: FsNode[] = [];
  for (let c: FsNode | undefined = here; c; c = c.parentId ? nodes[c.parentId] : undefined) crumbs.unshift(c);

  const clipIds = clipboard?.mode === 'cut' ? clipboard.ids : [];
  const trashFull = Object.values(nodes).some((n) => n.parentId === ROOT.trash);

  const clickItem = (e: MouseEvent, n: FsNode) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    if (renamingId === n.id) return;
    select(n.id);
    if (clicked(n.id, e) && !inTrash) open(n.id);
  };

  return (
    <WindowFrame
      name="Explorer"
      title={here?.name ?? 'Explorer'}
      className="w11-window--explorer"
      icon={inTrash ? <TrashIcon size={20} full={trashFull} /> : <FolderIcon size={20} />}
    >
      <div className="w11-navbar">
        <button
          type="button"
          className="w11-navbtn"
          data-tutor="explorer-zurueck"
          title="Zurück"
          aria-label="Zurück"
          disabled={!canBack}
          onClick={() => goHistory(-1)}
        >
          <BackIcon />
        </button>
        <button
          type="button"
          className="w11-navbtn"
          data-tutor="explorer-vor"
          title="Vor"
          aria-label="Vor"
          disabled={!canForward}
          onClick={() => goHistory(1)}
        >
          <ForwardIcon />
        </button>
        <button
          type="button"
          className="w11-navbtn"
          data-tutor="explorer-hoch"
          title="Eine Ebene nach oben"
          aria-label="Eine Ebene nach oben"
          disabled={!hasParent}
          onClick={() => navigateUp()}
        >
          <UpIcon />
        </button>
        <div className="w11-address" aria-label="Adressleiste" data-tutor="explorer-adresse" onMouseEnter={gezeigt('explorer-adresse')}>
          <span className="w11-address-icon">
            {inTrash ? <TrashIcon size={20} full={trashFull} /> : <FolderIcon size={20} />}
          </span>
          {crumbs.map((c, i) => (
            <Fragment key={c.id}>
              {i > 0 && <ChevronRight className="w11-crumb-sep" size={14} />}
              <button
                type="button"
                className={'w11-crumb' + (i === crumbs.length - 1 ? ' w11-crumb--last' : '')}
                onClick={() => navigate(c.id)}
              >
                {c.name}
              </button>
            </Fragment>
          ))}
        </div>
      </div>

      <div className="w11-body">
        <nav className="w11-sidebar" aria-label="Seitenleiste" data-tutor="explorer-seitenleiste" onMouseEnter={gezeigt('explorer-seitenleiste')}>
          {SIDEBAR.map((id) => (
            <button
              key={id}
              type="button"
              className={'w11-side-item' + (activeRoot === id ? ' w11-side-item--active' : '') + ablage(id)}
              data-ablage={id}
              data-tutor={`seitenleiste:${ROOT_NAMES[id]}`}
              onClick={() => navigate(id)}
            >
              <SideIcon id={id} />
              <span>{ROOT_NAMES[id]}</span>
            </button>
          ))}
          <div className="w11-side-sep" />
          <button
            type="button"
            className={'w11-side-item' + (activeRoot === ROOT.trash ? ' w11-side-item--active' : '') + ablage(ROOT.trash)}
            data-ablage={ROOT.trash}
            data-tutor="seitenleiste:Papierkorb"
            onClick={() => navigate(ROOT.trash)}
          >
            <TrashIcon size={22} full={trashFull} />
            <span>Papierkorb</span>
          </button>
        </nav>

        <div
          ref={inhalt}
          className="w11-content"
          onPointerDown={flaecheDown}
          data-tutor="hintergrund"
          onMouseEnter={gezeigt('explorer-inhalt')}
          onClick={() => select(null)}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onMenu(e, 'bg');
          }}
        >
          {items.length === 0 && <div className="w11-empty">Dieser Ordner ist leer.</div>}
          <div className="w11-grid">
            {items.map((n) => {
              const selected = rahmen ? rahmen.ids.includes(n.id) : selectedIds.includes(n.id);
              return (
                <div
                  key={n.id}
                  className={
                    'w11-item' +
                    (selected ? ' w11-item--selected' : '') +
                    (clipIds.includes(n.id) || zug?.ids.includes(n.id) ? ' w11-item--cut' : '') +
                    ablage(n.id)
                  }
                  data-id={n.id}
                  data-ablage={n.type === 'folder' && !inTrash ? n.id : undefined}
                  onPointerDown={(e) => elementDown(e, n.id)}
                  onDragStart={(e) => e.preventDefault()}
                  data-tutor={`element:${n.name}`}
                  title={renamingId === n.id ? undefined : n.name}
                  onClick={(e) => clickItem(e, n)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!selectedIds.includes(n.id)) select(n.id);
                    onMenu(e, 'element', n.id);
                  }}
                >
                  {n.id === neuId && <span className="w11-alias" data-tutor="element:neu" />}
                  <NodeIcon node={n} size={64} className="w11-item-icon" />
                  {renamingId === n.id ? (
                    <RenameField node={n} />
                  ) : (
                    <span className="w11-item-name">{n.name}</span>
                  )}
                </div>
              );
            })}
          </div>
          {rahmen && <div className="w11-rahmen" style={{ left: rahmen.left, top: rahmen.top, width: rahmen.width, height: rahmen.height }} />}
        </div>
      </div>

      <div className="w11-statusbar" data-tutor="explorer-status" onMouseEnter={gezeigt('explorer-status')}>
        {items.length === 1 ? '1 Element' : `${items.length} Elemente`}
        {ausgewaehlt > 0 ? ` · ${ausgewaehlt} ${ausgewaehlt === 1 ? 'Element' : 'Elemente'} ausgewählt` : ''}
      </div>

      {zug && nodes[zug.ids[0]] && createPortal(
        <div className="w11-zug" style={{ left: zug.x, top: zug.y }}>
          <NodeIcon node={nodes[zug.ids[0]]} size={64} />
          {zug.ids.length > 1 && <span className="w11-zug-zahl">{zug.ids.length}</span>}
          {zug.ziel && (
            <span className="w11-zug-text">
              {zug.ziel === ROOT.trash ? 'In den Papierkorb' : `Nach „${nodes[zug.ziel]?.name}“ verschieben`}
            </span>
          )}
        </div>,
        document.body,
      )}
    </WindowFrame>
  );
}
