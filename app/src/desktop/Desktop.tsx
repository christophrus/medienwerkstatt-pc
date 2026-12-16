// Simulierter Windows-11-Desktop. Füllt seinen Elterncontainer.
import { MouseEvent, ReactElement, useCallback, useEffect, useRef, useState } from 'react';
import {
  aktivesFenster, beantworteRueckfrage, closeStartmenue, copy, cut, emit, getState, openExplorer, paste, purge, remove, speichereEditor, startRename, useStore,
} from '../core/store';
import { ROOT } from '../core/types';
import ContextMenu, { MenuState } from './ContextMenu';
import Editor from './Editor';
import SpeichernDialog from './SpeichernDialog';
import Explorer from './Explorer';
import Fotos from './Fotos';
import Startmenu from './Startmenu';
import { ExplorerIcon, TrashIcon } from './Icons';
import Taskbar from './Taskbar';
import { useClicks } from './useClicks';
import './desktop.css';

export default function Desktop() {
  const explorerOpen = useStore((s) => s.explorer.open);
  const editorOpen = useStore((s) => !!s.fenster.Editor);
  const fotosOpen = useStore((s) => !!s.fenster.Fotos);
  const speichernOffen = useStore((s) => !!s.speichern);
  const rueckfrage = useStore((s) => !!s.rueckfrage);
  const editorDatei = useStore((s) => (s.editor.dateiId ? s.nodes[s.editor.dateiId]?.name : undefined));
  const startOpen = useStore((s) => s.startmenue);
  const nodes = useStore((s) => s.nodes);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const menuRef = useRef<MenuState | null>(null);
  const [purgeId, setPurgeId] = useState<string | null>(null);
  const [deskSel, setDeskSel] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const clicked = useClicks();

  const trashFull = Object.values(nodes).some((n) => n.parentId === ROOT.trash);

  const showMenu = useCallback((m: MenuState | null) => {
    menuRef.current = m;
    setMenu(m);
  }, []);

  const closeMenu = useCallback(
    (announce: boolean) => {
      if (!menuRef.current) return;
      showMenu(null);
      if (announce) emit({ type: 'menue_geschlossen' });
    },
    [showMenu],
  );

  const openMenuAt = useCallback(
    (e: MouseEvent, kind: MenuState['kind'], id?: string) => {
      const rect = containerRef.current?.getBoundingClientRect();
      const x = e.clientX - (rect?.left ?? 0);
      const y = e.clientY - (rect?.top ?? 0);
      showMenu({ x, y, kind, id });
      if (kind === 'desktop') emit({ type: 'kontextmenue_geoeffnet', ziel: 'desktop' });
      else if (kind === 'bg') emit({ type: 'kontextmenue_geoeffnet', ziel: 'hintergrund' });
      else emit({ type: 'kontextmenue_geoeffnet', ziel: 'element', name: getState().nodes[id!]?.name });
    },
    [showMenu],
  );

  // Klick außerhalb des Menüs schließt es (Klick geht trotzdem durch, damit z. B. ein
  // Rechtsklick an anderer Stelle direkt ein neues Menü öffnen kann).
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (t?.closest('.w11-menu')) return;
      closeMenu(true);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [menu, closeMenu]);

  // Klick außerhalb des Startmenüs (und nicht auf den Startknopf) schließt es.
  useEffect(() => {
    if (!startOpen) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (t?.closest('.w11-startmenu') || t?.closest('[data-tutor="startknopf"]')) return;
      closeStartmenue();
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [startOpen]);

  // Tastatur: Escape, F2, Entf, Strg+C/X/V/S
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Strg+S gilt dem Editor, auch wenn der Cursor gerade nicht im Text steht. Chrome soll nie die Webseite speichern.
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (aktivesFenster() === 'Editor') speichereEditor();
        return;
      }
      if (e.key === 'Escape') {
        if (getState().rueckfrage) {
          beantworteRueckfrage('abbrechen');
        } else if (getState().startmenue) {
          e.preventDefault();
          closeStartmenue();
        } else if (menuRef.current) {
          e.preventDefault();
          closeMenu(true);
        } else if (purgeId) {
          setPurgeId(null);
        }
        return;
      }
      const tgt = e.target as HTMLElement | null;
      if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA')) return;
      const s = getState();
      if (!s.explorer.open || s.fenster.Explorer?.minimiert || s.renamingId || s.rueckfrage || purgeId) return;
      const loc = s.explorer.location;
      const inTrash = loc === ROOT.trash;
      const alle = s.selectedIds.filter((id) => s.nodes[id]?.parentId === loc);
      const sel = alle.length > 0;
      const ctrl = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (e.key === 'F2' && alle.length === 1 && !inTrash) {
        e.preventDefault();
        startRename(alle[0]);
      } else if (e.key === 'Delete' && sel && !inTrash) {
        e.preventDefault();
        remove(alle);
      } else if (ctrl && key === 'c' && sel && !inTrash) {
        e.preventDefault();
        copy(alle);
      } else if (ctrl && key === 'x' && sel && !inTrash) {
        e.preventDefault();
        cut(alle);
      } else if (ctrl && key === 'v' && !inTrash && s.clipboard) {
        e.preventDefault();
        paste(loc);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeMenu, purgeId]);

  // Explorer geschlossen → offenes Menü weg
  useEffect(() => {
    if (!explorerOpen && menuRef.current && menuRef.current.kind !== 'desktop') showMenu(null);
  }, [explorerOpen, showMenu]);

  const deskIcon = (key: string, label: string, icon: ReactElement, onOpen: () => void, extra?: string) => (
    <div
      onMouseEnter={() => {
        emit({ type: 'gezeigt', name: 'desktop-symbol' });
        if (extra) emit({ type: 'gezeigt', name: extra });
      }}
      className={'w11-desk-icon' + (deskSel === key ? ' w11-desk-icon--selected' : '')}
      data-tutor={`desktop:${label}`}
      data-ablage={extra === 'papierkorb' ? ROOT.trash : undefined}
      onClick={(e) => {
        e.stopPropagation();
        setDeskSel(key);
        if (clicked('desk:' + key, e)) onOpen();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDeskSel(key);
      }}
    >
      {icon}
      <span className="w11-desk-label">{label}</span>
    </div>
  );

  return (
    <div
      ref={containerRef}
      className="w11-desktop"
      onClick={() => setDeskSel(null)}
      onContextMenu={(e) => {
        e.preventDefault();
        setDeskSel(null);
        openMenuAt(e, 'desktop');
      }}
    >
      <div
        className="w11-desk-bg"
        data-tutor="hintergrundbild"
        onMouseEnter={() => emit({ type: 'gezeigt', name: 'hintergrundbild' })}
      />
      <div className="w11-desk-icons">
        {deskIcon('explorer', 'Explorer', <ExplorerIcon size={56} />, () => openExplorer())}
        {deskIcon('papierkorb', 'Papierkorb', <TrashIcon size={56} full={trashFull} />, () =>
          openExplorer(ROOT.trash), 'papierkorb',
        )}
      </div>

      {explorerOpen && <Explorer onMenu={openMenuAt} />}
      {editorOpen && <Editor />}
      {fotosOpen && <Fotos />}

      <Taskbar />
      {startOpen && <Startmenu />}

      {menu && (
        <ContextMenu
          menu={menu}
          containerRef={containerRef}
          onClose={closeMenu}
          onAskPurge={(id) => setPurgeId(id)}
        />
      )}

      {speichernOffen && <SpeichernDialog />}

      {rueckfrage && (
        <div className="w11-dialog-overlay" onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>
          <div className="w11-dialog" role="alertdialog" aria-label="Änderungen speichern?">
            <div className="w11-dialog-title">Möchtest du die Änderungen speichern?</div>
            <div className="w11-dialog-text">
              {editorDatei
                ? `In „${editorDatei}“ hast du etwas geändert.`
                : 'Der Text hat noch keinen Namen und keinen Platz.'}
            </div>
            <div className="w11-dialog-buttons">
              <button
                type="button"
                className="w11-btn w11-btn--primaer"
                data-tutor="rueckfrage:speichern"
                autoFocus
                onClick={() => beantworteRueckfrage('speichern')}
              >
                Speichern
              </button>
              <button
                type="button"
                className="w11-btn"
                data-tutor="rueckfrage:nicht-speichern"
                onClick={() => beantworteRueckfrage('nicht-speichern')}
              >
                Nicht speichern
              </button>
              <button
                type="button"
                className="w11-btn"
                data-tutor="rueckfrage:abbrechen"
                onClick={() => beantworteRueckfrage('abbrechen')}
              >
                Abbrechen
              </button>
            </div>
          </div>
        </div>
      )}

      {purgeId && getState().nodes[purgeId] && (
        <div className="w11-dialog-overlay" onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>
          <div className="w11-dialog" role="alertdialog" aria-label="Endgültig löschen">
            <div className="w11-dialog-title">Wirklich endgültig löschen?</div>
            <div className="w11-dialog-text">
              „{getState().nodes[purgeId].name}“ wird dauerhaft gelöscht. Das kann man nicht rückgängig machen.
            </div>
            <div className="w11-dialog-buttons">
              <button
                type="button"
                className="w11-btn w11-btn--danger"
                data-tutor="dialog:ja"
                onClick={() => {
                  purge(purgeId);
                  setPurgeId(null);
                }}
              >
                Ja, endgültig löschen
              </button>
              <button
                type="button"
                className="w11-btn"
                data-tutor="dialog:abbrechen"
                autoFocus
                onClick={() => setPurgeId(null)}
              >
                Abbrechen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
