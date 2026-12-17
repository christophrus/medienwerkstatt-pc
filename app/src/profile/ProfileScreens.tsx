import { HAT_AUFNAHMEN } from '../tutor/aufnahmen';
import { useRef, useState } from 'react';
import './profile.css';
import {
  ImportErgebnis, Profil, SYMBOLE, aendereProfil, importiereProfil, legeProfilAn, loescheProfil, profilAlsDatei, useProfile,
} from './profileStore';
import { VollbildKnopf, setzeVollbild } from './Vollbild';

// ---------- Profil mitnehmen (Export und Import) ----------

function ladeHerunter(p: Profil) {
  const { dateiname, inhalt } = profilAlsDatei(p);
  const url = URL.createObjectURL(new Blob([inhalt], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = dateiname;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/** Knopf, der eine Profil-Datei auswählen lässt und sie übernimmt. */
function ImportKnopf({ className, text, onErgebnis }: { className: string; text: string; onErgebnis: (e: ImportErgebnis) => void }) {
  const feld = useRef<HTMLInputElement>(null);
  const lies = async (datei: File | undefined) => {
    if (!datei) return;
    try {
      onErgebnis(importiereProfil(await datei.text()));
    } catch {
      onErgebnis({ art: 'fehler' });
    }
  };
  return (
    <>
      <button className={className} onClick={() => feld.current?.click()}>{text}</button>
      <input
        ref={feld} type="file" accept=".json,application/json" hidden
        onChange={(e) => { void lies(e.target.files?.[0]); e.target.value = ''; }}
      />
    </>
  );
}

function importMeldung(e: ImportErgebnis, wo: string): string {
  if (e.art === 'fehler') return 'Das hat nicht geklappt. In dieser Datei ist kein Profil. Such eine Datei aus, die mit „PC-Werkstatt Profil“ anfängt.';
  if (e.art === 'neu') return `Das Profil „${e.profil.name}“ ist jetzt auf diesem Computer. ${wo}`;
  if (e.art === 'ergaenzt') return `Das Profil „${e.profil.name}“ war schon da. Der Lernstand aus der Datei ist dazugekommen.`;
  return `Das Profil „${e.profil.name}“ ist schon auf diesem Computer. In der Datei war nichts Neues.`;
}

// ---------- Startbildschirm ----------

export function ProfilWahl({ onWahl, onNeu }: { onWahl: (p: Profil) => void; onNeu: () => void }) {
  const profile = useProfile();
  const [meldung, setMeldung] = useState('');
  return (
    <div className="pw-scroll">
      <VollbildKnopf className="pw-btn pw-sec pw-small pw-ecke" />
      <div className="pw-page">
        <h1 className="pw-h1">Willkommen in der PC-Werkstatt</h1>
        <p className="pw-lead">
          {profile.length > 0 ? 'Wer bist du? Such dein Bild aus.' : 'Hier lernst du in Ruhe den Umgang mit dem Computer.'}
        </p>
        <div className="pw-tiles">
          {profile.map((p) => (
            <button key={p.id} className="pw-tile" onClick={() => onWahl(p)}>
              <span className="pw-sym">{p.symbol}</span>
              <span>{p.name}</span>
            </button>
          ))}
          <button className="pw-tile pw-new" onClick={onNeu}>
            <span className="pw-sym">➕</span>
            <span>Neu hier? Profil anlegen</span>
          </button>
        </div>
        <div className="pw-mitnehmen">
          <ImportKnopf
            className="pw-btn pw-sec pw-small" text="Profil importieren …"
            onErgebnis={(e) => setMeldung(importMeldung(e, 'Klick oben auf dein Bild.'))}
          />
          <p className="pw-hint" role="status">{meldung || 'Du hast schon ein Profil auf einem anderen Computer? Hier kannst du es holen.'}</p>
        </div>
        <p className="pw-footer">PC-Werkstatt · Prototyp{HAT_AUFNAHMEN && ' · Stimmen: elevenlabs.io'}</p>
      </div>
    </div>
  );
}

// ---------- Assistent ----------

export function ProfilAssistent({ onFertig, onAbbruch }: { onFertig: (p: Profil) => void; onAbbruch: () => void }) {
  const [schritt, setSchritt] = useState(0);
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState(SYMBOLE[0]);

  const sauber = name.trim();
  const kannWeiter = schritt > 0 || sauber.length > 0;

  const weiter = () => {
    if (!kannWeiter) return;
    if (schritt < 1) setSchritt(schritt + 1);
    else onFertig(legeProfilAn({ name: sauber, symbol, sprache: true, vollbild: true, doppelklickMs: 600 }));
  };
  const zurueck = () => (schritt === 0 ? onAbbruch() : setSchritt(schritt - 1));

  return (
    <div className="pw-scroll">
      <VollbildKnopf className="pw-btn pw-sec pw-small pw-ecke" />
      <div className="pw-center">
        <div className="pw-steps" aria-label={`Schritt ${schritt + 1} von 2`}>
          {[0, 1].map((i) => <span key={i} className={`pw-step-dot${i <= schritt ? ' pw-on' : ''}`} />)}
        </div>

        {schritt === 0 && (
          <>
            <h1 className="pw-h1">Wie heißt du?</h1>
            <p className="pw-lead">Du kannst auch einen Spitznamen nehmen.</p>
            <input
              className="pw-input" autoFocus value={name} maxLength={24} placeholder="Name oder Spitzname"
              onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && weiter()}
              aria-label="Name oder Spitzname"
            />
            <p className="pw-hint">{sauber ? '' : 'Schreib deinen Namen in das Feld.'}</p>
            <p className="pw-betreuung">Das erste Mal am besten zusammen mit einer Betreuerin oder einem Betreuer.</p>
          </>
        )}

        {schritt === 1 && (
          <>
            <h1 className="pw-h1">Such dir ein Bild aus</h1>
            <p className="pw-lead">Damit erkennst du dein Profil wieder.</p>
            <div className="pw-symbols">
              {SYMBOLE.map((s) => (
                <button key={s} className={`pw-symbol${s === symbol ? ' pw-sel' : ''}`} onClick={() => setSymbol(s)} aria-pressed={s === symbol}>{s}</button>
              ))}
            </div>
          </>
        )}

        <div className="pw-row">
          <button className="pw-btn pw-sec" onClick={zurueck}>Zurück</button>
          <button className="pw-btn" onClick={weiter} disabled={!kannWeiter}>{schritt < 1 ? 'Weiter' : 'Fertig'}</button>
        </div>
      </div>
    </div>
  );
}

// ---------- Einstellungen ----------

export function Einstellungen({ profil, onClose, onGeloescht }: { profil: Profil; onClose: () => void; onGeloescht: () => void }) {
  const [frage, setFrage] = useState(false);
  const [meldung, setMeldung] = useState('');
  const set = (patch: Partial<Omit<Profil, 'id'>>) => aendereProfil(profil.id, patch);
  const Seg = <T,>({ wert, optionen, onWahl }: { wert: T; optionen: [T, string][]; onWahl: (v: T) => void }) => (
    <div className="pw-seg">
      {optionen.map(([v, t]) => (
        <button key={String(v)} className={v === wert ? 'pw-sel' : ''} aria-pressed={v === wert} onClick={() => onWahl(v)}>{t}</button>
      ))}
    </div>
  );

  return (
    <div className="pw-modal-bg" role="dialog" aria-modal="true" aria-label="Einstellungen">
      <div className="pw-modal">
        <h1 className="pw-h1" style={{ fontSize: 28 }}>Einstellungen</h1>
        <div className="pw-set-row">
          <h3>Vorlesen</h3>
          <Seg<boolean> wert={profil.sprache} optionen={[[true, 'An'], [false, 'Aus']]} onWahl={(v) => set({ sprache: v })} />
        </div>
        <div className="pw-set-row">
          <h3>Doppelklick-Tempo</h3>
          <Seg<600 | 900 | 1300>
            wert={profil.doppelklickMs}
            optionen={[[600, 'Normal'], [900, 'Langsam'], [1300, 'Sehr langsam']]}
            onWahl={(v) => set({ doppelklickMs: v })}
          />
          <p className="pw-hint">{'Bei „Sehr langsam“ darfst du dir beim zweiten Klick viel Zeit lassen.'}</p>
        </div>

        <div className="pw-set-row">
          <h3>Vollbild</h3>
          <Seg<boolean> wert={profil.vollbild} optionen={[[true, 'An'], [false, 'Aus']]} onWahl={(v) => { set({ vollbild: v }); setzeVollbild(v); }} />
          <p className="pw-hint">{'Bei „An“ füllt die PC-Werkstatt den ganzen Bildschirm, sobald du dein Profil anklickst.'}</p>
        </div>

        <div className="pw-set-row">
          <h3>Profil auf einen anderen Computer mitnehmen</h3>
          <div className="pw-seg">
            <button
              onClick={() => {
                ladeHerunter(profil);
                setMeldung('Dein Profil ist jetzt als Datei im Ordner „Downloads“. Kopiere sie zum Beispiel auf einen USB-Stick. Am anderen Computer klickst du auf „Profil importieren“.');
              }}
            >
              Profil exportieren
            </button>
            <ImportKnopf className="" text="Profil importieren …" onErgebnis={(e) => setMeldung(importMeldung(e, 'Du findest es über „Profil wechseln“.'))} />
          </div>
          <p className="pw-hint" role="status">{meldung || 'Exportieren speichert dein Profil mit deinem Lernpass als Datei. Importieren holt ein Profil aus so einer Datei.'}</p>
        </div>

        <div className="pw-set-row">
          <h3>Profil löschen</h3>
          {!frage ? (
            <button className="pw-btn pw-sec pw-small pw-danger" onClick={() => setFrage(true)}>Profil löschen …</button>
          ) : (
            <div>
              <p style={{ margin: '0 0 10px' }}>
                {`Möchtest du das Profil „${profil.name}“ wirklich löschen? Dein Lernpass geht dann verloren.`}
              </p>
              <div className="pw-seg">
                <button onClick={() => setFrage(false)}>Nein, behalten</button>
                <button className="pw-danger" onClick={() => { loescheProfil(profil.id); onGeloescht(); }}>Ja, löschen</button>
              </div>
            </div>
          )}
        </div>

        <div className="pw-row"><button className="pw-btn" onClick={onClose}>Fertig</button></div>
      </div>
    </div>
  );
}
