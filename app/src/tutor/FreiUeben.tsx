import { useEffect } from 'react';
import './tutor.css';
import Desktop from '../desktop/Desktop';
import { loadDefaultFs, setSettings } from '../core/store';
import { Profil } from '../profile/profileStore';
import { VollbildKnopf } from '../profile/Vollbild';
import { Fernseher } from './Figur';

export default function FreiUeben({ profil, onUebersicht }: { profil: Profil; onUebersicht: () => void }) {
  useEffect(() => {
    loadDefaultFs();
    setSettings({ doppelklickMs: profil.doppelklickMs });
  }, [profil.doppelklickMs]);
  return (
    <div className="pw-lektion">
      <div className="pw-desk"><Desktop /></div>
      <aside className="pw-panel">
        <div className="pw-who-fig"><Fernseher figur="ilona" breite={150} name /></div>
        <div className="pw-bubble">
          {'Hier kannst du frei üben. Probier aus, was du möchtest.'}
        </div>
        <div className="pw-spacer" />
        <div className="pw-actions">
          <button className="pw-btn pw-sec" onClick={onUebersicht}>Zur Übersicht</button>
          <VollbildKnopf className="pw-btn pw-sec pw-klein" />
        </div>
      </aside>
    </div>
  );
}
