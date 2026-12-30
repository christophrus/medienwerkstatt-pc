import { ReactNode, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import './tutor.css';
import Desktop from '../desktop/Desktop';
import { BUEHNEN } from '../buehnen';
import { findByPath, getState, loadLesson, onEvent, setSettings, subscribe, useStore } from '../core/store';
import { erfuellt } from '../core/conditions';
import { fuelle, questFuer } from '../core/quests';
import { ECHTE_TASTATUR, GUT_GEMACHT, KNOPF_ERKLAERUNG } from '../core/sprechtexte';
import { setzeProfilName } from './aufnahmen';
import { lektion as findeLektion } from '../core/lessons';
import { Lektion, Schritt, Sprecher, TutorEvent } from '../core/types';
import { Profil, markiereErledigt, merkeLetzte } from '../profile/profileStore';
import { VollbildKnopf, useVollbildFrage } from '../profile/Vollbild';
import { Fernseher, FIGUR_NAME } from './Figur';
import { Warten } from './Warten';
import { zeigerNachholen } from './zeiger';
import { BILDTASTATUR } from '../buehnen/common';
import { Abweg, brauchtEditor, editorAbweg, umbenennAbweg } from './abweg';
import { fehltAbweg, minimiertAbweg } from './fehlt';
import { Hinweis, useKnopfHilfe } from './Hinweis';
import QuestSzene from './QuestSzene';
import { Figur, beiSprechwechsel, sprich, sprichUndWarte, sprichtGerade, stoppeVorlesen } from './speech';
import { folgeVorhanden, knopfNochNeu, questFertig, vorherInQuest } from './weg';

type Phase = 'intro' | 'schritt' | 'erfolg';

/** Soll für diesen Schritt aufgepasst werden, dass man im Ordner bleibt? Nicht, wenn der Ortswechsel das Ziel ist. */
function pruefeOrt(sch: Schritt): boolean {
  if (sch.ortEgal) return false;
  const istOrt = (b: Schritt['bis']): boolean =>
    'ort' in b || ('alle' in b && b.alle.some(istOrt));
  return !istOrt(sch.bis);
}

/** Ordner (Pfad), in dem dieser Schritt im Explorer spielt; null = egal oder Explorer noch nicht gebraucht */
function heimOrt(l: Lektion, nr: number): string | null {
  const sch = l.schritte[nr];
  if (!sch || !pruefeOrt(sch)) return null;
  const davor = l.schritte.slice(0, nr).map((x) => x.bis);
  if (!l.start.explorerOffen && !davor.some((b) => 'ereignis' in b && b.ereignis === 'explorer_geoeffnet')) return null;
  return davor.reduce((ort, b) => ('ort' in b && !('ereignis' in b) ? b.ort : ort), l.start.ort);
}
interface S {
  phase: Phase;
  intro: number;
  schritt: number;
  einwurfGesehen: boolean;
  /** Index in der Folge nach dem Erfolg (Erfolgstexte, ggf. Quest-Ende, Überleitung) */
  erfolg: number;
  /** Beim Erfolg: schließt diese Lektion die Quest ab? */
  questEnde: boolean;
  hilfe: 0 | 1 | 2 | 3;
  gut: boolean;
  idle: boolean;
}

const IDLE_MS = 60_000;
const IDLE_OHNE_KLICK_MS = 45_000;
const GUT_MS = 1000;
const WEITER_MS = 3000;
/** Übungen, in denen mit der Tastatur gearbeitet wird (sonst: Maus) */
const TASTATUR_SPIELE = ['tasten', 'name', 'radiergummi', 'grossschreiben'];

const start = (l: Lektion): S => ({
  phase: l.intro.length > 0 ? 'intro' : 'schritt',
  intro: 0, schritt: 0, einwurfGesehen: false, erfolg: 0, questEnde: false, hilfe: 0, gut: false, idle: false,
});

/** Klicks neben die Übung lassen den Cursor, wo er ist: Sonst ginge z. B. das Namensfeld beim Umbenennen zu. */
const fokusLassen = (e: { preventDefault: () => void }) => e.preventDefault();

interface Props {
  profil: Profil;
  lektion: Lektion;
  onUebersicht: () => void;
  /** Direkt weiter zu einer anderen Aufgabe (ohne Umweg über die Übersicht) */
  onLektion: (id: string) => void;
}

interface Posten { art: 'erfolg' | 'szene' | 'ueber' | 'ruhe'; sprecher?: Sprecher; text?: string }

/**
 * Die Überleitung einer Aufgabe („Schau mal, da hängen Bilder …“) wird erst am Anfang der nächsten Aufgabe
 * derselben Quest gesprochen – dann sieht man schon, wovon die Rede ist.
 */
function mitUeberleitung(l: Lektion): Lektion {
  const vorId = vorherInQuest(l.id);
  const vor = vorId ? findeLektion(vorId) : undefined;
  return vor?.ueberleitung ? { ...l, intro: [vor.ueberleitung, ...l.intro] } : l;
}

export default function LessonView({ profil, lektion: roh, onUebersicht, onLektion }: Props) {
  const lektion = useMemo(() => mitUeberleitung(roh), [roh]);
  const [s, setS] = useState<S>(() => start(lektion));
  const [bau, setBau] = useState(0);
  /** Zählt „Noch mal vorlesen“, während es von allein weiterginge: Dann beginnt auch das Warten neu. */
  const [nochmal, setNochmal] = useState(0);
  const angehalten = useVollbildFrage();
  const sRef = useRef(s);
  const stummRef = useRef(false);
  const gutTimer = useRef<number>(0);
  const idleTimer = useRef<number>(0);
  const checkRef = useRef<(ev?: TutorEvent) => void>(() => {});
  /** Speicher-Ereignisse aus der kurzen „Gut gemacht!“-Pause; sie zählen schon für den nächsten Schritt. */
  const nachholRef = useRef<TutorEvent[]>([]);
  /** Höchster Zählerstand der Übung. Wer schneller ist als die Anleitung, muss nichts doppelt machen. */
  const standRef = useRef(0);
  /** Jemand hat die gezeichnete Tastatur angeklickt. Gilt, bis eine echte Taste gedrückt wird. */
  const [bildGeklickt, setBildGeklickt] = useState(false);
  const bildRef = useRef(false);
  const setzeBildGeklickt = (an: boolean) => { bildRef.current = an; setBildGeklickt(an); };
  const autoRef = useRef<(() => void) | null>(null);
  const profilRef = useRef(profil);
  profilRef.current = profil;
  setzeProfilName(profil.name);
  const quest = questFuer(lektion.id);
  const warFertig = useRef(quest ? questFertig(quest, profil.erledigt) : true);
  const ohneKlick = !!lektion.ohneKlick;
  const vorlesen = profil.sprache || ohneKlick;

  const update = (patch: Partial<S>) => {
    sRef.current = { ...sRef.current, ...patch };
    setS(sRef.current);
  };

  const t = (x: string) => fuelle(x, profil.name);

  const tippSprechen = () => {
    const sch = lektion.schritte[sRef.current.schritt];
    if (sch && (profilRef.current.sprache || ohneKlick)) sprich(fuelle(sch.tipp, profilRef.current.name), 'ilona');
  };

  const resetIdle = () => {
    clearTimeout(idleTimer.current);
    if (sRef.current.idle) update({ idle: false });
    idleTimer.current = window.setTimeout(() => {
      if (sRef.current.phase !== 'schritt') return;
      if (ohneKlick) {
        // Wer noch nicht klicken kann: nach 45 s von selbst die erste Hilfe zeigen
        if (sRef.current.hilfe === 0) { update({ hilfe: 1 }); tippSprechen(); }
      } else update({ idle: true });
    }, ohneKlick ? IDLE_OHNE_KLICK_MS : IDLE_MS);
  };

  const erfolgreich = () => {
    if (sRef.current.phase === 'erfolg') return;
    clearTimeout(gutTimer.current);
    clearTimeout(idleTimer.current);
    const neuErledigt = Array.from(new Set([...profilRef.current.erledigt, lektion.id]));
    const ende = !!quest && !warFertig.current && questFertig(quest, neuErledigt);
    if (quest && questFertig(quest, neuErledigt)) warFertig.current = true;
    update({ phase: 'erfolg', erfolg: 0, gut: false, idle: false, hilfe: 0, questEnde: ende });
    markiereErledigt(profil.id, lektion.id);
  };

  const weiterSchritt = () => {
    const cur = sRef.current;
    if (cur.gut) return;
    update({ gut: true });
    gutTimer.current = window.setTimeout(() => {
      const next = cur.schritt + 1;
      if (next >= lektion.schritte.length) { erfolgreich(); return; }
      update({ schritt: next, hilfe: 0, einwurfGesehen: false, gut: false, idle: false });
      resetIdle();
      checkRef.current(); // Zustandsbedingung des neuen Schritts evtl. schon erfüllt
      const nachhol = nachholRef.current;
      nachholRef.current = [];
      nachhol.forEach((ev) => checkRef.current(ev));
      if (standRef.current) checkRef.current({ type: 'spiel_fortschritt', wert: standRef.current });
    }, GUT_MS);
  };

  const pruefe = (ev?: TutorEvent) => {
    const c = sRef.current;
    if (c.phase !== 'schritt' || stummRef.current) return;
    resetIdle();
    if (ev?.type === 'geklickt' && ev.name === BILDTASTATUR && !c.gut) {
      // Beim ersten Mal spricht der Abweg-Effekt, bei weiteren Klicks wird wiederholt
      if (bildRef.current && profilRef.current.sprache && !sprichtGerade()) sprich(ECHTE_TASTATUR, 'ilona');
      setzeBildGeklickt(true);
    } else if (ev?.type === 'taste' && bildRef.current) {
      stoppeVorlesen();
      setzeBildGeklickt(false);
    }
    if (ev?.type === 'spiel_fortschritt') standRef.current = Math.max(standRef.current, ev.wert);
    const st = getState();
    if (lektion.ziel && erfuellt(lektion.ziel, st, ev)) { erfolgreich(); return; }
    if (c.gut) {
      if (ev?.type === 'gespeichert' || ev?.type === 'rueckfrage_geoeffnet') nachholRef.current.push(ev);
      return;
    }
    const schritt = lektion.schritte[c.schritt];
    if (schritt && erfuellt(schritt.bis, st, ev)) weiterSchritt();
  };
  checkRef.current = pruefe;

  const aufbauen = () => {
    stummRef.current = true;
    nachholRef.current = [];
    standRef.current = 0;
    loadLesson(lektion);
    setSettings({ doppelklickMs: profil.doppelklickMs });
    stummRef.current = false;
  };

  useEffect(() => {
    aufbauen();
    merkeLetzte(profil.id, lektion.id);
    if (sRef.current.phase === 'schritt') resetIdle();
    const aus1 = onEvent((ev) => checkRef.current(ev));
    const aus2 = subscribe(() => checkRef.current());
    return () => {
      aus1(); aus2();
      clearTimeout(gutTimer.current); clearTimeout(idleTimer.current);
      stoppeVorlesen();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lektion.id]);

  useEffect(() => { setSettings({ doppelklickMs: profil.doppelklickMs }); }, [profil.doppelklickMs]);

  const vonVorn = () => {
    clearTimeout(gutTimer.current);
    setzeBildGeklickt(false);
    aufbauen();
    setBau((b) => b + 1);
    update(start(lektion));
    if (sRef.current.phase === 'schritt') resetIdle(); else clearTimeout(idleTimer.current);
  };

  // ---------- Folge nach dem Erfolg ----------
  const naechsteId = folgeVorhanden(lektion.id);
  const naechste = naechsteId ? findeLektion(naechsteId) : undefined;
  const gleicheQuest = !!naechsteId && !!quest && questFuer(naechsteId)?.id === quest.id;
  /** Ende der letzten Aufgabe ohne Klicken: Hier muss zum ersten Mal unten rechts geklickt werden. */
  const knopfNeu = ohneKlick && !!naechste && !naechste.ohneKlick && knopfNochNeu(profil.erledigt);
  const posten: Posten[] = [
    ...lektion.erfolg.map((e): Posten => ({ art: 'erfolg', sprecher: e.sprecher, text: e.text })),
    ...(s.questEnde ? [{ art: 'szene' } as Posten] : []),
    // Innerhalb der Quest kommt die Überleitung erst in der nächsten Aufgabe (siehe mitUeberleitung)
    ...(lektion.ueberleitung && !gleicheQuest ? [{ art: 'ueber', sprecher: lektion.ueberleitung.sprecher, text: lektion.ueberleitung.text } as Posten] : []),
    ...(knopfNeu ? [{ art: 'ueber', sprecher: 'ilona', text: KNOPF_ERKLAERUNG } as Posten] : []),
  ];
  if (posten.length === 0 || posten[posten.length - 1].art === 'szene') {
    posten.push({
      art: 'ruhe', sprecher: 'ilona',
      text: naechsteId
        ? 'Wie geht es weiter? Wir können gleich weitermachen, oder du machst erst eine Pause.'
        : 'Das war die letzte Aufgabe auf dem Weg. Du kannst alles noch mal üben oder eine Pause machen.',
    });
  }
  const aktuell = s.phase === 'erfolg' ? posten[Math.min(s.erfolg, posten.length - 1)] : undefined;
  const letzterPosten = s.phase === 'erfolg' && s.erfolg >= posten.length - 1;
  const szeneAktiv = aktuell?.art === 'szene' && !!quest;
  const kette = ohneKlick && !!naechste?.ohneKlick && !s.questEnde;

  // ---------- Was wird gerade gesagt? ----------
  const schritt = lektion.schritte[s.schritt];
  const nSchritte = lektion.schritte.length;

  let figur: Figur = 'ilona';
  let text = '';
  /** „Los geht’s“ ist der einzige Knopf in einem Gespräch, alles andere läuft von allein weiter. */
  let losKnopf = false;
  let onWeiter: (() => void) | null = null;
  let zeigtEinwurf = false;

  if (s.phase === 'intro') {
    const i = lektion.intro[s.intro];
    figur = i.sprecher;
    text = t(i.text);
    const letzte = s.intro >= lektion.intro.length - 1;
    losKnopf = letzte;
    onWeiter = () => {
      if (letzte) { update({ phase: 'schritt', hilfe: 0 }); resetIdle(); }
      else update({ intro: s.intro + 1 });
    };
  } else if (s.phase === 'schritt' && schritt) {
    if (schritt.einwurf && !s.einwurfGesehen && !s.gut) {
      zeigtEinwurf = true;
      figur = schritt.einwurf.sprecher;
      text = t(schritt.einwurf.text);
      onWeiter = () => { update({ einwurfGesehen: true }); resetIdle(); };
    } else {
      figur = schritt.sprecher;
      text = s.gut ? GUT_GEMACHT : t(schritt.text);
    }
  } else if (s.phase === 'erfolg' && aktuell) {
    if (aktuell.art === 'szene') {
      text = '';
    } else if (aktuell.text) {
      figur = aktuell.sprecher ?? 'ilona';
      text = t(aktuell.text);
    }
    if (!letzterPosten) {
      onWeiter = () => update({ erfolg: s.erfolg + 1 });
    }
  }

  // Automatisch weiter. Nur vor der Übung wartet „Los geht’s“ (außer bei ohneKlick-Lektionen).
  let autoWeiter: (() => void) | null = null;
  let autoMs = 1500;
  if (!szeneAktiv) {
    if (onWeiter && (ohneKlick || !losKnopf)) autoWeiter = onWeiter;
    else if (letzterPosten && kette && naechsteId) { autoWeiter = () => onLektion(naechsteId); autoMs = WEITER_MS; }
  }
  autoRef.current = autoWeiter;

  // Vorlesen bei jedem Wechsel des Textes (und ggf. automatisch weiter)
  const key = `${bau}|${s.phase}|${s.intro}|${s.schritt}|${s.einwurfGesehen}|${s.erfolg}|${s.gut}|${nochmal}`;
  useEffect(() => {
    if (szeneAktiv) return undefined; // Die Szene spricht selbst
    if (!text || angehalten) { stoppeVorlesen(); return undefined; }
    if (autoRef.current) return sprichUndWarte(text, figur, vorlesen, () => autoRef.current?.(), autoMs);
    if (vorlesen) sprich(text, figur); else stoppeVorlesen();
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, vorlesen, szeneAktiv, angehalten]);

  const tippText = schritt ? t(schritt.tipp) : '';

  // ---------- Abweg: aus Versehen woanders gelandet? ----------
  // In welchem Ordner ein Schritt spielt, steht in der Lektion (heimOrt). Ist man woanders (z. B. aus Versehen in einen
  // Ordner hineingeklickt) oder ist der Explorer zu, führt die Begleitung sofort zurück: Hinweistext, Rahmen und
  // zeigende Hand. Schritte, deren Ziel ein Ortswechsel ist, prüfen das nicht.
  const heimPfad = s.phase === 'schritt' ? heimOrt(lektion, s.schritt) : null;
  const explorerOrt = useStore((st) => (st.explorer.open ? st.explorer.location : null));
  const explorerKlein = useStore((st) => !!st.fenster.Explorer?.minimiert);
  const knoten = useStore((st) => st.nodes);
  const namensfeldOffen = useStore((st) => !!st.renamingId);
  const editorOffen = useStore((st) => !!st.fenster.Editor);
  // Als Text, damit React nur bei echten Änderungen neu zeichnet
  const dateiAbwegJson = useStore((st) => {
    if (s.phase !== 'schritt' || s.gut || !schritt) return '';
    const a = fehltAbweg(lektion, schritt, st) ?? editorAbweg(lektion, schritt, st) ?? umbenennAbweg(lektion, schritt, st);
    return a ? JSON.stringify(a) : '';
  });
  const explorerAbweg = (() => {
    // Im Editor-Schritt stört der Explorer nicht, solange der Editor offen ist
    if (schritt && brauchtEditor(schritt) && editorOffen) return null;
    const heim = heimPfad && !s.gut ? findByPath(heimPfad) : undefined;
    if (!heim) return null;
    if (!explorerOrt) {
      return {
        text: 'Hoppla, der Explorer ist zu. Das macht nichts! Klick unten in der Taskleiste auf die gelbe Mappe, dann geht er wieder auf.',
        ziele: ['taskleiste:Explorer', 'desktop:Explorer'],
      };
    }
    if (explorerKlein) return minimiertAbweg('Explorer');
    if (explorerOrt === heim.id) return null;
    const hier = `Hoppla, jetzt bist du im Ordner „${knoten[explorerOrt]?.name ?? ''}“ gelandet. Das macht nichts!`;
    if (heim.parentId && heim.parentId === explorerOrt) {
      return { text: `${hier} Mach einen Doppelklick auf „${heim.name}“, dann bist du wieder richtig.`, ziele: [`element:${heim.name}`] };
    }
    const fach = heimPfad!.split('/')[0];
    const danach = heim.parentId ? `. Danach geht es weiter zu „${heim.name}“.` : ', dann bist du wieder richtig.';
    return { text: `${hier} Klick links in der Seitenleiste auf „${fach}“${danach}`, ziele: [`seitenleiste:${fach}`] };
  })();
  const dateiAbweg: Abweg | null = dateiAbwegJson ? JSON.parse(dateiAbwegJson) : null;
  const bildAbweg: Abweg | null = bildGeklickt && s.phase === 'schritt' && !s.gut ? { text: ECHTE_TASTATUR, ziele: [] } : null;
  const abweg: Abweg | null = bildAbweg ?? (dateiAbweg?.vorrang ? dateiAbweg : explorerAbweg ?? dateiAbweg);
  const abwegText = abweg && !zeigtEinwurf ? abweg.text : '';
  useEffect(() => {
    if (abwegText && vorlesen) sprich(abwegText, 'ilona');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abwegText]);
  const hilfeKnopf = (() => {
    if (s.phase !== 'schritt' || zeigtEinwurf || s.gut) return null;
    const label = ['Ich brauche einen Tipp', 'Zeig mir, wo', 'Zeig es mir genau'][s.hilfe];
    if (!label) return null;
    return (
      <button className="pw-btn pw-sec" onClick={() => {
        const neu = (s.hilfe + 1) as 1 | 2 | 3;
        update({ hilfe: neu, idle: false });
        resetIdle();
        if (neu === 1) tippSprechen();
      }}>{label}</button>
    );
  })();

  // Solange Ilona oder Klaus sprechen, bleibt die Übungsfläche zu – erst zuhören, dann handeln.
  const spricht = useSyncExternalStore(beiSprechwechsel, sprichtGerade);
  const zuhoeren = spricht && s.phase === 'schritt' && !zeigtEinwurf && !s.gut && !bildAbweg; // Beim Tastatur-Hinweis darf man sofort tippen
  /** Erster Knopf überhaupt: nach der Erklärung sofort groß, mit Goldrand und zeigender Hand */
  const naechsteKnopf = s.phase === 'erfolg' && letzterPosten && !szeneAktiv && !autoWeiter && !!naechsteId;
  const zeigeKnopf = knopfNeu && naechsteKnopf && !spricht;
  /** Später hilft die Hand erst, wenn jemand den Knopf eine Weile nicht findet. */
  const knopfHilfe = useKnopfHilfe(!angehalten && !zeigeKnopf && ((losKnopf && !autoWeiter) || naechsteKnopf), text, vorlesen);
  const gesperrt = s.phase !== 'schritt' || zeigtEinwurf || zuhoeren;

  // ---------- Wer ist dran? ----------
  // Grundsatz: Ein gefüllter, pulsierender Knopf heißt „hier klicken“.
  // Soll die Person selbst etwas tun, gibt es keinen solchen Knopf – dafür „Du bist dran!“ und einen Rahmen um die Übungsfläche.
  let modus: 'knopf' | 'dran' | 'gleich' | 'hoeren' | 'wahl' | null = null;
  if (!szeneAktiv) {
    if (s.phase === 'schritt' && !zeigtEinwurf) modus = s.gut ? null : zuhoeren ? 'gleich' : 'dran';
    else if (onWeiter) modus = autoWeiter ? 'hoeren' : 'knopf';
    else if (s.phase === 'erfolg' && letzterPosten) modus = kette && naechsteId ? 'hoeren' : 'wahl';
  }
  // ---------- Freigabe ----------
  const bereit = modus === 'dran';
  const deskRef = useRef<HTMLDivElement>(null);
  const warGesperrt = useRef(false);
  if (gesperrt) warGesperrt.current = true;
  const [jetztDu, setJetztDu] = useState(false);
  useEffect(() => {
    if (!bereit) { setJetztDu(false); return undefined; }
    // Kurz warten: Am Anfang eines Schritts beginnt das Vorlesen erst einen Augenblick später und sperrt dann wieder.
    const t0 = window.setTimeout(() => { if (warGesperrt.current) setJetztDu(true); warGesperrt.current = false; }, 80);
    // Liegt die Maus schon auf dem Richtigen, zählt das nach einem kurzen Moment.
    const t1 = window.setTimeout(() => zeigerNachholen(deskRef.current), 600);
    const t2 = window.setTimeout(() => setJetztDu(false), 1900);
    return () => { clearTimeout(t0); clearTimeout(t1); clearTimeout(t2); };
  }, [bereit, s.schritt]);

  const buehneMitTastatur = lektion.buehne?.typ === 'spiel' && TASTATUR_SPIELE.includes(lektion.buehne.spiel);
  const geraet = buehneMitTastatur || namensfeldOffen ? 'tastatur' : 'maus';
  let dranZeile: ReactNode = null;
  if (modus === 'dran') {
    dranZeile = (
      <div className="pw-dran pw-dran-du" role="status">
        <span className="pw-dran-gross">{'Du bist dran!'}</span>
        <span className="pw-dran-klein">
          {/* Kein „Links“ bei der Tastatur: Sonst klicken manche auf die gezeichneten Tasten */}
          {geraet === 'tastatur'
            ? 'Tipp auf deiner Tastatur ⌨️'
            : <><span aria-hidden="true">◀ </span>Links, mit der Maus 🖱️</>}
        </span>
      </div>
    );
  } else if (modus === 'knopf') {
    dranZeile = (
      <div className="pw-dran pw-dran-knopf" role="status">
        {spricht ? 'Hör erst zu. Dann klick' : vorlesen ? 'Klick jetzt' : 'Lies in Ruhe. Dann klick'} unten auf <b>„Los geht’s“</b>.
        <span aria-hidden="true" className="pw-dran-pfeil">▼</span>
      </div>
    );
  } else if (modus === 'gleich') {
    dranZeile = (
      <div className="pw-dran pw-dran-hoeren" role="status">Hör erst zu. Gleich bist du dran.</div>
    );
  } else if (modus === 'hoeren') {
    dranZeile = (
      <div className="pw-dran pw-dran-hoeren" role="status">
        {vorlesen ? 'Hör zu. Es geht von allein weiter.' : 'Lies in Ruhe. Es geht von allein weiter.'}
      </div>
    );
  }
  const wartet = gesperrt && (modus === 'hoeren' || modus === 'gleich');
  let sperrText: ReactNode = null;
  const sprichtVorKnopf = spricht && (modus === 'knopf' || modus === 'wahl');
  if (gesperrt && sprichtVorKnopf) {
    sperrText = <><b>{FIGUR_NAME[figur]} spricht.</b><br />{modus === 'knopf' ? 'Danach klick auf „Los geht’s“. ▶' : 'Danach geht es rechts weiter. ▶'}</>;
  } else if (gesperrt && modus === 'knopf') sperrText = <>Hier geht es gleich weiter.<br />Klick erst rechts auf „Los geht’s“. ▶</>;
  else if (gesperrt && (modus === 'hoeren' || modus === 'gleich')) {
    sperrText = vorlesen
      ? <><b>{FIGUR_NAME[abwegText ? 'ilona' : figur]} spricht.</b><br />{modus === 'gleich' ? 'Gleich bist du dran.' : 'Gleich geht es weiter.'}</>
      : <><b>Lies in Ruhe.</b><br />Gleich geht es weiter.</>;
  }
  else if (gesperrt && modus === 'wahl') sperrText = <>Rechts kannst du wählen, wie es weitergeht. ▶</>;

  let fortschritt: ReactNode;
  if (s.phase === 'schritt') fortschritt = `Schritt ${s.schritt + 1} von ${nSchritte}`;
  else if (s.phase === 'erfolg') fortschritt = `Alle ${nSchritte} Schritte geschafft`;
  else fortschritt = 'Gleich geht es los';

  // Gesperrt heißt auch: Tasten erreichen die Übungsfläche nicht (nur die Knöpfe im Panel).
  useEffect(() => {
    if (!gesperrt) return undefined;
    const halt = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest('.pw-panel, .pw-szene-overlay')) return;
      e.stopImmediatePropagation();
      e.preventDefault();
    };
    window.addEventListener('keydown', halt, true);
    window.addEventListener('keyup', halt, true);
    return () => {
      window.removeEventListener('keydown', halt, true);
      window.removeEventListener('keyup', halt, true);
    };
  }, [gesperrt]);

  // ---------- Bühne ----------
  const buehne = lektion.buehne;
  let flaeche: ReactNode;
  if (buehne && buehne.typ === 'spiel') {
    const Spiel = BUEHNEN[buehne.spiel];
    flaeche = Spiel
      ? <Spiel key={bau} optionen={buehne.optionen} name={profil.name} />
      : (
        <div className="pw-platzhalter">
          <div className="pw-platzhalter-box">
            <div className="pw-sym" style={{ fontSize: 64 }}>🛠️</div>
            <h2>{'Diese Übung wird noch gebaut'}</h2>
            <p>{'Hier kommt bald etwas zum Ausprobieren. Du kannst in der Zwischenzeit eine Pause machen oder etwas anderes üben.'}</p>
          </div>
        </div>
      );
  } else {
    flaeche = <Desktop key={bau} />;
  }

  const hatNaechste = !!naechsteId;

  return (
    <div className="pw-lektion">
      <div ref={deskRef} className={`pw-desk${modus === 'dran' ? ' pw-desk-dran' : ''}`}>
        {flaeche}
        {gesperrt && (
          // Nach der Übung bleibt das Ergebnis farbig, damit man sich daran freuen kann.
          <div className={`pw-lock${s.phase !== 'erfolg' ? ' pw-lock-grau' : ''}${wartet ? ' pw-lock-wartet' : ''}`} onMouseDown={fokusLassen}>
            {sperrText && (wartet || sprichtVorKnopf
              ? <Warten key={`${key}|${abwegText}`}>{sperrText}</Warten>
              : <div className="pw-lock-text">{sperrText}</div>)}
          </div>
        )}
        {jetztDu && <div className="pw-jetzt" aria-hidden="true">Jetzt du!</div>}
      </div>

      <aside className="pw-panel" onMouseDown={fokusLassen} onClick={() => { if (s.phase === 'schritt') resetIdle(); }}>
        <div className="pw-who-fig"><Fernseher figur={figur} breite={150} name /></div>

        <div className="pw-bubble" aria-live="polite">
          {text}
          {s.idle && s.phase === 'schritt' && s.hilfe === 0 && !zeigtEinwurf && !s.gut && (
            <div className="pw-offer">{'Möchtest du einen Tipp? Du kannst unten auf den Knopf klicken.'}</div>
          )}
        </div>

        {abwegText ? <div className="pw-abweg" role="status"><b>Hoppla!</b>{abwegText.replace(/^Hoppla, /, '').replace(/^./, (c) => c.toUpperCase())}</div> : dranZeile}

        {s.phase === 'schritt' && !zeigtEinwurf && s.hilfe >= 1 && (
          <div className="pw-tipp"><b>Tipp</b>{tippText}</div>
        )}

        {s.phase === 'erfolg' && <div className="pw-stamp">Geschafft!</div>}

        {s.phase === 'erfolg' && letzterPosten && kette && naechsteId && (
          <div className="pw-gleich" role="status">Gleich geht es weiter …</div>
        )}

        <div className="pw-prog">
          {fortschritt}
          <div className="pw-dots" aria-hidden="true">
            {lektion.schritte.map((_, i) => {
              const past = s.phase === 'erfolg' || (s.phase === 'schritt' && (i < s.schritt || (i === s.schritt && s.gut)));
              const now = s.phase === 'schritt' && i === s.schritt && !s.gut;
              return <span key={i} className={`pw-dot${past ? ' pw-past' : now ? ' pw-now' : ''}`} />;
            })}
          </div>
        </div>

        <div className="pw-spacer" />

        <div className="pw-actions">
          {/* Geht es von allein weiter, gibt es keinen Weiter-Knopf – er würde nur zum Klicken verleiten. */}
          {onWeiter && losKnopf && !autoWeiter && <button data-tutor="knopf:los" className={`pw-btn pw-weiter${knopfHilfe ? ' pw-knopf-hilfe' : modus === 'knopf' ? ' pw-ruft' : ''}`} onClick={onWeiter}>Los geht’s <span aria-hidden="true">▶</span></button>}
          {hilfeKnopf}
          {s.phase === 'schritt' && s.hilfe === 3 && (
            <div className="pw-help-done">{'Nimm dir Zeit. Du schaffst das.'}</div>
          )}
          {s.phase === 'erfolg' && letzterPosten && (
            <div className="pw-paar">
              {hatNaechste && !autoWeiter && <button data-tutor="knopf:naechste" className={`pw-btn ${zeigeKnopf ? 'pw-knopf-neu' : knopfHilfe ? 'pw-knopf-hilfe' : 'pw-ruft'}`} onClick={() => onLektion(naechsteId!)}>Weiter zur nächsten Aufgabe</button>}
              <button className={`pw-btn${hatNaechste ? ' pw-pause' : ''}`} onClick={onUebersicht}>Pause</button>
            </div>
          )}
          {s.phase === 'erfolg' && letzterPosten && (
            <button className="pw-btn pw-sec pw-klein" onClick={vonVorn}>Noch mal üben</button>
          )}
          {vorlesen && text && (
            <button className="pw-btn pw-sec pw-klein" onClick={() => autoWeiter ? setNochmal((n) => n + 1) : sprich(s.hilfe >= 1 && s.phase === 'schritt' && !zeigtEinwurf ? [text, tippText] : text, figur)}>Noch mal vorlesen</button>
          )}
          {s.phase !== 'erfolg' && <button className="pw-btn pw-sec pw-klein" onClick={vonVorn}>Von vorn anfangen</button>}
          {!(s.phase === 'erfolg' && letzterPosten) && (
            <button className="pw-btn pw-sec pw-klein" onClick={onUebersicht}>Pause / zur Übersicht</button>
          )}
          <VollbildKnopf className="pw-btn pw-sec pw-klein" />
        </div>
      </aside>

      {abwegText && abweg && <Hinweis key={`abweg-${abweg.ziele.join()}`} ziele={abweg.ziele} hand />}
      {!abwegText && s.phase === 'schritt' && !zeigtEinwurf && !s.gut && s.hilfe >= 2 && schritt && (
        <Hinweis key={s.schritt} ziele={schritt.ziel} hand={s.hilfe >= 3} />
      )}

      {(zeigeKnopf || knopfHilfe) && !angehalten && <Hinweis ziele={['knopf:los', 'knopf:naechste']} hand amRand />}

      {szeneAktiv && quest && (
        <div className="pw-szene-overlay">
          <QuestSzene
            quest={quest} art="ende" profil={profil} auto={ohneKlick}
            onFertig={() => update({ erfolg: s.erfolg + 1 })}
            onPause={onUebersicht}
          />
        </div>
      )}
    </div>
  );
}
