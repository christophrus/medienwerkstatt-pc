import { useRef, useState } from 'react';
import { emit } from '../core/store';
import { Bildtastatur, Buehne, tastenId, useTastatur, useTastenLicht } from './common';
import type { BuehnenProps } from './index';

function istZeichen(e: KeyboardEvent) {
  return e.key.length === 1;
}

const UMLAUT = /[äöüß]/;
const SONDER: Record<string, string> = { ł: 'l', ø: 'o', đ: 'd', ı: 'i', '’': "'", '–': '-' };

/** Buchstabe ohne Akzent (é → e): So lässt sich jeder Name auf einer deutschen Tastatur tippen. */
function grundzeichen(c: string): string {
  const k = c.toLowerCase();
  if (UMLAUT.test(k)) return k;
  return SONDER[k] ?? k.normalize('NFD').charAt(0);
}

/** Tasten, die auf der kleinen Bildtastatur nicht zu sehen sind */
function wegweiser(c: string): string {
  if (/\d/.test(c)) return 'Die Zahlen stehen auf deiner Tastatur ganz oben, über den Buchstaben.';
  if (c === '-') return 'Den kleinen Strich findest du unten rechts, neben dem Punkt.';
  if (c === '.') return 'Den Punkt findest du unten rechts, zwischen Komma und Strich.';
  return '';
}

// ======================================================================
// Q2 · Tasten: Gedrückte Taste erscheint riesig. Erst 5 verschiedene Tasten frei
// ausprobieren, danach gezielt A, Leertaste, Enter.
// spiel_fortschritt: 1..5 = verschiedene Tasten, 6 = A, 7 = Leertaste, 8 = Enter.
// ======================================================================

const ZIELE: { id: string; label: string }[] = [
  { id: 'a', label: 'A' },
  { id: 'leer', label: 'Leertaste' },
  { id: 'enter', label: 'Enter' },
];

