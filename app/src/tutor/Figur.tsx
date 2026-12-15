import ilonaFoto from '../assets/ilona.jpg';
import klausFoto from '../assets/klaus.jpg';
import type { Figur } from './speech';

export const FIGUR_NAME: Record<Figur, string> = { ilona: 'Ilona', klaus: 'Klaus' };
export const FIGUR_FOTO: Record<Figur, string> = { ilona: ilonaFoto, klaus: klausFoto };

/** Die Figur im kleinen „Fernseher“. */
export function Fernseher({ figur, breite = 150, name = false }: { figur: Figur; breite?: number; name?: boolean }) {
  return (
    <div className="pw-tv-wrap">
      <div className="pw-tv" style={{ width: breite }}>
        <img src={FIGUR_FOTO[figur]} alt={FIGUR_NAME[figur]} draggable={false} />
      </div>
      {name && <div className="pw-tv-name">{FIGUR_NAME[figur]}</div>}
    </div>
  );
}
