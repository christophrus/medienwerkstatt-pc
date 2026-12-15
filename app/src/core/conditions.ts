import { Bedingung, State, TutorEvent, ROOT } from './types';
import { findByPath, pathOf, programmIstOffen } from './store';

/**
 * Prüft eine Bedingung. Ereignis-Bedingungen sind nur wahr, wenn das
 * übergebene Ereignis passt; Zustands-Bedingungen werden immer geprüft.
 */
export function erfuellt(b: Bedingung, s: State, ev?: TutorEvent): boolean {
  if ('alle' in b) return b.alle.every((x) => erfuellt(x, s, ev));
  if ('ereignis' in b) {
    if (!ev || ev.type !== b.ereignis) return false;
    if (b.name !== undefined && (!('name' in ev) || ev.name !== b.name)) return false;
    if (b.ziel !== undefined && (!('ziel' in ev) || ev.ziel !== b.ziel)) return false;
    if (b.ort !== undefined && (!('ort' in ev) || ev.ort !== b.ort)) return false;
    return true;
  }
  if ('existiert' in b) {
    const n = findByPath(b.existiert, s);
    return !!n && (!b.typ || n.type === b.typ);
  }
  if ('fehlt' in b) return !findByPath(b.fehlt, s);
  if ('imPapierkorb' in b) {
    return Object.values(s.nodes).some((n) => n.parentId === ROOT.trash && n.name === b.imPapierkorb);
  }
  if ('ort' in b) return s.explorer.open && pathOf(s.explorer.location, s) === b.ort;
  if ('speichernOrt' in b) return !!s.speichern && pathOf(s.speichern.ort, s) === b.speichernOrt;
  if ('editorGespeichertUndZu' in b) return !programmIstOffen('Editor', s) && !s.verworfen;
  if ('fortschritt' in b) return !!ev && ev.type === 'spiel_fortschritt' && ev.wert >= b.fortschritt;
  if ('programmOffen' in b) return programmIstOffen(b.programmOffen, s);
  return false;
}