function anzeige(key: string): { gross: string; klein: string } {
  if (key === ' ') return { gross: '␣', klein: 'Leertaste' };
  if (key === 'Enter') return { gross: '↵', klein: 'Enter' };
  if (key === 'Backspace') return { gross: '⌫', klein: 'Rücktaste' };
  if (key === 'Shift') return { gross: '⇧', klein: 'Umschalt' };
  if (key === 'Tab') return { gross: '⇥', klein: 'Tabulator' };
  if (key.startsWith('Arrow')) return { gross: { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[key] ?? '•', klein: 'Pfeiltaste' };
  if (key.length === 1) return { gross: key.toUpperCase(), klein: /\d/.test(key) ? `Zahl ${key}` : `Taste ${key.toUpperCase()}` };
  return { gross: '•', klein: key };
}

export function Tasten(_props: BuehnenProps) {
  const [zeige, setZeige] = useState<{ gross: string; klein: string; n: number } | null>(null);
  const [, setV] = useState(0);
  const frei = useRef(new Set<string>());
  const treffer = useRef(0);
  const l = useTastenLicht();

  useTastatur((e) => {
    l.down(e);
    setZeige((z) => ({ ...anzeige(e.key), n: (z?.n ?? 0) + 1 }));
    const id = tastenId(e.key);
    if (frei.current.size < 5) {
      if (!frei.current.has(id)) {
        frei.current.add(id);
        setV((v) => v + 1);
        emit({ type: 'spiel_fortschritt', wert: frei.current.size });
      }
    } else if (treffer.current < ZIELE.length && id === ZIELE[treffer.current].id) {
      treffer.current++;
      setV((v) => v + 1);
      emit({ type: 'spiel_fortschritt', wert: 5 + treffer.current });
    }
  }, l.up);

  const ziel = frei.current.size >= 5 && treffer.current < ZIELE.length ? ZIELE[treffer.current] : null;
  const fertig = treffer.current >= ZIELE.length;

  return (
    <Buehne klasse="bn-tz">
      <div className="bn-tz-oben">
        {ziel && (
          <div className="bn-suche">
            {'Drück diese Taste:'} <b>{ziel.label}</b>
          </div>
        )}
        {fertig && <div className="bn-suche">✨ {'Alle gefunden!'}</div>}
        <div key={zeige?.n ?? 0} className={`bn-riesig ${zeige ? 'bn-riesig-neu' : 'bn-riesig-leer'}`}>
          <span className="bn-riesig-zeichen">{zeige ? zeige.gross : '⌨️'}</span>
          <span className="bn-riesig-klein">{zeige ? zeige.klein : 'Drück eine Taste'}</span>
        </div>
      </div>
      <Bildtastatur markiert={ziel ? [ziel.id] : []} licht={l.licht} shift={l.shift} />
    </Buehne>
  );
}

// ======================================================================
// Q2 · Name: den eigenen Namen Buchstabe für Buchstabe tippen.
// text {text}; spiel_fortschritt = Prozent (1..100); 100 = Name fertig.
// Klein statt groß wird akzeptiert (mit freundlichem Hinweis).
// ======================================================================

function namenAufbereiten(name: string): string {
  // Nur Zeichen, die man einzeln tippen kann (kein Emoji, keine fremde Schrift)
  let n = [...name.normalize('NFC')].filter((c) => /[a-zäöüß0-9 .-]/.test(grundzeichen(c))).join('').trim().replace(/\s+/g, ' ');
  if (!n) n = 'Klaus';
  if (n.length > 14) n = n.split(' ')[0].slice(0, 14);
  return n;
}

export function Name({ name }: BuehnenProps) {
  const ziel = useRef(namenAufbereiten(name)).current;
  const [getippt, setGetippt] = useState('');
  const [hinweisKlein, setHinweisKlein] = useState(false);
  const [wackel, setWackel] = useState(0);
  const ref = useRef('');
  const l = useTastenLicht();

  useTastatur((e) => {
    l.down(e);
    if (!istZeichen(e) || ref.current.length >= ziel.length) return;
    const soll = ziel[ref.current.length];
    if (grundzeichen(e.key) !== grundzeichen(soll)) {
      setWackel((w) => w + 1);
      return;
    }
    const klein = e.key === e.key.toLowerCase() && soll !== soll.toLowerCase();
    if (klein) setHinweisKlein(true);
    ref.current += klein ? soll.toLowerCase() : e.key.toLowerCase() === soll.toLowerCase() ? e.key : soll;
    setGetippt(ref.current);
    emit({ type: 'text', text: ref.current });
    emit({ type: 'spiel_fortschritt', wert: Math.ceil((ref.current.length / ziel.length) * 100) });
  }, l.up);

  const fertig = getippt.length >= ziel.length;
  const naechster = fertig ? null : ziel[getippt.length];

  return (
    <Buehne klasse="bn-tz">
      <div className="bn-tz-oben">
        <div className={`bn-kacheln ${fertig ? 'bn-kacheln-fertig' : ''}`}>
          {[...ziel].map((c, i) => {
            const da = i < getippt.length;
            const dran = i === getippt.length;
            return (
              <div
                key={i}
                className={`bn-kachel ${c === ' ' ? 'bn-kachel-leer' : ''} ${da ? 'bn-kachel-da' : ''} ${dran ? 'bn-kachel-dran' : ''}`}
              >
                {da ? getippt[i] : dran ? <span key={wackel} className={`bn-geist ${wackel ? 'bn-wackelt' : ''}`}>{c === ' ' ? '␣' : c}</span> : ''}
              </div>
            );
          })}
        </div>
        {!fertig && (
          <div className="bn-suche">
            {'Such diesen Buchstaben:'} <b>{naechster === ' ' ? 'Leertaste' : naechster}</b>
          </div>
        )}
        {naechster && wegweiser(grundzeichen(naechster)) && <div className="bn-leise">{wegweiser(grundzeichen(naechster))}</div>}
        {fertig && <div className="bn-suche">✨ {'Das ist dein Name!'}</div>}
        {hinweisKlein && (
          <div className="bn-leise">
            {'Am Anfang schreibt man den Namen groß. Wie das geht, lernen wir bald. Klein ist jetzt völlig in Ordnung.'}
          </div>
        )}
      </div>
      <Bildtastatur markiert={naechster ? [tastenId(grundzeichen(naechster))] : []} licht={l.licht} shift={l.shift} />
    </Buehne>
  );
}

// ======================================================================
// Q2 · Radiergummi: Rücktaste entfernt Buchstaben, Leertaste macht Abstand.
// Start „Sommerfestxyz“ → Rücktaste ×3 → „Sommerfest“ → Leertaste + „Foto“.
// spiel_fortschritt: 1..3 = falsche Buchstaben weg, 4 = Leertaste, 5..8 = F-o-t-o.
// ======================================================================

const G1 = 'Sommerfest';
const G2 = 'Sommerfest Foto';
const JUNK = 'xyz';

function gemeinsam(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i].toLowerCase() === b[i].toLowerCase()) i++;
  return i;
}

