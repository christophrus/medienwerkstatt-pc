import { HAT_AUFNAHMEN } from './aufnahmen';
import { useState } from 'react';
import './tutor.css';
import { QUESTS, fuelle } from '../core/quests';
import { lektion } from '../core/lessons';
import { Profil } from '../profile/profileStore';
import { Einstellungen } from '../profile/ProfileScreens';
import { VollbildKnopf } from '../profile/Vollbild';
import { Fernseher, FIGUR_NAME } from './Figur';
import { Wand } from './Wand';
import { Stempel } from './Stempel';
import { alleErledigt, naechsteVorhandene, questFertig, questVorhanden } from './weg';

interface Props {
  profil: Profil;
  onLektion: (id: string) => void;
  onFrei: () => void;
  onWand: () => void;
  onWechseln: () => void;
}

/** Noch nie eine Aufgabe geöffnet: dann gibt es nichts „weiterzumachen“. */
const istNeu = (profil: Profil) => profil.erledigt.length === 0 && !profil.letzteLektion;

function begruessung(profil: Profil): { text: string; naechste?: string } {
  const naechste = naechsteVorhandene(profil.erledigt);
  const letzte = profil.letzteLektion ? lektion(profil.letzteLektion) : undefined;
  if (istNeu(profil)) {
    return { naechste, text: `Hallo ${profil.name}! Schön, dass du da bist. Lass uns anfangen!` };
  }
  const geschafft = letzte && profil.erledigt.includes(letzte.id);
  const rueck = letzte
    ? geschafft
      ? `Letztes Mal hast du „${letzte.titel}“ geschafft.`
      : `Letztes Mal hast du mit „${letzte.titel}“ angefangen.`
    : 'Schön, dass du wieder da bist.';
  if (alleErledigt(profil.erledigt)) {
    return { naechste, text: `Herzlichen Glückwunsch, ${profil.name}! Du hast alle Aufgaben geschafft und die Ausstellung ist eröffnet. Du kannst alles so oft wiederholen, wie du möchtest.` };
  }
  if (!naechste) {
    return { text: `${rueck} ${'Für den Moment hast du alles geschafft, was es gibt. Bald kommt Neues dazu. Du kannst alles noch mal üben.'}` };
  }
  const n = lektion(naechste)!;
  return { naechste, text: `${`Hallo ${profil.name}!`} ${rueck} ${'Als Nächstes:'} „${n.titel}“.` };
}

