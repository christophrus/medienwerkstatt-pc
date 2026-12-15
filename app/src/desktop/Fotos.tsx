// Fotos: kleine Galerie mit gezeichneten „Fotos“ vom Sommerfest. Klick vergrößert.
import { ReactNode, useState } from 'react';
import { ChevronLeft, ChevronRight, FotosIcon } from './Icons';
import WindowFrame from './WindowFrame';

interface Foto {
  titel: string;
  szene: ReactNode;
}

const Himmel = ({ a, b }: { a: string; b: string }) => (
  <>
    <defs>
      <linearGradient id={`h${a.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={a} />
        <stop offset="1" stopColor={b} />
      </linearGradient>
    </defs>
    <rect width="320" height="200" fill={`url(#h${a.slice(1)})`} />
  </>
);

const FOTOS: Foto[] = [
  {
    titel: 'Girlanden im Garten',
    szene: (
      <>
        <Himmel a="#9fd3ff" b="#e4f3ff" />
        <rect y="140" width="320" height="60" fill="#6cc070" />
        <path d="M0 30 Q80 80 160 30 T320 30" fill="none" stroke="#7a5a3a" strokeWidth="2" />
        {[20, 60, 100, 140, 180, 220, 260, 300].map((x, i) => (
          <path key={x} d={`M${x} ${i % 2 ? 48 : 40} l10 0 l-5 18z`} fill={['#ff6b6b', '#ffd54a', '#4fa8f0', '#7bd389'][i % 4]} />
        ))}
        <rect x="60" y="110" width="200" height="12" rx="3" fill="#a9754a" />
        <rect x="75" y="122" width="8" height="40" fill="#7a5233" />
        <rect x="237" y="122" width="8" height="40" fill="#7a5233" />
        <circle cx="120" cy="100" r="10" fill="#ff8a65" />
        <circle cx="200" cy="100" r="10" fill="#ffd54a" />
      </>
    ),
  },
  {
    titel: 'Sonnenuntergang',
    szene: (
      <>
        <Himmel a="#ff9a6b" b="#ffe3a0" />
        <circle cx="220" cy="120" r="34" fill="#fff3b0" />
        <path d="M0 140 Q60 110 120 140 T240 140 T320 130 V200 H0z" fill="#4a7f5a" />
        <path d="M0 165 Q80 145 160 165 T320 160 V200 H0z" fill="#2f5f45" />
        <path d="M40 140 l10-30 l10 30z M52 140 l12-38 l12 38z" fill="#244d38" />
      </>
    ),
  },
  {
    titel: 'Luftballons',
    szene: (
      <>
        <Himmel a="#b9e0ff" b="#f0f9ff" />
        {[[70, 70, '#ff6b6b'], [120, 50, '#ffd54a'], [170, 75, '#4fa8f0'], [220, 55, '#7bd389'], [260, 85, '#c58af0']].map(([x, y, c]) => (
          <g key={String(x)}>
            <ellipse cx={Number(x)} cy={Number(y)} rx="20" ry="25" fill={String(c)} />
            <path d={`M${x} ${Number(y) + 25} Q${Number(x) + 8} 150 160 190`} fill="none" stroke="#8892a0" strokeWidth="1.3" />
          </g>
        ))}
        <rect y="180" width="320" height="20" fill="#6cc070" />
      </>
    ),
  },
  {
    titel: 'Kuchenbüfett',
    szene: (
      <>
        <rect width="320" height="200" fill="#fff0dc" />
        <rect y="120" width="320" height="80" fill="#c98b5a" />
        <rect x="70" y="95" width="120" height="30" rx="4" fill="#f4c27a" />
        <rect x="70" y="80" width="120" height="18" rx="4" fill="#fff" />
        <circle cx="100" cy="76" r="6" fill="#e0405a" />
        <circle cx="130" cy="74" r="6" fill="#e0405a" />
        <circle cx="160" cy="76" r="6" fill="#e0405a" />
        <rect x="220" y="100" width="50" height="26" rx="4" fill="#8a5a3a" />
        <rect x="224" y="92" width="42" height="12" rx="4" fill="#f7e6c8" />
        <path d="M0 60h320" stroke="#e8c9a0" strokeWidth="2" />
        <circle cx="40" cy="30" r="10" fill="#ffd54a" />
      </>
    ),
  },
  {
    titel: 'Lampions am Abend',
    szene: (
      <>
        <Himmel a="#1f2f5c" b="#5b6fa8" />
        <path d="M0 40 Q160 90 320 40" fill="none" stroke="#c9d3ea" strokeWidth="1.5" />
        {[[40, 55, '#ff6b6b'], [95, 72, '#ffd54a'], [160, 78, '#7bd389'], [225, 72, '#4fa8f0'], [280, 55, '#ff9a6b']].map(([x, y, c]) => (
          <g key={String(x)}>
            <ellipse cx={Number(x)} cy={Number(y) + 14} rx="15" ry="18" fill={String(c)} opacity="0.95" />
            <rect x={Number(x) - 6} y={Number(y) - 2} width="12" height="4" fill="#444" />
          </g>
        ))}
        <rect y="160" width="320" height="40" fill="#233c33" />
        {[30, 80, 140, 200, 250, 295].map((x) => (
          <circle key={x} cx={x} cy={175} r="2" fill="#ffd54a" />
        ))}
      </>
    ),
  },
  {
    titel: 'Blumenwiese',
    szene: (
      <>
        <Himmel a="#8ccaf5" b="#dff1ff" />
        <path d="M0 110 Q80 80 160 110 T320 100 V200 H0z" fill="#79c36b" />
        <rect y="140" width="320" height="60" fill="#5fae58" />
        {[[40, 150, '#ff6b6b'], [90, 170, '#ffd54a'], [140, 150, '#fff'], [190, 175, '#ff8ac0'], [240, 150, '#ffd54a'], [285, 168, '#ff6b6b']].map(([x, y, c]) => (
          <g key={String(x)}>
            <path d={`M${x} ${y} v22`} stroke="#2f7f3c" strokeWidth="2" />
            <circle cx={Number(x)} cy={Number(y)} r="8" fill={String(c)} />
            <circle cx={Number(x)} cy={Number(y)} r="3" fill="#a05a1a" />
          </g>
        ))}
        <circle cx="270" cy="35" r="18" fill="#ffe27a" />
      </>
    ),
  },
];

const Bild = ({ f, className }: { f: Foto; className?: string }) => (
  <svg className={className} viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label={f.titel}>
    {f.szene}
  </svg>
);

export default function Fotos() {
  const [offen, setOffen] = useState<number | null>(null);
  const n = FOTOS.length;

  return (
    <WindowFrame
      name="Fotos"
      title={offen === null ? 'Fotos' : `${FOTOS[offen].titel} – Fotos`}
      className="w11-window--fotos"
      icon={<FotosIcon size={20} />}
    >
      {offen === null ? (
        <div className="w11-fotos-galerie" data-tutor="fotos-galerie">
          <div className="w11-fotos-kopf">Sommerfest · {n} Fotos</div>
          <div className="w11-fotos-raster">
            {FOTOS.map((f, i) => (
              <button
                key={f.titel}
                type="button"
                className="w11-foto-kachel"
                data-tutor={`foto:${f.titel}`}
                onClick={() => setOffen(i)}
                title={f.titel}
              >
                <Bild f={f} className="w11-foto-bild" />
                <span>{f.titel}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="w11-fotos-gross">
          <div className="w11-fotos-leiste">
            <button type="button" className="w11-btn" onClick={() => setOffen(null)}>
              <ChevronLeft size={18} /> Alle Fotos
            </button>
            <span>{FOTOS[offen].titel}</span>
          </div>
          <div className="w11-fotos-buehne">
            <button type="button" className="w11-navbtn" aria-label="Voriges Foto" onClick={() => setOffen((offen + n - 1) % n)}>
              <ChevronLeft size={22} />
            </button>
            <Bild f={FOTOS[offen]} className="w11-foto-gross" />
            <button type="button" className="w11-navbtn" aria-label="Nächstes Foto" onClick={() => setOffen((offen + 1) % n)}>
              <ChevronRight size={22} />
            </button>
          </div>
        </div>
      )}
    </WindowFrame>
  );
}