function wertVon(text: string): number {
  const g = gemeinsam(text, G2);
  if (g === text.length) return 3 + Math.max(0, text.length - G1.length);
  if (g >= G1.length) return Math.max(0, 3 - (text.length - G1.length));
  return 0;
}

export function Radiergummi(_props: BuehnenProps) {
  const [text, setText] = useState(G1 + JUNK);
  const [wackel, setWackel] = useState(0);
  const [hinweis, setHinweis] = useState(false);
  const ref = useRef(G1 + JUNK);
  const best = useRef(0);
  const l = useTastenLicht();

  function setze(neu: string) {
    ref.current = neu;
    setText(neu);
    const w = wertVon(neu);
    if (w > best.current) {
      best.current = w;
      emit({ type: 'spiel_fortschritt', wert: w });
    }
    emit({ type: 'text', text: neu });
  }

  useTastatur((e) => {
    l.down(e);
    const cur = ref.current;
    if (e.key === 'Backspace') {
      // Nur die orangen Buchstaben gehen weg. Sonst löscht eine gehaltene Taste das ganze Wort.
      if (cur.length > gemeinsam(cur, G2)) setze(cur.slice(0, -1));
      setHinweis(false);
      return;
    }
    if (!istZeichen(e)) return;
    const g = gemeinsam(cur, G2);
    if (g === cur.length && cur.length < G2.length && G2[cur.length].toLowerCase() === e.key.toLowerCase()) {
      setze(cur + e.key);
      setHinweis(false);
    } else {
      setWackel((w) => w + 1);
      if (g < cur.length) setHinweis(true);
    }
  }, l.up);

  const g = gemeinsam(text, G2);
  const falsch = text.length > g;
  const fertig = !falsch && text.length >= G2.length;
  const naechster = !falsch && text.length < G2.length ? G2[text.length] : null;

  return (
    <Buehne klasse="bn-tz">
      <div className="bn-tz-oben">
        <div className={`bn-kacheln bn-kacheln-klein ${fertig ? 'bn-kacheln-fertig' : ''}`}>
          {[...text].map((c, i) => (
            <div key={i} className={`bn-kachel ${c === ' ' ? 'bn-kachel-leer bn-kachel-da' : 'bn-kachel-da'} ${i >= g ? 'bn-kachel-zuviel' : ''}`} data-tutor={i >= g && i === text.length - 1 ? 'zuviel' : undefined}>
              {c === ' ' ? '' : c}
            </div>
          ))}
          {naechster !== null && (
            <div className="bn-kachel bn-kachel-dran">
              <span key={wackel} className={`bn-geist ${wackel ? 'bn-wackelt' : ''}`}>{naechster === ' ' ? '␣' : naechster}</span>
            </div>
          )}
        </div>
        <div className="bn-suche">
          {falsch && <>{'Die orangen Buchstaben passen nicht. Drück die Rücktaste:'} <b>⌫</b></>}
          {!falsch && naechster === ' ' && <>{'Zwischen zwei Wörtern: die Leertaste'} <b>␣</b></>}
          {!falsch && naechster !== null && naechster !== ' ' && <>{'Tipp weiter:'} <b>{naechster}</b></>}
          {fertig && <>✨ {'Sehr schön, zwei Wörter!'}</>}
        </div>
        {hinweis && (
          <div className="bn-leise">
            {'Erst die orangen Buchstaben mit der Rücktaste wegmachen.'}
          </div>
        )}
      </div>
      <Bildtastatur
        markiert={falsch ? ['backspace'] : naechster ? [tastenId(naechster)] : []}
        licht={l.licht}
        shift={l.shift}
      />
    </Buehne>
  );
}

// ======================================================================
// Q2 · Großschreiben: Umschalt + Buchstabe, dann Namensschild tippen, Enter.
// spiel_fortschritt: 1, 2 = zwei große Buchstaben geübt; 3 = Schild beginnt mit
// großem Buchstaben; 4 = Enter gedrückt, Schild hängt. text {text} = Schildtext.
// ======================================================================

const istGross = (c: string) => c.length === 1 && c !== c.toLowerCase() && c === c.toUpperCase();

