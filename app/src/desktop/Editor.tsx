// Editor (Notepad im Windows-11-Look). Das Menü „Datei“ kann Speichern und Speichern unter;
// „Bearbeiten“ und „Ansicht“ sind nur Optik.
import { useEffect, useRef, useState } from 'react';
import {
  editorGeaendert, emit, oeffneSpeichernUnter, setEditorText, speichereEditor, textFertig, useStore,
} from '../core/store';
import { EditorIcon } from './Icons';
import WindowFrame from './WindowFrame';

export default function Editor() {
  const text = useStore((s) => s.editor.text);
  const datei = useStore((s) => (s.editor.dateiId ? s.nodes[s.editor.dateiId]?.name : undefined));
  const geaendert = useStore((s) => editorGeaendert(s));
  const [menue, setMenue] = useState(false);
  const menueRef = useRef<HTMLDivElement>(null);

  // Menü schließt bei Klick irgendwo anders
  useEffect(() => {
    if (!menue) return;
    const zu = (e: PointerEvent) => {
      if (!menueRef.current?.contains(e.target as Node)) setMenue(false);
    };
    window.addEventListener('pointerdown', zu, true);
    return () => window.removeEventListener('pointerdown', zu, true);
  }, [menue]);

  const zeilen = text.split('\n');
  const zeile = zeilen.length;
  const spalte = zeilen[zeilen.length - 1].length + 1;

  return (
    <WindowFrame
      name="Editor"
      title={`${datei && geaendert ? '*' : ''}${datei ?? 'Unbenannt'} – Editor`}
      className="w11-window--editor"
      icon={<EditorIcon size={20} />}
    >
      <div className="w11-menubar">
        <div className="w11-menubar-datei" ref={menueRef}>
          <button
            type="button"
            className={'w11-menubar-btn' + (menue ? ' w11-menubar-btn--offen' : '')}
            data-tutor="editor-menue:datei"
            onClick={() => {
              const neu = !menue;
              setMenue(neu);
              if (neu) emit({ type: 'editor_menue_geoeffnet' });
            }}
          >
            Datei
          </button>
          {menue && (
            <div className="w11-menu w11-editor-dateimenue" role="menu">
              <button
                type="button"
                role="menuitem"
                className="w11-menu-item"
                data-tutor="menue:speichern"
                onClick={() => { setMenue(false); speichereEditor(); }}
              >
                <span className="w11-menu-item-label">Speichern</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="w11-menu-item"
                data-tutor="menue:speichern-unter"
                onClick={() => { setMenue(false); oeffneSpeichernUnter(); }}
              >
                <span className="w11-menu-item-label">Speichern unter …</span>
              </button>
            </div>
          )}
        </div>
        <span aria-hidden="true">Bearbeiten</span>
        <span aria-hidden="true">Ansicht</span>
      </div>
      <textarea
        className="w11-editor-text"
        data-tutor="editor-textfeld"
        value={text}
        placeholder="Hier tippen …"
        spellCheck={false}
        onChange={(e) => setEditorText(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
            e.preventDefault();
            speichereEditor();
            return;
          }
          if (e.key === 'Enter' && textFertig()) emit({ type: 'text', text });
        }}
      />
      <div className="w11-statusbar w11-editor-status">
        <span>Zeile {zeile}, Spalte {spalte}</span>
        <span>100 %</span>
        <span>Windows (CRLF)</span>
        <span>UTF-8</span>
      </div>
    </WindowFrame>
  );
}