export default function Uebersicht({ profil, onLektion, onFrei, onWand, onWechseln }: Props) {
  const [einst, setEinst] = useState(false);
  const gruss = begruessung(profil);
  const naechste = gruss.naechste && !alleErledigt(profil.erledigt) ? gruss.naechste : undefined;
  const alles = alleErledigt(profil.erledigt);
  const neu = istNeu(profil);
  const hierText = neu ? 'Hier geht’s los' : 'Hier geht’s weiter';
  const [offen, setOffen] = useState<string | null>(null);

  return (
    <div className="pw-scroll">
      <div className="pw-page pw-wide">
        <div className="pw-top">
          <div className="pw-who"><span className="pw-sym">{profil.symbol}</span><strong>{profil.name}</strong></div>
          <div className="pw-seg" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="pw-btn pw-sec pw-small" onClick={onWand}>🖼️ {'Meine Ausstellungswand'}</button>
            <button className="pw-btn pw-sec pw-small" onClick={() => setEinst(true)}>⚙ Einstellungen</button>
            <VollbildKnopf className="pw-btn pw-sec pw-small" auchAn />
            <button className="pw-btn pw-sec pw-small" onClick={onWechseln}>Profil wechseln</button>
          </div>
        </div>

        <div className="pw-greet">
          <Fernseher figur="ilona" breite={130} name />
          <div className="pw-bubble pw-greet-text">
            {gruss.text}
            <div className="pw-greet-aktion">
              {naechste && (
                <button className="pw-btn pw-gross-btn" onClick={() => onLektion(naechste)}>{neu ? 'Los geht’s' : 'Weitermachen'}</button>
              )}
              {alles && <button className="pw-btn pw-gross-btn" onClick={onWand}>Zur Ausstellungswand</button>}
              {!naechste && !alles && <button className="pw-btn pw-gross-btn pw-sec" onClick={onFrei}>Frei üben</button>}
              <span className="pw-soft">– {FIGUR_NAME.ilona}</span>
            </div>
          </div>
        </div>

        <h2 className="pw-h2">{'Dein Weg durch die Werkstatt'}</h2>
        <p className="pw-soft pw-weg-hinweis">{'Du kannst überall anfangen. Der Weg ist nur ein Vorschlag.'}</p>

        <div className="pw-weg">
          {QUESTS.map((q, qi) => {
            const fertig = questFertig(q, profil.erledigt);
            const da = questVorhanden(q);
            const hier = !!naechste && q.lektionen.includes(naechste);
            return (
              <section key={q.id} className={`pw-halt pw-pos${qi}${fertig ? ' pw-fertig' : ''}${hier ? ' pw-hier' : ''}`}>
                <div className="pw-halt-kopf">
                  <span className="pw-halt-nr" aria-hidden="true">{q.nummer}</span>
                  <div>
                    <h3>{q.titel}</h3>
                    <div className="pw-halt-station">Station: {q.station}</div>
                  </div>
                </div>
                {fertig && <div className="pw-halt-stempel"><Stempel text="Station geschafft" /> <span title={q.belohnung.titel}>{q.belohnung.symbol}</span></div>}
                {!da ? (
                  <div className="pw-bald">Kommt bald</div>
                ) : (
                  <ul className="pw-steine">
                    {q.lektionen.map((id) => {
                      const l = lektion(id);
                      if (!l) return <li key={id} className="pw-stein-zeile pw-stein-bald"><span className="pw-stein" /><span>kommt bald</span></li>;
                      const ok = profil.erledigt.includes(id);
                      const empf = id === naechste;
                      return (
                        <li key={id}>
                          <button
                            className={`pw-stein-zeile${ok ? ' pw-ok' : ''}${empf ? ' pw-empf' : ''}`}
                            onClick={() => onLektion(id)}
                            onMouseEnter={() => setOffen(id)} onMouseLeave={() => setOffen(null)} onFocus={() => setOffen(id)} onBlur={() => setOffen(null)}
                            aria-label={`${l.titel}${ok ? ', geschafft' : ''}${empf ? `, ${hierText}` : ''}`}
                          >
                            <span className="pw-stein" aria-hidden="true">{ok ? '✓' : ''}</span>
                            <span className="pw-stein-titel">
                              {l.titel}
                              {empf && <span className="pw-hier-label">{hierText}</span>}
                            </span>
                          </button>
                          {offen === id && <div className="pw-stein-info">{fuelle(l.beschreibung, profil.name)}</div>}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}

          <button className="pw-halt pw-pos5 pw-wand-karte" onClick={onWand} aria-label="Zur Ausstellungswand">
            <div className="pw-halt-kopf"><span className="pw-halt-nr pw-ziel" aria-hidden="true">★</span><div><h3>Die Ausstellung</h3><div className="pw-halt-station">Ausstellungswand ansehen</div></div></div>
            <Wand profil={profil} />
          </button>
        </div>

        <div className="pw-row" style={{ justifyContent: 'flex-start' }}>
          <button className="pw-btn pw-sec" onClick={onFrei}>Frei üben</button>
          <button className="pw-btn pw-sec" onClick={onWand}>{'Dein Lernpass'}</button>
        </div>

        <p className="pw-footer">PC-Werkstatt · Prototyp{HAT_AUFNAHMEN && ' · Stimmen: elevenlabs.io'}</p>
      </div>
      {einst && <Einstellungen profil={profil} onClose={() => setEinst(false)} onGeloescht={onWechseln} />}
    </div>
  );
}
