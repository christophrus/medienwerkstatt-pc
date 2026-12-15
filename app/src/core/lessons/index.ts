import { Lektion } from '../types';
import { QUEST0, QUEST1, QUEST2 } from './quest0-2';
import { QUEST3 } from './quest3';
import { QUEST4 } from './quest4';

export const LEKTIONEN: Lektion[] = [...QUEST0, ...QUEST1, ...QUEST2, ...QUEST3, ...QUEST4];

export function lektion(id: string): Lektion | undefined {
  return LEKTIONEN.find((l) => l.id === id);
}
