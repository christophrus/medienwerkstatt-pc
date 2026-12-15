import type { ComponentType } from 'react';
import type { SpielId } from '../core/types';
import { Zeiger, Zeigen, Klicken } from './q0';
import { Doppelklick, Rechtsklick, Ziehen, Mausrad } from './q1';
import { Tasten, Name, Radiergummi, Grossschreiben } from './q2';

/** Props jeder Übungsfläche (Bühne). */
export interface BuehnenProps {
  optionen?: Record<string, unknown>;
  /** Name aus dem Profil (für das Namens-Spiel) */
  name: string;
}

/** Registry: Spiel-ID → Komponente. */
export const BUEHNEN: Partial<Record<SpielId, ComponentType<BuehnenProps>>> = {
  zeiger: Zeiger,
  zeigen: Zeigen,
  klicken: Klicken,
  doppelklick: Doppelklick,
  rechtsklick: Rechtsklick,
  ziehen: Ziehen,
  mausrad: Mausrad,
  tasten: Tasten,
  name: Name,
  radiergummi: Radiergummi,
  grossschreiben: Grossschreiben,
};
