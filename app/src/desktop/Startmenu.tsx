// Startmenü wie in Windows 11: zentriert über der Taskleiste.
import { useEffect, useRef, useState } from 'react';
import { closeStartmenue, openProgram } from '../core/store';
import { EditorIcon, ExplorerIcon, FotosIcon, GreyIcon, PowerIcon, SearchIcon } from './Icons';

type Grau = 'einstellungen' | 'rechner' | 'kalender' | 'wetter' | 'mail';
const GRAUE: { kind: Grau; label: string }[] = [
  { kind: 'einstellungen', label: 'Einstellungen' },
  { kind: 'rechner', label: 'Rechner' },
  { kind: 'kalender', label: 'Kalender' },
  { kind: 'wetter', label: 'Wetter' },
  { kind: 'mail', label: 'E-Mail' },
];

export default function Startmenu() {
  const [hinweis, setHinweis] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const zeigeHinweis = (t: string) => {
    setHinweis(t);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHinweis(null), 3500);
  };

  const starte = (name: string) => {
    closeStartmenue();
    openProgram(name);
  };

  const echt = [
    { name: 'Explorer', icon: <ExplorerIcon size={48} /> },
    { name: 'Editor', icon: <EditorIcon size={48} /> },
    { name: 'Fotos', icon: <FotosIcon size={48} /> },
  ];

  return (
    <div
      className="w11-startmenu"
      data-tutor="startmenue"
      role="dialog"
      aria-label="Startmenü"
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="w11-start-search" aria-hidden="true">
        <SearchIcon />
        <span>Nach Apps, Einstellungen und Dokumenten suchen</span>
      </div>

      <div className="w11-start-head">Angeheftet</div>
      <div className="w11-start-grid">
        {echt.map((p) => (
          <button
            key={p.name}
            type="button"
            className="w11-start-tile"
            data-tutor={`startmenue:${p.name}`}
            onClick={() => starte(p.name)}
          >
            {p.icon}
            <span>{p.name}</span>
          </button>
        ))}
        {GRAUE.map((g) => (
          <button
            key={g.kind}
            type="button"
            className="w11-start-tile w11-start-tile--grey"
            onClick={() => zeigeHinweis(`„${g.label}“ brauchen wir heute nicht. Zum Üben reichen Explorer, Editor und Fotos.`)}
          >
            <GreyIcon kind={g.kind} size={48} />
            <span>{g.label}</span>
          </button>
        ))}
      </div>

      <div className="w11-start-hint" aria-live="polite">{hinweis ?? ' '}</div>

      <div className="w11-start-foot">
        <div className="w11-start-user">
          <span className="w11-start-avatar" aria-hidden="true">B</span>
          <span>Benutzer</span>
        </div>
        <button
          type="button"
          className="w11-start-power"
          title="Ein/Aus"
          aria-label="Ein/Aus"
          data-tutor="startmenue:einaus"
          onClick={() => zeigeHinweis('Hier zum Üben nicht nötig. Der Computer bleibt einfach an.')}
        >
          <PowerIcon size={24} />
        </button>
      </div>
    </div>
  );
}