export function Grossschreiben({ name }: BuehnenProps) {
  const [gross, setGross] = useState<string[]>([]);
  const [schild, setSchild] = useState('');
  const [haengt, setHaengt] = useState(false);
  const [hinweis, setHinweis] = useState<'umschalt' | 'anfang' | 'fest' | null>(null);
  const grossRef = useRef<string[]>([]);
  const schildRef = useRef('');
  const wert3 = useRef(false);
  const hangRef = useRef(false);
  const l = useTastenLicht();
  const beispiel = name.trim().split(' ')[0] || 'Ausstellung';

  useTastatur((e) => {
    l.down(e);
    if (hangRef.current) return;
    // Mit der Feststelltaste ist alles umgedreht: Erst ausschalten, vorher zählt kein Buchstabe.
    if (istZeichen(e) && e.key !== ' ' && e.getModifierState('CapsLock')) { setHinweis('fest'); return; }
    setHinweis((h) => (h === 'fest' ? null : h));
    if (grossRef.current.length < 2) {
      if (!istZeichen(e)) return;
      if (istGross(e.key)) {
        grossRef.current = [...grossRef.current, e.key];
        setGross(grossRef.current);
        setHinweis(null);
        emit({ type: 'spiel_fortschritt', wert: grossRef.current.length });
      } else if (e.key.toLowerCase() !== e.key.toUpperCase()) {
        setHinweis('umschalt');
      }
      return;
    }
    if (e.key === 'Backspace') {
      schildRef.current = schildRef.current.slice(0, -1);
      setSchild(schildRef.current);
      emit({ type: 'text', text: schildRef.current });
      return;
    }
    if (e.key === 'Enter') {
      const s = schildRef.current;
      if (!s) return;
      if (istGross(s[0])) {
        hangRef.current = true;
        setHaengt(true);
        setHinweis(null);
        emit({ type: 'spiel_fortschritt', wert: 4 });
      } else {
        setHinweis('anfang');
      }
      return;
    }
    if (istZeichen(e) && schildRef.current.length < 18) {
      schildRef.current += e.key;
      setSchild(schildRef.current);
      emit({ type: 'text', text: schildRef.current });
      if (schildRef.current.length === 1) setHinweis(null);
      if (!wert3.current && istGross(schildRef.current[0])) {
        wert3.current = true;
        emit({ type: 'spiel_fortschritt', wert: 3 });
      }
    }
  }, l.up);

  const ueben = gross.length < 2;
  const letzter = gross[gross.length - 1];
  let markiert: string[] = [];
  if (ueben) markiert = ['shift', gross.length === 0 ? 'a' : 's'];
  else if (!haengt) markiert = !schild ? ['shift'] : istGross(schild[0]) && schild.length > 2 ? ['enter'] : [];

  return (
    <Buehne klasse="bn-tz bn-tz-wand">
      <div className="bn-tz-oben">
        {ueben ? (
          <>
            <div className="bn-suche">
              {'Halte die Umschalt-Taste fest und drück dazu einen Buchstaben.'}
            </div>
            <div key={gross.length} className={`bn-riesig ${letzter ? 'bn-riesig-neu' : 'bn-riesig-leer'}`}>
              <span className="bn-riesig-zeichen">{letzter ?? '⇧ + a'}</span>
              <span className="bn-riesig-klein">{letzter ? 'Großer Buchstabe' : 'Zum Beispiel Umschalt und A'}</span>
            </div>
          </>
        ) : (
          <>
            <div className="bn-suche">
              {haengt
                ? <>✨ {'Das Schild hängt!'}</>
                : `Tipp den Text fürs Schild, zum Beispiel „Ausstellung“ oder „${beispiel}“. Mit Enter hängst du es auf.`}
            </div>
            <div className={`bn-schild-bereich ${haengt ? 'bn-schild-haengt' : ''}`}>
              <div className="bn-seile"><i /><i /></div>
              <div className="bn-schild" data-tutor="schild">
                <span>{schild}</span>
                {!haengt && <span className="bn-strich" />}
              </div>
            </div>
            {hinweis === 'anfang' && (
              <div className="bn-leise">
                {'Der erste Buchstabe soll groß sein: Halte dafür die Umschalt-Taste fest.'}
              </div>
            )}
          </>
        )}
        {hinweis === 'fest' && (
          <div className="bn-leise">
            {'Die Feststelltaste ist an. Sie liegt ganz links auf der Tastatur, über der Umschalt-Taste. Drück sie einmal, dann ist sie wieder aus.'}
          </div>
        )}
        {ueben && hinweis === 'umschalt' && (
          <div className="bn-leise">
            {'Das war ein kleiner Buchstabe. Halte zuerst Umschalt fest, dann den Buchstaben drücken.'}
          </div>
        )}
      </div>
      <Bildtastatur markiert={markiert} licht={l.licht} shift={l.shift} />
    </Buehne>
  );
}
