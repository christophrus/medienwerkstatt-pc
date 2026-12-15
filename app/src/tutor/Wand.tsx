import { Ref } from 'react';
import { QUESTS } from '../core/quests';
import { LEKTIONEN } from '../core/lessons';
import { Profil } from '../profile/profileStore';
import { questFertig } from './weg';
import { VollbildKnopf } from '../profile/Vollbild';
import { Stempel } from './Stempel';

interface WandProps {
  profil: Profil;
  /** große Ansicht (mit Beschreibung) oder kleine Vorschau */
  gross?: boolean;
  /** Dieses Stück wird noch als leerer Platz gezeigt (für die Feier) */
  leerFuer?: string;
  /** Platz, der sanft hervorgehoben wird (Feier) */
  slotRef?: (questId: string) => Ref<HTMLDivElement>;
}

/** Die Ausstellungswand: 5 Plätze, erhaltene Belohnungen hängen im Bilderrahmen. */
export function Wand({ profil, gross = false, leerFuer, slotRef }: WandProps) {
  return (
    <div className={`pw-wand${gross ? ' pw-gross' : ''}`}>
      {QUESTS.map((q) => {
        const da = questFertig(q, profil.erledigt) && q.id !== leerFuer;
        return (
          <div key={q.id} className="pw-slot" ref={slotRef ? slotRef(q.id) : undefined} data-quest={q.id}>
            {da ? (
              <div className="pw-rahmen" title={q.belohnung.titel}>
                <span className="pw-bsym" aria-hidden="true">{q.belohnung.symbol}</span>
                {q.id === 'q2' && <span className="pw-schild">{profil.name}</span>}
              </div>
            ) : (
              <div className="pw-rahmen pw-leer" aria-label={`Platz ${q.nummer + 1}: noch frei`}>?</div>
            )}
            {gross && (
              <div className="pw-plakette">
                {da ? (
                  <>
                    <strong>{q.belohnung.titel}</strong>
                    <span>{q.belohnung.beschreibung}</span>
                  </>
                ) : (
                  <span>{`Kommt nach Station ${q.nummer}`}: {q.station}</span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Lernpass: alle erledigten Aufgaben mit Stempel und „Das kann ich jetzt“. */
export function Lernpass({ profil }: { profil: Profil }) {
  const geschafft = LEKTIONEN.filter((l) => profil.erledigt.includes(l.id));
  return (
    <div className="pw-lernpass">
      <div className="pw-lernpass-kopf">
        <span className="pw-sym">{profil.symbol}</span>
        <div>
          <div className="pw-lernpass-titel">{'Dein Lernpass'}</div>
          <div className="pw-soft">{profil.name}</div>
        </div>
      </div>
      {geschafft.length === 0 ? (
        <p className="pw-soft">{'Hier erscheint, was du schon kannst. Jede geschaffte Aufgabe bekommt einen Stempel.'}</p>
      ) : (
        <ul className="pw-pass-liste">
          {geschafft.map((l) => (
            <li key={l.id}>
              <Stempel klein />
              <div>
                <strong>{l.titel}</strong>
                <div>{l.kannJetzt}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Eigene Ansicht: Wand + Lernpass. */
export default function Ausstellungswand({ profil, onZurueck }: { profil: Profil; onZurueck: () => void }) {
  const fertig = QUESTS.filter((q) => questFertig(q, profil.erledigt)).length;
  return (
    <div className="pw-scroll">
      <div className="pw-page pw-wide">
        <div className="pw-top pw-noprint">
          <button className="pw-btn pw-sec pw-small" onClick={onZurueck}>← Zurück zur Übersicht</button>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <VollbildKnopf className="pw-btn pw-sec pw-small" />
            <button className="pw-btn pw-small" onClick={() => window.print()}>Lernpass drucken</button>
          </div>
        </div>
        <h1 className="pw-h1">{'Deine Ausstellungswand'}</h1>
        <p className="pw-lead" style={{ marginBottom: 14 }}>
          {fertig === 0
            ? 'Noch ist die Wand leer. Mit jeder Station kommt ein Stück dazu.'
            : `${fertig} von ${QUESTS.length} Plätzen sind schon belegt.`}
        </p>
        <Wand profil={profil} gross />
        <h2 className="pw-h2">{'Dein Lernpass'}</h2>
        <Lernpass profil={profil} />
        <div className="pw-row pw-noprint" style={{ justifyContent: 'flex-start' }}>
          <button className="pw-btn" onClick={onZurueck}>Zurück zur Übersicht</button>
        </div>
      </div>
    </div>
  );
}
