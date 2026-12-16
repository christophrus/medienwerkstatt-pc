import { Bedingung, State, TutorEvent, ROOT } from './types';
import { aktivesFenster, findByPath, pathOf, programmIstOffen, vonUrsprung } from './store';

/** Groß und klein ist egal, wie in Windows */
const gleich = (a: string | undefined, b: string) => a?.toLowerCase() === b.toLowerCase();

/**
 * Prüft eine Bedingung. Ereignis-Bedingungen sind nur wahr, wenn das
 * übergebene Ereignis passt; Zustands-Bedingungen werden immer geprüft.
 */
export function erfuellt(b: Bedingung, s: State, ev?: TutorEvent): boolean {
  if ('alle' in b) return b.alle.every((x) => erfuellt(x, s, ev));
  if ('eines' in b) return b.eines.some((x) => erfuellt(x, s, ev));
  if ('ereignis' in b) {
    if (!ev || ev.type !== b.ereignis) return false;
    if (b.name !== undefined && (!('name' in ev) || !gleich(ev.name, b.name))) return false;
    if (b.ziel !== undefined && (!('ziel' in ev) || ev.ziel !== b.ziel)) return false;
    if (b.ort !== undefined && (!('ort' in ev) || !gleich(ev.ort, b.ort))) return false;
    return true;
  }
  if ('existiert' in b) {
    const n = findByPath(b.existiert, s);
    return !!n && (!b.typ || n.type === b.typ);
  }
  if ('fehlt' in b) return !findByPath(b.fehlt, s);
  if ('imPapierkorb' in b) {
    return Object.values(s.nodes).some((n) => n.parentId === ROOT.trash && (n.name === b.imPapierkorb || n.urname === b.imPapierkorb));
  }
  if ('ort' in b) return s.explorer.open && gleich(pathOf(s.explorer.location, s), b.ort);
  if ('speichernOrt' in b) return !!s.speichern && gleich(pathOf(s.speichern.ort, s), b.speichernOrt);
  if ('editorGespeichertUndZu' in b) return !programmIstOffen('Editor', s) && !s.verworfen;
  if ('wirdUmbenannt' in b) {
    const n = vonUrsprung(b.wirdUmbenannt, s);
    return !!n && n.parentId !== ROOT.trash && (s.renamingId === n.id || n.name !== b.wirdUmbenannt);
  }
  if ('umbenannt' in b) {
    const n = vonUrsprung(b.umbenannt, s);
    return !!n && pathOf(n.id, s).toLowerCase() === b.zu.toLowerCase();
  }
  if ('fortschritt' in b) return !!ev && ev.type === 'spiel_fortschritt' && ev.wert >= b.fortschritt;
  if ('programmOffen' in b) return programmIstOffen(b.programmOffen, s);
  if ('zustand' in b) {
    const f = s.fenster[b.fenster];
    if (!f) return false;
    if (b.zustand === 'minimiert') return f.minimiert;
    if (b.zustand === 'aktiv') return aktivesFenster(s) === b.fenster;
    if (f.minimiert) return false;
    return b.zustand === 'sichtbar' || f.maximiert === (b.zustand === 'gross');
  }
  if ('inAblage' in b) return s.clipboard?.mode === 'copy' && s.clipboard.ids.some((id) => s.nodes[id]?.herkunft === b.inAblage);
  if ('allesMarkiert' in b) {
    const ort = findByPath(b.allesMarkiert, s)?.id;
    const drin = Object.values(s.nodes).filter((n) => !!ort && n.parentId === ort);
    return drin.length > 0 && drin.every((n) => s.selectedIds.includes(n.id));
  }
  if ('verschoben' in b) {
    const ort = findByPath(b.nach, s)?.id;
    return !!ort && b.verschoben.every((p) => Object.values(s.nodes).some((n) => n.herkunft === p && n.parentId === ort));
  }
  if ('neuerOrdner' in b) {
    const ort = findByPath(b.neuerOrdner, s)?.id;
    return !!ort && Object.values(s.nodes).some((n) => n.parentId === ort && n.type === 'folder' && !n.herkunft);
  }
  return false;
}
