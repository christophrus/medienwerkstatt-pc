import { useEffect, useRef, useState, type PointerEvent as RPointerEvent, type MouseEvent as RMouseEvent } from 'react';
import { emit } from '../core/store';
import { Buehne, useDoppelklick } from './common';
import type { BuehnenProps } from './index';

// ======================================================================
// Q1 · Doppelklick: Geschenkpakete in Klaus' Kiste.
// geklickt {name:'paket'} (jeder Einfachklick), doppelgeklickt {name:'paket'} (öffnet),
// spiel_fortschritt = Anzahl geöffneter Pakete (von 4).
// ======================================================================

const PAKETE = [
  { inhalt: '🖼️', farbe: '#f7a8b8', band: '#fff3b0' },
  { inhalt: '🌻', farbe: '#9fd3f5', band: '#ffe0e8' },
  { inhalt: '📷', farbe: '#b9e3a5', band: '#fff3b0' },
  { inhalt: '🎈', farbe: '#d3c0f5', band: '#ffe0e8' },
];

export function Doppelklick(_props: BuehnenProps) {
  const [offen, setOffen] = useState<number[]>([]);
  const [hinweis, setHinweis] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const offenRef = useRef<number[]>([]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const klick = useDoppelklick<number>(
    () => emit({ type: 'geklickt', name: 'paket' }),
    (i) => {
      if (offenRef.current.includes(i)) return;
      offenRef.current = [...offenRef.current, i];
      setOffen(offenRef.current);
      setHinweis(null);
      emit({ type: 'doppelgeklickt', name: 'paket' });
      emit({ type: 'spiel_fortschritt', wert: offenRef.current.length });
    },
    (i) => {
      if (offenRef.current.includes(i)) return;
      setHinweis(i);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setHinweis(null), 3200);
    },
  );

  return (
    <Buehne klasse="bn-doppel">
      <div className="bn-kiste-bereich">
        <div className="bn-pakete">
          {PAKETE.map((p, i) => {
            const auf = offen.includes(i);
            return (
              <div key={i} className="bn-paket-platz">
                <button
                  type="button"
                  tabIndex={-1}
                  className={`bn-paket ${auf ? 'bn-paket-auf' : ''} ${hinweis === i ? 'bn-wackelt' : ''}`}
                  data-tutor={auf ? undefined : 'paket'}
                  style={{ ['--p' as string]: p.farbe, ['--band' as string]: p.band }}
                  onClick={() => klick(i)}
                >
                  {auf ? <span className="bn-paket-inhalt">{p.inhalt}</span> : <span className="bn-schleife">🎀</span>}
                </button>
              </div>
            );
          })}
        </div>
        {hinweis !== null && (
          <div className="bn-sprech">{'Fast! Zweimal schnell hintereinander.'}</div>
        )}
        <div className="bn-kiste">
          <span className="bn-kiste-name">Klaus’ Kiste</span>
        </div>
      </div>
    </Buehne>
  );
}

// ======================================================================
// Q1 · Rechtsklick: Schwarz-Weiß-Bild ausmalen über das Rechtsklick-Menü.
// rechtsgeklickt {name:'flaeche'}, geklickt {name:'farbe'},
// spiel_fortschritt = Anzahl verschiedener ausgemalter Flächen (von 6).
// ======================================================================

const FLAECHEN = [
  { id: 'himmel', d: 'M0 0H400V200H0Z' },
  { id: 'wiese', d: 'M0 200H400V280H0Z' },
  { id: 'sonne', d: 'M330 22a33 33 0 1 0 .1 0Z' },
  { id: 'wand', d: 'M110 120H260V220H110Z' },
  { id: 'dach', d: 'M92 125L185 52L278 125Z' },
  { id: 'tuer', d: 'M170 162H208V220H170Z' },
];
const FARBEN = [
  { id: 'rot', name: 'Rot', c: '#f27a7a' },
  { id: 'orange', name: 'Orange', c: '#ffaa55' },
  { id: 'gelb', name: 'Gelb', c: '#ffe066' },
  { id: 'gruen', name: 'Grün', c: '#7fd07f' },
  { id: 'blau', name: 'Blau', c: '#6db6f0' },
  { id: 'lila', name: 'Lila', c: '#b99af0' },
];

