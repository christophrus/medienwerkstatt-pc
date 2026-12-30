import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Quest } from '../core/types';
import { feierText, fuelle } from '../core/quests';
import { Profil } from '../profile/profileStore';
import { setzeProfilName } from './aufnahmen';
import { VollbildKnopf, useVollbildFrage } from '../profile/Vollbild';
import { Fernseher, FIGUR_NAME } from './Figur';
import { Hinweis } from './Hinweis';
import { knopfNochNeu } from './weg';
import { Figur, beiSprechwechsel, sprich, sprichUndWarte, sprichtGerade, stoppeVorlesen } from './speech';
import { Wand } from './Wand';

interface Props {
  quest: Quest;
  art: 'anfang' | 'ende';
  profil: Profil;
  /** Für Menschen, die nicht klicken können: Auch „Los geht’s“ entfällt, Vorlesen immer an. */
  auto?: boolean;
  onFertig: () => void;
  onPause: () => void;
}

/**
 * Quest-Anfang (Ilona und Klaus nebeneinander im Fernseher, Texte laufen von allein weiter, am Ende „Los geht’s“)
 * oder Quest-Ende (Texte, danach Feier mit Wanderung des Belohnungsstücks an die Wand).
 */
export default function QuestSzene({ quest, art, profil, auto = false, onFertig, onPause }: Props) {
  const texte = art === 'anfang' ? quest.anfang : quest.ende;
  const hatFeier = art === 'ende';
  const [i, setI] = useState(0);
  const feier = hatFeier && i >= texte.length;
  const letzter = i >= texte.length - 1 && !hatFeier;
  const vorlesen = profil.sprache || auto;
  const vonAllein = auto || !letzter;
  const angehalten = useVollbildFrage();
  setzeProfilName(profil.name);
  const fertigRef = useRef(onFertig);
  fertigRef.current = onFertig;

  const eintrag = texte[Math.min(i, texte.length - 1)];
  const sprecher: Figur = eintrag?.sprecher ?? 'ilona';
  const text = feier
    ? feierText(quest)
    : eintrag ? fuelle(eintrag.text, profil.name) : '';

  const weiter = () => {
    if (i < texte.length - 1 || (hatFeier && i === texte.length - 1)) setI(i + 1);
    else fertigRef.current();
  };
  const weiterRef = useRef(weiter);
  weiterRef.current = weiter;

  // Vorlesen und von allein weiter
  useEffect(() => {
    if (!text) return undefined;
    if (angehalten) { stoppeVorlesen(); return undefined; }
    if (vonAllein) {
      // Feier: etwas länger stehen lassen, damit man die Wanderung sieht
      return sprichUndWarte(text, sprecher, vorlesen, () => {
        if (feier) fertigRef.current(); else weiterRef.current();
      }, feier ? 3500 : 1500);
    }
    if (vorlesen) sprich(text, sprecher); else stoppeVorlesen();
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, vonAllein, vorlesen, angehalten]);
  useEffect(() => () => stoppeVorlesen(), []);

  const spricht = useSyncExternalStore(beiSprechwechsel, sprichtGerade);
  const knopfNeu = !vonAllein && knopfNochNeu(profil.erledigt);

  const ilonaSpricht = sprecher === 'ilona';

  return (
    <div className="pw-szene" role="region" aria-label={art === 'anfang' ? 'Anfang der Station' : 'Ende der Station'}>
      <VollbildKnopf className="pw-btn pw-sec pw-small pw-ecke" />
      <div className="pw-szene-kopf">
        {`Station ${quest.nummer}`}: {quest.titel}
      </div>
      {!feier && (
        <div className="pw-szene-tvs">
          <div className={`pw-szene-fig${ilonaSpricht ? ' pw-spricht' : ''}`}><Fernseher figur="ilona" breite={230} name /></div>
          <div className={`pw-szene-fig${!ilonaSpricht ? ' pw-spricht' : ''}`}><Fernseher figur="klaus" breite={230} name /></div>
        </div>
      )}
      {!feier && (
        <div className="pw-bubble pw-szene-text" aria-live="polite">
          <span className="pw-szene-wer">{FIGUR_NAME[sprecher]}</span>
          {text}
        </div>
      )}
      {feier && <Feier quest={quest} profil={profil} text={text} />}

      <div className="pw-szene-knoepfe">
        {vonAllein ? (
          <div className="pw-gleich">Gleich geht es weiter …</div>
        ) : (
          <button data-tutor="knopf:los" className={`pw-btn pw-weiter ${knopfNeu ? 'pw-knopf-neu' : 'pw-ruft'}`} onClick={weiter}>Los geht’s <span aria-hidden="true">▶</span></button>
        )}
        <button className="pw-btn pw-sec" onClick={onPause}>Pause</button>
      </div>
      {knopfNeu && !spricht && !angehalten && <Hinweis ziele={['knopf:los']} hand amRand />}
    </div>
  );
}

/** Das Belohnungsstück erscheint groß und wandert dann sanft an seinen Platz an der Ausstellungswand. */
function Feier({ quest, profil, text }: { quest: Quest; profil: Profil; text: string }) {
  const [stand, setStand] = useState<'gross' | 'fliegt' | 'da'>('gross');
  const bereich = useRef<HTMLDivElement>(null);
  const stueck = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number; s: number } | null>(null);
  const reduziert = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  useLayoutEffect(() => {
    if (stand !== 'fliegt') return;
    const a = bereich.current, p = stueck.current, s = slot.current;
    if (!a || !p || !s) { setStand('da'); return; }
    const ra = a.getBoundingClientRect(), rp = p.getBoundingClientRect(), rs = s.querySelector('.pw-rahmen')!.getBoundingClientRect();
    setPos({
      x: rs.left + rs.width / 2 - (rp.left + rp.width / 2),
      y: rs.top + rs.height / 2 - (rp.top + rp.height / 2),
      s: rs.width / rp.width,
    });
    void ra;
  }, [stand]);

  useEffect(() => {
    if (reduziert) { setStand('da'); return; }
    const t1 = window.setTimeout(() => setStand('fliegt'), 2200);
    return () => clearTimeout(t1);
  }, [reduziert]);

  useEffect(() => {
    if (stand !== 'fliegt') return;
    const t = window.setTimeout(() => setStand('da'), 2300);
    return () => clearTimeout(t);
  }, [stand]);

  return (
    <div className="pw-feier" ref={bereich}>
      <div className="pw-bubble pw-szene-text" aria-live="polite">{text}</div>
      <div className="pw-feier-buehne">
        <div
          ref={stueck}
          className={`pw-stueck${stand === 'da' ? ' pw-weg' : ''}`}
          style={stand === 'fliegt' && pos ? { transform: `translate(${pos.x}px, ${pos.y}px) scale(${pos.s})` } : undefined}
        >
          <span className="pw-bsym">{quest.belohnung.symbol}</span>
        </div>
        <div className="pw-feier-wand">
          <Wand profil={profil} leerFuer={stand === 'da' ? undefined : quest.id} slotRef={(id) => (el) => { if (id === quest.id) slot.current = el; }} />
        </div>
      </div>
      <div className="pw-feier-titel">{stand === 'da' ? 'Es hängt jetzt an deiner Ausstellungswand.' : quest.belohnung.titel}</div>
    </div>
  );
}
