import { useState } from 'react';
import './profile/profile.css';
import './tutor/tutor.css';
import { lektion as findeLektion } from './core/lessons';
import { questFuer } from './core/quests';
import { ProfilAssistent, ProfilWahl } from './profile/ProfileScreens';
import { Profil, beginneQuest, useProfile } from './profile/profileStore';
import { VollbildFrage, setzeVollbild } from './profile/Vollbild';
import Uebersicht from './tutor/Uebersicht';
import LessonView from './tutor/LessonView';
import FreiUeben from './tutor/FreiUeben';
import QuestSzene from './tutor/QuestSzene';
import Ausstellungswand from './tutor/Wand';
import Sprachlog from './tutor/Sprachlog';

/** index.html?sprachlog zeigt ein Protokoll der Sprachausgabe (zur Fehlersuche). */
const SPRACHLOG = new URLSearchParams(location.search).has('sprachlog');

type Ansicht =
  | { k: 'start' } | { k: 'neu' } | { k: 'uebersicht' } | { k: 'frei' } | { k: 'wand' }
  | { k: 'lektion'; id: string }
  /** Quest-Anfang, danach die Lektion `id` */
  | { k: 'anfang'; id: string };

export default function App() {
  const profile = useProfile();
  const [profilId, setProfilId] = useState<string | null>(null);
  const [ansicht, setAnsicht] = useState<Ansicht>({ k: 'start' });

  const profil = profile.find((p) => p.id === profilId) ?? null;
  const zumStart = () => { setProfilId(null); setAnsicht({ k: 'start' }); };
  const oeffne = (p: Profil) => { setzeVollbild(p.vollbild); setProfilId(p.id); setAnsicht({ k: 'uebersicht' }); };
  const zurUebersicht = () => setAnsicht({ k: 'uebersicht' });

  /** Aufgabe starten; ist die Quest noch nicht begonnen, kommt zuerst die Anfangsszene. */
  const starte = (id: string) => {
    const l = findeLektion(id);
    if (!l || !profil) { zurUebersicht(); return; }
    const q = questFuer(id);
    if (q && q.anfang.length > 0 && !profil.begonneneQuests.includes(q.id)) setAnsicht({ k: 'anfang', id });
    else setAnsicht({ k: 'lektion', id });
  };

  // Gibt es die Lektion nicht (mehr), geht es ruhig zurück zur Übersicht.
  const fehlend = (ansicht.k === 'anfang' || ansicht.k === 'lektion') && !findeLektion(ansicht.id);
  let inhalt;
  if (fehlend && profil) {
    inhalt = <Uebersicht profil={profil} onLektion={starte} onFrei={() => setAnsicht({ k: 'frei' })} onWand={() => setAnsicht({ k: 'wand' })} onWechseln={zumStart} />;
  } else if (ansicht.k === 'neu') {
    inhalt = (
      <ProfilAssistent
        onAbbruch={zumStart}
        onFertig={oeffne}
      />
    );
  } else if (!profil || ansicht.k === 'start') {
    inhalt = (
      <ProfilWahl
        onWahl={oeffne}
        onNeu={() => setAnsicht({ k: 'neu' })}
      />
    );
  } else if (ansicht.k === 'anfang') {
    const q = questFuer(ansicht.id);
    const l = findeLektion(ansicht.id);
    const id = ansicht.id;
    inhalt = q && l ? (
      <QuestSzene
        key={q.id} quest={q} art="anfang" profil={profil} auto={!!l.ohneKlick}
        onFertig={() => { beginneQuest(profil.id, q.id); setAnsicht({ k: 'lektion', id }); }}
        onPause={zurUebersicht}
      />
    ) : null;
  } else if (ansicht.k === 'lektion') {
    const l = findeLektion(ansicht.id);
    inhalt = l ? (
      <LessonView key={l.id} profil={profil} lektion={l} onUebersicht={zurUebersicht} onLektion={starte} />
    ) : null;
  } else if (ansicht.k === 'frei') {
    inhalt = <FreiUeben profil={profil} onUebersicht={zurUebersicht} />;
  } else if (ansicht.k === 'wand') {
    inhalt = <Ausstellungswand profil={profil} onZurueck={zurUebersicht} />;
  } else {
    inhalt = (
      <Uebersicht
        profil={profil}
        onLektion={starte}
        onFrei={() => setAnsicht({ k: 'frei' })}
        onWand={() => setAnsicht({ k: 'wand' })}
        onWechseln={zumStart}
      />
    );
  }
  return <div className="pw-app">{inhalt}<VollbildFrage />{SPRACHLOG && <Sprachlog />}</div>;
}