export function Rechtsklick(_props: BuehnenProps) {
  const stage = useRef<HTMLDivElement>(null);
  const [farben, setFarben] = useState<Record<string, string>>({});
  const [menu, setMenu] = useState<{ flaeche: string; x: number; y: number } | null>(null);

  function rechts(e: RMouseEvent, flaeche: string) {
    e.preventDefault();
    e.stopPropagation();
    const r = stage.current!.getBoundingClientRect();
    const m = Math.min(r.width, r.height);
    const x = Math.max(8, Math.min(e.clientX - r.left, r.width - m * 0.54 - 8));
    const y = Math.max(8, Math.min(e.clientY - r.top, r.height - m * 0.46 - 8));
    setMenu({ flaeche, x, y });
    emit({ type: 'rechtsgeklickt', name: 'flaeche' });
  }

  function waehle(c: string) {
    if (!menu) return;
    const neu = { ...farben, [menu.flaeche]: c };
    setFarben(neu);
    setMenu(null);
    emit({ type: 'geklickt', name: 'farbe' });
    emit({ type: 'spiel_fortschritt', wert: Object.keys(neu).length });
  }

  return (
    <Buehne klasse="bn-rechts">
      <div
        ref={stage}
        className="bn-rechts-innen"
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (menu && !(e.target as HTMLElement).closest('.bn-farbmenu')) setMenu(null);
        }}
        onKeyDown={(e) => e.key === 'Escape' && setMenu(null)}
      >
        <div className="bn-leinwand">
          <svg viewBox="0 0 400 280" className="bn-malbild">
            {FLAECHEN.map((f) => (
              <path
                key={f.id}
                d={f.d}
                className="bn-flaeche"
                data-tutor={`flaeche:${f.id}`}
                style={{ fill: farben[f.id] ?? '#fff' }}
                onContextMenu={(e) => rechts(e, f.id)}
              />
            ))}
          </svg>
        </div>
        {menu && (
          <div className="bn-farbmenu" style={{ left: menu.x, top: menu.y }}>
            <div className="bn-farbmenu-titel">{'Such dir eine Farbe aus'}</div>
            <div className="bn-farben">
              {FARBEN.map((f) => (
                <button key={f.id} type="button" tabIndex={-1} className="bn-farbe" data-tutor={`farbe:${f.id}`} onClick={() => waehle(f.c)}>
                  <span style={{ background: f.c }} />
                  {f.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Buehne>
  );
}

// ======================================================================
// Q1 · Ziehen: Fotos in die passende Kiste ziehen.
// geklickt {name:'foto'} (Foto angefasst), abgelegt {name:<Foto>, ziel:<Kiste>} (nur richtig),
// spiel_fortschritt = Anzahl einsortierter Fotos (von 6).
// ======================================================================

const FOTOS = [
  { id: 'sonnenblume', emoji: '🌻', label: 'Sonnenblume', kat: 'blumen' },
  { id: 'hund', emoji: '🐶', label: 'Hund', kat: 'tiere' },
  { id: 'tulpe', emoji: '🌷', label: 'Tulpe', kat: 'blumen' },
  { id: 'katze', emoji: '🐱', label: 'Katze', kat: 'tiere' },
  { id: 'rose', emoji: '🌹', label: 'Rose', kat: 'blumen' },
  { id: 'hase', emoji: '🐰', label: 'Hase', kat: 'tiere' },
];
const KISTEN = [
  { id: 'blumen', label: 'Blumen', emoji: '🌸' },
  { id: 'tiere', label: 'Tiere', emoji: '🐾' },
];

export function Ziehen(_: BuehnenProps) {
  const [platziert, setPlatziert] = useState<string[]>([]);
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [ueber, setUeber] = useState<string | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const platziertRef = useRef<string[]>([]);
  const kisten = useRef<Record<string, HTMLDivElement | null>>({});

  function kisteBei(x: number, y: number): string | null {
    const rand = 36;
    for (const k of KISTEN) {
      const el = kisten.current[k.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (x >= r.left - rand && x <= r.right + rand && y >= r.top - rand && y <= r.bottom + rand) return k.id;
    }
    return null;
  }

  function down(e: RPointerEvent<HTMLDivElement>, id: string) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setDrag({ id, dx: 0, dy: 0 });
    emit({ type: 'geklickt', name: 'foto' });
  }
  function move(e: RPointerEvent<HTMLDivElement>, id: string) {
    if (!drag || drag.id !== id) return;
    setDrag({ id, dx: e.clientX - start.current.x, dy: e.clientY - start.current.y });
    setUeber(kisteBei(e.clientX, e.clientY));
  }
  function up(e: RPointerEvent<HTMLDivElement>, id: string) {
    if (!drag || drag.id !== id) return;
    const foto = FOTOS.find((f) => f.id === id)!;
    const k = kisteBei(e.clientX, e.clientY);
    setDrag(null);
    setUeber(null);
    if (k === foto.kat) {
      platziertRef.current = [...platziertRef.current, id];
      setPlatziert(platziertRef.current);
      emit({ type: 'abgelegt', name: foto.label, ziel: KISTEN.find((x) => x.id === k)!.label });
      emit({ type: 'spiel_fortschritt', wert: platziertRef.current.length });
    }
  }

  return (
    <Buehne klasse="bn-ziehen">
      <div className="bn-tisch">
        {FOTOS.map((f) => {
          const weg = platziert.includes(f.id);
          const zieht = drag?.id === f.id;
          return (
            <div key={f.id} className="bn-foto-platz">
              {!weg && (
                <div
                  className={`bn-foto ${zieht ? 'bn-foto-zieht' : ''}`}
                  data-tutor="foto"
                  style={zieht ? { transform: `translate(${drag.dx}px, ${drag.dy}px) rotate(3deg)` } : undefined}
                  onPointerDown={(e) => down(e, f.id)}
                  onPointerMove={(e) => move(e, f.id)}
                  onPointerUp={(e) => up(e, f.id)}
                  onPointerCancel={() => { setDrag(null); setUeber(null); }}
                >
                  <span className="bn-foto-bild">{f.emoji}</span>
                  <span className="bn-foto-name">{f.label}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="bn-kisten">
        {KISTEN.map((k) => (
          <div
            key={k.id}
            ref={(el) => { kisten.current[k.id] = el; }}
            className={`bn-sortkiste ${ueber === k.id ? 'bn-sortkiste-an' : ''}`}
            data-tutor={`kiste:${k.id}`}
          >
            <div className="bn-sortkiste-inhalt">
              {FOTOS.filter((f) => platziert.includes(f.id) && f.kat === k.id).map((f) => (
                <span key={f.id} className="bn-mini">{f.emoji}</span>
              ))}
            </div>
            <div className="bn-sortkiste-front">{k.emoji} {k.label}</div>
          </div>
        ))}
      </div>
    </Buehne>
  );
}

// ======================================================================
// Q1 · Mausrad: lange Bildergeschichte vom Sommerfest.
// gescrollt (gedrosselt); spiel_fortschritt = Anzahl erreichter Bilder (von 8; Bild 8 = Fund).
// ======================================================================

const STORY = [
  { e: '🖱️', text: 'Das Sommerfest. Dreh am Mausrad nach unten.', farbe: '#fff1c9' },
  { e: '🌅', text: 'Früh am Morgen ist alles noch still.', farbe: '#ffe0cc' },
  { e: '⛺', text: 'Zelte und Tische werden aufgebaut.', farbe: '#d7efd0' },
  { e: '🎏', text: 'Girlanden und Lichter hängen jetzt überall.', farbe: '#d6e8fa' },
  { e: '🚶‍♀️🚶‍♂️', text: 'Die ersten Gäste kommen.', farbe: '#f3dcf5' },
  { e: '🍰🍉', text: 'Es gibt Kuchen, Obst und kalte Getränke.', farbe: '#ffe3e8' },
  { e: '🎶🪕', text: 'Die Band spielt. Alle singen mit.', farbe: '#e0f0d4' },
  { e: '🏆🖼️', text: 'Ganz unten gefunden: das goldene Foto vom Sommerfest!', farbe: '#ffe9a0' },
];

export function Mausrad(_props: BuehnenProps) {
  const rolle = useRef<HTMLDivElement>(null);
  const erreicht = useRef(1);
  const letzt = useRef(0);

  function scroll() {
    const el = rolle.current;
    if (!el) return;
    const now = performance.now();
    if (now - letzt.current > 150) {
      letzt.current = now;
      emit({ type: 'gescrollt' });
    }
    const kinder = Array.from(el.children) as HTMLElement[];
    const unten = el.scrollTop + el.clientHeight;
    let n = 0;
    kinder.forEach((c, i) => {
      const letztes = i === kinder.length - 1;
      // Das gefundene Bild zählt erst, wenn es fast ganz zu sehen ist (sonst „Geschafft!“ bei halb verdecktem Bild).
      const sichtbar = Math.min(unten, c.offsetTop + c.offsetHeight) - Math.max(el.scrollTop, c.offsetTop);
      if (letztes ? sichtbar >= c.offsetHeight * 0.85 : c.offsetTop < el.scrollTop + el.clientHeight * 0.75) n++;
    });
    if (n > erreicht.current) {
      erreicht.current = n;
      emit({ type: 'spiel_fortschritt', wert: n });
      // Gefunden: ganz ins Bild rollen, damit nichts abgeschnitten bleibt.
      if (n === kinder.length) el.scrollTo({ top: el.scrollHeight - el.clientHeight, behavior: 'smooth' });
    }
  }

  return (
    <Buehne klasse="bn-rad">
      <div className="bn-rolle" ref={rolle} onScroll={scroll} data-tutor="geschichte">
        {STORY.map((s, i) => (
          <section key={i} className={`bn-szene ${i === STORY.length - 1 ? 'bn-fund' : ''}`} style={{ background: s.farbe }} data-tutor={i === STORY.length - 1 ? 'fund' : undefined}>
            <div className="bn-szene-bild">{s.e}</div>
            <p>{i === 0 ? 'Das Sommerfest. Dreh am Mausrad nach unten.' : s.text}</p>
            {i === 0 && <div className="bn-pfeil">⬇</div>}
          </section>
        ))}
      </div>
    </Buehne>
  );
}
