// Taskleiste unten: Start, offene Programme (Strich darunter, aktives hervorgehoben), Uhr.
import { ReactNode, useEffect, useState } from 'react';
import { aktivesFenster, emit, taskbarClick, toggleStartmenue, useStore } from '../core/store';
import { EditorIcon, ExplorerIcon, FotosIcon, StartIcon } from './Icons';

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

const ICONS: Record<string, ReactNode> = {
  Explorer: <ExplorerIcon size={30} />,
  Editor: <EditorIcon size={30} />,
  Fotos: <FotosIcon size={30} />,
};

const gezeigt = (name: string) => () => emit({ type: 'gezeigt', name });

export default function Taskbar() {
  const fenster = useStore((s) => s.fenster);
  const aktiv = useStore((s) => aktivesFenster(s));
  const startOffen = useStore((s) => s.startmenue);
  const now = useNow();
  const time = now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // Explorer ist angeheftet (immer da); weitere Programme erscheinen, solange sie offen sind.
  const programme = ['Explorer', ...Object.keys(fenster).filter((n) => n !== 'Explorer')];

  return (
    <div
      className="w11-taskbar"
      data-tutor="taskleiste"
      onContextMenu={(e) => e.preventDefault()}
      onMouseEnter={gezeigt('taskleiste')}
    >
      <div className="w11-taskbar-center">
        <button
          type="button"
          className={'w11-taskbtn' + (startOffen ? ' w11-taskbtn--active' : '')}
          data-tutor="startknopf"
          title="Start"
          aria-label="Start"
          aria-expanded={startOffen}
          onMouseEnter={gezeigt('startknopf')}
          onClick={(e) => {
            e.stopPropagation();
            toggleStartmenue();
          }}
        >
          <StartIcon size={28} />
        </button>
        {programme.map((name) => {
          const offen = !!fenster[name];
          const cls =
            'w11-taskbtn' +
            (offen ? ' w11-taskbtn--open' : '') +
            (aktiv === name ? ' w11-taskbtn--active' : '');
          return (
            <button
              key={name}
              type="button"
              className={cls}
              data-tutor={`taskleiste:${name}`}
              title={name}
              aria-label={name}
              onClick={() => taskbarClick(name)}
            >
              {name === 'Explorer' && <span className="w11-alias" data-tutor="taskleiste:explorer" />}
              {ICONS[name]}
            </button>
          );
        })}
      </div>
      <div className="w11-clock" data-tutor="uhr" title={date} onMouseEnter={gezeigt('uhr')}>
        <span>{time}</span>
        <span>{date}</span>
      </div>
    </div>
  );
}
