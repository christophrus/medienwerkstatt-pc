// Die vier Bilder aus „Auf etwas zeigen“. Selbst gezeichnet statt Emoji: Die sehen je nach Windows anders aus,
// und das Gesicht säße dann nicht überall richtig. Wer gefunden ist, lacht.

/** Lachendes Gesicht, Mitte bei x/y */
function Gesicht({ x, y, g = 1 }: { x: number; y: number; g?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${g})`}>
      <g className="bn-gesicht">
        <ellipse cx="-11" cy="-6" rx="3.6" ry="5" fill="#43352b" />
        <ellipse cx="11" cy="-6" rx="3.6" ry="5" fill="#43352b" />
        <circle cx="-9.8" cy="-8" r="1.3" fill="#fff" />
        <circle cx="12.2" cy="-8" r="1.3" fill="#fff" />
        <circle cx="-18" cy="4" r="4" fill="#ff8f7a" opacity="0.6" />
        <circle cx="18" cy="4" r="4" fill="#ff8f7a" opacity="0.6" />
        <path d="M-11 4 Q0 8 11 4 Q9 17 0 17 Q-9 17 -11 4Z" fill="#8c3030" stroke="#43352b" strokeWidth="2" strokeLinejoin="round" />
        <path d="M-5.5 14.5 Q0 9.5 5.5 14.5 Q3 17 0 17 Q-3 17 -5.5 14.5Z" fill="#ff8f8f" />
      </g>
    </g>
  );
}

const RAND = { stroke: '#5b4a3d', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Sonne({ froh }: { froh: boolean }) {
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M51 24 L60 5 L69 24Z" fill="#ffb938" {...RAND} transform={`rotate(${i * 30} 60 60)`} />
      ))}
      <circle cx="60" cy="60" r="36" fill="#ffd94a" {...RAND} />
      {froh && <Gesicht x={60} y={58} g={1.2} />}
    </>
  );
}

function Blume({ froh }: { froh: boolean }) {
  return (
    <>
      <path d="M60 72 V114" fill="none" stroke="#5b4a3d" strokeWidth="10" strokeLinecap="round" />
      <path d="M60 72 V114" fill="none" stroke="#5cb85c" strokeWidth="5" strokeLinecap="round" />
      <path d="M60 110 Q32 110 28 88 Q52 86 60 110Z" fill="#74cc6c" {...RAND} />
      <path d="M60 110 Q88 110 92 88 Q68 86 60 110Z" fill="#74cc6c" {...RAND} />
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx="60" cy="18" rx="12" ry="14" fill={i % 2 ? '#ff9dbb' : '#ff82a8'} {...RAND} transform={`rotate(${i * 45} 60 46)`} />
      ))}
      <circle cx="60" cy="46" r="23" fill="#ffe07a" {...RAND} />
      {froh && <Gesicht x={60} y={44} g={0.82} />}
    </>
  );
}

function Haus({ froh }: { froh: boolean }) {
  return (
    <>
      <rect x="82" y="16" width="13" height="26" fill="#c9825f" {...RAND} />
      <rect x="22" y="52" width="76" height="58" fill="#fff4dc" {...RAND} />
      <path d="M10 56 L60 10 L110 56Z" fill="#f07a5f" {...RAND} />
      <circle cx="60" cy="38" r="8" fill="#9adcf5" {...RAND} />
      <rect x="29" y="84" width="16" height="16" rx="2" fill="#9adcf5" {...RAND} />
      <rect x="75" y="84" width="16" height="16" rx="2" fill="#9adcf5" {...RAND} />
      <path d="M51 110 V94 Q51 86 60 86 Q69 86 69 94 V110Z" fill="#b9744f" {...RAND} />
      {froh && <Gesicht x={60} y={68} g={0.78} />}
    </>
  );
}

function Katze({ froh }: { froh: boolean }) {
  return (
    <>
      <path d="M22 54 L20 12 L48 28Z" fill="#f6b95c" {...RAND} />
      <path d="M98 54 L100 12 L72 28Z" fill="#f6b95c" {...RAND} />
      <path d="M27 38 L26 22 L38 29Z" fill="#ffb3a7" />
      <path d="M93 38 L94 22 L82 29Z" fill="#ffb3a7" />
      <ellipse cx="60" cy="66" rx="46" ry="42" fill="#ffd083" {...RAND} />
      <path d="M60 26 V40 M48 28 V38 M72 28 V38" fill="none" stroke="#e09a3e" strokeWidth="5" strokeLinecap="round" />
      <path d="M8 66 L28 70 M8 82 L28 78 M112 66 L92 70 M112 82 L92 78" {...RAND} strokeWidth="2.5" />
      {froh ? (
        <g className="bn-gesicht">
          <path d="M35 60 Q42 49 49 60 M71 60 Q78 49 85 60" fill="none" {...RAND} strokeWidth="4" />
          <circle cx="33" cy="75" r="6" fill="#ff8f7a" opacity="0.6" />
          <circle cx="87" cy="75" r="6" fill="#ff8f7a" opacity="0.6" />
          <path d="M45 78 Q52.5 85 60 78 Q67.5 85 75 78 Q73 98 60 98 Q47 98 45 78Z" fill="#8c3030" {...RAND} />
          <path d="M52 94 Q60 86 68 94 Q65 98 60 98 Q55 98 52 94Z" fill="#ff8f8f" />
        </g>
      ) : (
        <>
          <ellipse cx="42" cy="58" rx="5" ry="7" fill="#43352b" />
          <ellipse cx="78" cy="58" rx="5" ry="7" fill="#43352b" />
          <path d="M52 84 H68" {...RAND} />
        </>
      )}
      <path d="M54 69 H66 L60 77Z" fill="#f08a80" {...RAND} strokeWidth="2" />
    </>
  );
}

const ZEICHNUNG = { sonne: Sonne, blume: Blume, haus: Haus, katze: Katze };
export type BildId = keyof typeof ZEICHNUNG;

export function ZeigeBild({ id, froh }: { id: BildId; froh: boolean }) {
  const Bild = ZEICHNUNG[id];
  return <svg className="bn-bild-zeichnung" viewBox="0 0 120 120" aria-hidden="true"><Bild froh={froh} /></svg>;
}
