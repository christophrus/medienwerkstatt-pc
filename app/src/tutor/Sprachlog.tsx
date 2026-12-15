import { useSyncExternalStore } from 'react';
import { beiProtokoll, protokollEintraege } from './speech';

/** Kleines Protokoll der Sprachausgabe unten links. Nur mit index.html?sprachlog sichtbar. */
export default function Sprachlog() {
  const liste = useSyncExternalStore(beiProtokoll, protokollEintraege);
  return (
    <div className="pw-sprachlog" aria-hidden="true">
      <b>Sprachausgabe</b>
      {liste.slice(-14).map((e, i) => (
        <div key={i}><span>{(e.t / 1000).toFixed(1)} s</span> {e.was}{e.text && <em> – {e.text}</em>}</div>
      ))}
    </div>
  );
}
