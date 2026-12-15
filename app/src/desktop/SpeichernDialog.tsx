// Vereinfachtes „Speichern unter“ im Windows-11-Stil: links die bekannte Seitenleiste,
// rechts die Ordner (Doppelklick öffnet), unten Dateiname und „Speichern“.
import { Fragment, useEffect, useRef, useState } from 'react';
import {
  childrenOf, speichereUnter, speichernAbbrechen, speichernOrt, useStore,
} from '../core/store';
import { FsNode, ROOT, ROOT_NAMES } from '../core/types';
import { ChevronRight, CloseIcon, NodeIcon, SideIcon, UpIcon } from './Icons';
import { useClicks } from './useClicks';

const SEITENLEISTE = [ROOT.desktop, ROOT.dokumente, ROOT.bilder, ROOT.musik] as const;

function rootOf(id: string, nodes: Record<string, FsNode>): string {
  let n: FsNode | undefined = nodes[id];
  while (n?.parentId) n = nodes[n.parentId];
  return n?.id ?? id;
}

export default function SpeichernDialog() {
  const ort = useStore((s) => s.speichern?.ort);
  const nodes = useStore((s) => s.nodes);
  const [name, setName] = useState('');
  const [auswahl, setAuswahl] = useState<string | null>(null);
  const clicked = useClicks();
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setAuswahl(null); }, [ort]);

  if (!ort) return null;
  const hier = nodes[ort];
  const inhalt = childrenOf(ort);
  const wurzel = rootOf(ort, nodes);
  const pfad: FsNode[] = [];
  for (let c: FsNode | undefined = hier; c; c = c.parentId ? nodes[c.parentId] : undefined) pfad.unshift(c);
  const ok = name.trim().length > 0;

  return (
    <div
      className="w11-dialog-overlay"
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="w11-speichern" role="dialog" aria-label="Speichern unter" data-tutor="speichern-fenster">
        <div className="w11-speichern-titel">
          <span>Speichern unter</span>
          <button type="button" className="w11-winbtn w11-winbtn--close" aria-label="Abbrechen" onClick={speichernAbbrechen}>
            <CloseIcon />
          </button>
        </div>

        <div className="w11-navbar">
          <button
            type="button"
            className="w11-navbtn"
            data-tutor="speichern-hoch"
            title="Eine Ebene nach oben"
            aria-label="Eine Ebene nach oben"
            disabled={!hier?.parentId}
            onClick={() => hier?.parentId && speichernOrt(hier.parentId)}
          >
            <UpIcon />
          </button>
          <div className="w11-address" aria-label="Adressleiste" data-tutor="speichern-adresse">
            {pfad.map((c, i) => (
              <Fragment key={c.id}>
                {i > 0 && <ChevronRight className="w11-crumb-sep" size={14} />}
                <button
                  type="button"
                  className={'w11-crumb' + (i === pfad.length - 1 ? ' w11-crumb--last' : '')}
                  onClick={() => speichernOrt(c.id)}
                >
                  {c.name}
                </button>
              </Fragment>
            ))}
          </div>
        </div>

        <div className="w11-body">
          <nav className="w11-sidebar" aria-label="Seitenleiste">
            {SEITENLEISTE.map((id) => (
              <button
                key={id}
                type="button"
                className={'w11-side-item' + (wurzel === id ? ' w11-side-item--active' : '')}
                data-tutor={`speichern-seitenleiste:${ROOT_NAMES[id]}`}
                onClick={() => speichernOrt(id)}
              >
                <SideIcon id={id} />
                <span>{ROOT_NAMES[id]}</span>
              </button>
            ))}
          </nav>
          <div className="w11-content" onClick={() => setAuswahl(null)}>
            {inhalt.length === 0 && <div className="w11-empty">Dieser Ordner ist leer.</div>}
            <div className="w11-grid">
              {inhalt.map((n) => {
                const ordner = n.type === 'folder';
                return (
                  <div
                    key={n.id}
                    className={
                      'w11-item' +
                      (auswahl === n.id ? ' w11-item--selected' : '') +
                      (ordner ? '' : ' w11-item--blass')
                    }
                    data-tutor={ordner ? `speichern-ordner:${n.name}` : undefined}
                    title={n.name}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!ordner) {
                        // Wie in Windows: Ein Klick auf eine Datei übernimmt ihren Namen (zum Überschreiben).
                        setName(n.name);
                        return;
                      }
                      setAuswahl(n.id);
                      if (clicked(n.id, e)) speichernOrt(n.id);
                    }}
                  >
                    <NodeIcon node={n} size={56} className="w11-item-icon" />
                    <span className="w11-item-name">{n.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="w11-speichern-fuss">
          <label className="w11-speichern-zeile">
            <span>Dateiname:</span>
            <input
              ref={nameRef}
              autoFocus
              className="w11-speichern-name"
              data-tutor={ok ? 'speichern-name' : 'speichern-name-leer'}
              value={name}
              spellCheck={false}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') e.preventDefault(); // nicht die Webseite speichern
                if (e.key === 'Enter' && ok) speichereUnter(name);
                if (e.key === 'Escape') speichernAbbrechen();
              }}
            />
          </label>
          <div className="w11-speichern-zeile w11-speichern-typ">
            <span>Dateityp:</span>
            <span>Textdateien (*.txt)</span>
          </div>
          <div className="w11-dialog-buttons">
            <button
              type="button"
              className="w11-btn w11-btn--primaer"
              data-tutor="speichern-ok"
              disabled={!ok}
              onClick={() => speichereUnter(name)}
            >
              Speichern
            </button>
            <button type="button" className="w11-btn" data-tutor="speichern-abbrechen" onClick={speichernAbbrechen}>
              Abbrechen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
