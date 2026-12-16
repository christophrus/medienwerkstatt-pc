// Zentraler Zustand + virtuelles Dateisystem + Ereignisbus.
// Alle Änderungen laufen über die Aktionen unten. Der Desktop ruft sie auf,
// der Tutor hört über onEvent() mit.

import { useSyncExternalStore } from 'react';
import {
  Danach, FileIcon, FsNode, NodeType, ROOT, ROOT_NAMES, Settings, State, TutorEvent, Lektion,
} from './types';

// ---------- Grundgerüst ----------

let counter = 0;
const newId = () => `n${++counter}`;

function rootNodes(): Record<string, FsNode> {
  const r: Record<string, FsNode> = {};
  for (const id of Object.values(ROOT)) {
    r[id] = { id, name: ROOT_NAMES[id], type: 'folder', parentId: null };
  }
  return r;
}

const defaultSettings: Settings = { doppelklickMs: 600, beschriftungen: true };

let state: State = {
  nodes: rootNodes(),
  clipboard: null,
  explorer: { open: false, location: ROOT.dokumente },
  fenster: {},
  fensterStapel: [],
  startmenue: false,
  renamingId: null,
  neuId: null,
  freigeschaltet: [],
  editor: { text: '', dateiId: null, gespeichert: '' },
  speichern: null,
  rueckfrage: null,
  verworfen: false,
  selectedIds: [],
  zugDaneben: false,
  settings: defaultSettings,
};

const listeners = new Set<() => void>();
const eventListeners = new Set<(e: TutorEvent) => void>();

export function getState(): State {
  return state;
}

function setState(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/**
 * React-Hook. Der Selektor muss einen Teil des Zustands zurückgeben
 * (keine neu erzeugten Objekte/Arrays), sonst rendert React endlos.
 */
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state));
}

export function onEvent(fn: (e: TutorEvent) => void) {
  eventListeners.add(fn);
  return () => eventListeners.delete(fn);
}

/** Ereignis melden. Wird NACH der Zustandsänderung aufgerufen. */
export function emit(e: TutorEvent) {
  eventListeners.forEach((f) => f(e));
}

// ---------- Hilfsfunktionen ----------

export function iconFor(name: string): FileIcon {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return 'image';
  if (['txt'].includes(ext)) return 'text';
  if (['doc', 'docx', 'odt', 'pdf'].includes(ext)) return 'doc';
  if (['mp3', 'wav', 'ogg'].includes(ext)) return 'music';
  return 'other';
}

/** Kinder eines Ordners, Ordner zuerst, dann alphabetisch. */
export function childrenOf(parentId: string, s: State = state): FsNode[] {
  return Object.values(s.nodes)
    .filter((n) => n.parentId === parentId)
    .sort((a, b) =>
      a.type !== b.type ? (a.type === 'folder' ? -1 : 1) : a.name.localeCompare(b.name, 'de'),
    );
}

export function pathOf(id: string, s: State = state): string {
  const n = s.nodes[id];
  if (!n) return '';
  if (n.parentId === null) return n.name;
  return `${pathOf(n.parentId, s)}/${n.name}`;
}

export function findByPath(path: string, s: State = state): FsNode | undefined {
  const parts = path.split('/').filter(Boolean);
  let cur = Object.values(s.nodes).find((n) => n.parentId === null && n.name === parts[0]);
  for (const part of parts.slice(1)) {
    if (!cur) return undefined;
    const parentId: string = cur.id;
    const kinder = Object.values(s.nodes).filter((n) => n.parentId === parentId);
    // Groß und klein ist egal, wie in Windows
    cur = kinder.find((n) => n.name === part) ?? kinder.find((n) => n.name.toLowerCase() === part.toLowerCase());
  }
  return cur;
}

/** Findet eine Datei nach ihrem Namen beim Start der Lektion, auch wenn sie inzwischen anders heißt. */
export function vonUrsprung(urname: string, s: State = state): FsNode | undefined {
  return Object.values(s.nodes).find((n) => (n.urname ?? n.name) === urname);
}

function isInside(id: string, ancestorId: string, s: State): boolean {
  let cur: string | null = id;
  while (cur) {
    if (cur === ancestorId) return true;
    cur = s.nodes[cur]?.parentId ?? null;
  }
  return false;
}

function uniqueName(parentId: string, wanted: string, nodes: Record<string, FsNode>, exceptId?: string) {
  const taken = new Set(
    Object.values(nodes).filter((n) => n.parentId === parentId && n.id !== exceptId).map((n) => n.name.toLowerCase()),
  );
  if (!taken.has(wanted.toLowerCase())) return wanted;
  const dot = wanted.lastIndexOf('.');
  const base = dot > 0 ? wanted.slice(0, dot) : wanted;
  const ext = dot > 0 ? wanted.slice(dot) : '';
  for (let i = 2; ; i++) {
    const cand = `${base} (${i})${ext}`;
    if (!taken.has(cand.toLowerCase())) return cand;
  }
}

function makeNode(name: string, type: NodeType, parentId: string): FsNode {
  return { id: newId(), name, type, parentId, icon: type === 'file' ? iconFor(name) : undefined };
}

// ---------- Aktionen ----------

export function navigate(folderId: string) {
  const neu = !state.explorer.open;
  setState({ explorer: { open: true, location: folderId }, selectedIds: [], renamingId: null });
  if (neu) oeffneFenster('Explorer');
  emit({ type: 'navigiert', ort: pathOf(folderId) });
}

export function navigateUp() {
  const parent = state.nodes[state.explorer.location]?.parentId;
  if (parent) navigate(parent);
}

export function openExplorer(folderId?: string) {
  const location = folderId ?? state.explorer.location;
  setState({ explorer: { open: true, location } });
  oeffneFenster('Explorer');
  emit({ type: 'explorer_geoeffnet' });
  emit({ type: 'navigiert', ort: pathOf(location) });
}

export function closeExplorer() {
  const war = state.explorer.open;
  setState({
    explorer: { ...state.explorer, open: false }, selectedIds: [], renamingId: null,
    ...ohneFenster('Explorer'),
  });
  emit({ type: 'explorer_geschlossen' });
  if (war) emit({ type: 'programm_geschlossen', name: 'Explorer' });
}

export function select(id: string | null) {
  setState({ selectedIds: id ? [id] : [] });
}

export function selectMany(ids: string[]) {
  setState({ selectedIds: ids });
}

export function zugDaneben(ja: boolean) {
  if (state.zugDaneben !== ja) setState({ zugDaneben: ja });
}

/** Darf man diese Elemente hier ablegen? Nicht im selben Ordner und nicht in sich selbst. */
export function kannAblegen(ids: string[], ziel: string): boolean {
  return !!state.nodes[ziel] && !ids.some((id) => isInside(ziel, id, state)) && ids.some((id) => state.nodes[id]?.parentId !== ziel);
}

/** Zieht Elemente mit der Maus in einen anderen Ordner (wie in Windows: verschieben, nicht kopieren). */
export function verschiebe(ids: string[], ziel: string) {
  if (!kannAblegen(ids, ziel)) return;
  if (ziel === ROOT.trash) { remove(ids); return; }
  const nodes = { ...state.nodes };
  const namen: string[] = [];
  for (const id of ids) {
    const n = nodes[id];
    if (!n || n.parentId === null || n.parentId === ziel) continue;
    nodes[id] = { ...n, parentId: ziel, name: uniqueName(ziel, n.name, nodes) };
    namen.push(nodes[id].name);
  }
  setState({ nodes, selectedIds: [], zugDaneben: false });
  namen.forEach((name) => emit({ type: 'verschoben', name, ziel: nodes[ziel].name }));
}

const liste = (ids: string | string[]) => (Array.isArray(ids) ? ids : [ids]);

/** Legt „Neuer Ordner“ an und startet sofort das Umbenennen (wie in Windows). */
export function createFolder(parentId: string) {
  const name = uniqueName(parentId, 'Neuer Ordner', state.nodes);
  const node = makeNode(name, 'folder', parentId);
  setState({ nodes: { ...state.nodes, [node.id]: node }, renamingId: node.id, selectedIds: [node.id], neuId: node.id });
  emit({ type: 'ordner_erstellt', name });
}

export function createTextFile(parentId: string) {
  const name = uniqueName(parentId, 'Neues Textdokument.txt', state.nodes);
  const node = makeNode(name, 'file', parentId);
  setState({ nodes: { ...state.nodes, [node.id]: node }, renamingId: node.id, selectedIds: [node.id] });
}

export function startRename(id: string) {
  setState({ renamingId: id, selectedIds: [id] });
}

export function cancelRename() {
  setState({ renamingId: null });
}

const INVALID = /[\\/:*?"<>|]/g;

/**
 * Benennt um. Leerer Name (oder nur noch die Endung) → bleibt wie er war. Ungültige Zeichen werden entfernt.
 * Fehlt bei einer Datei die Endung (z. B. weil alles gelöscht und neu getippt wurde), bleibt die alte.
 */
export function rename(id: string, wanted: string) {
  const node = state.nodes[id];
  let cleaned = wanted.replace(INVALID, '').trim().replace(/[. ]+$/, '');
  const punkt = node?.type === 'file' ? node.name.lastIndexOf('.') : -1;
  if (punkt > 0 && /^\.[^.]*$/.test(cleaned)) cleaned = '';
  if (cleaned && punkt > 0 && !cleaned.includes('.')) cleaned += node.name.slice(punkt);
  if (!node || !cleaned || cleaned === node.name) {
    setState({ renamingId: null });
    return;
  }
  const name = uniqueName(node.parentId!, cleaned, state.nodes, id);
  const updated: FsNode = { ...node, name, urname: node.urname ?? node.name, icon: node.type === 'file' ? iconFor(name) : undefined };
  setState({ nodes: { ...state.nodes, [id]: updated }, renamingId: null });
  emit({ type: 'umbenannt', alt: node.name, name });
}

export function copy(wahl: string | string[]) {
  const ids = liste(wahl).filter((id) => state.nodes[id]);
  if (!ids.length) return;
  setState({ clipboard: { mode: 'copy', ids } });
  ids.forEach((id) => emit({ type: 'kopiert', name: state.nodes[id].name }));
}

export function cut(wahl: string | string[]) {
  const ids = liste(wahl).filter((id) => state.nodes[id]);
  if (!ids.length) return;
  setState({ clipboard: { mode: 'cut', ids } });
  ids.forEach((id) => emit({ type: 'ausgeschnitten', name: state.nodes[id].name }));
}

function deepCopy(id: string, parentId: string, nodes: Record<string, FsNode>, nameOverride?: string) {
  const src = nodes[id];
  const copyNode: FsNode = { ...src, id: newId(), parentId, name: nameOverride ?? src.name, deletedFrom: undefined, urname: undefined, herkunft: undefined };
  nodes[copyNode.id] = copyNode;
  for (const child of Object.values(nodes).filter((n) => n.parentId === id)) {
    deepCopy(child.id, copyNode.id, nodes);
  }
  return copyNode;
}

function copyName(name: string) {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? `${name.slice(0, dot)} - Kopie${name.slice(dot)}` : `${name} - Kopie`;
}

/** Fügt den Inhalt der Zwischenablage in einen Ordner ein. Gibt false zurück, wenn nichts ging. */
export function paste(targetId: string): boolean {
  const cb = state.clipboard;
  if (!cb || targetId === ROOT.trash) return false;
  const nodes = { ...state.nodes };
  let last = '';
  for (const id of cb.ids) {
    const src = nodes[id];
    if (!src || isInside(targetId, id, state)) continue; // nicht in sich selbst einfügen
    if (cb.mode === 'copy') {
      let name = src.name;
      if (Object.values(nodes).some((n) => n.parentId === targetId && n.name.toLowerCase() === name.toLowerCase())) {
        name = uniqueName(targetId, copyName(src.name), nodes);
      }
      last = deepCopy(id, targetId, nodes, name).name;
    } else {
      const name = src.parentId === targetId ? src.name : uniqueName(targetId, src.name, nodes);
      nodes[id] = { ...src, parentId: targetId, name };
      last = name;
    }
  }
  if (!last) return false;
  setState({ nodes, clipboard: cb.mode === 'cut' ? null : cb });
  emit({ type: 'eingefuegt', name: last });
  return true;
}

/** Verschiebt in den Papierkorb (ohne Rückfrage, wie in Windows 11). */
export function remove(wahl: string | string[]) {
  const nodes = { ...state.nodes };
  const namen: string[] = [];
  for (const id of liste(wahl)) {
    const n = nodes[id];
    if (!n || n.parentId === null || n.parentId === ROOT.trash) continue;
    nodes[id] = { ...n, parentId: ROOT.trash, deletedFrom: n.parentId, name: uniqueName(ROOT.trash, n.name, nodes) };
    namen.push(n.name);
  }
  if (!namen.length) return;
  setState({ nodes, selectedIds: [], zugDaneben: false });
  namen.forEach((name) => emit({ type: 'geloescht', name }));
}

export function restore(wahl: string | string[]) {
  const nodes = { ...state.nodes };
  const namen: string[] = [];
  for (const id of liste(wahl)) {
    const n = nodes[id];
    if (!n || n.parentId !== ROOT.trash) continue;
    const target = n.deletedFrom && nodes[n.deletedFrom] ? n.deletedFrom : ROOT.dokumente;
    const name = uniqueName(target, n.name, nodes);
    const { deletedFrom: _ignored, ...rest } = n;
    nodes[id] = { ...rest, parentId: target, name };
    namen.push(name);
  }
  if (!namen.length) return;
  setState({ nodes, selectedIds: [] });
  namen.forEach((name) => emit({ type: 'wiederhergestellt', name }));
}

/** Endgültig löschen (nur im Papierkorb). */
export function purge(id: string) {
  const nodes = { ...state.nodes };
  const drop = (nid: string) => {
    for (const c of Object.values(nodes).filter((x) => x.parentId === nid)) drop(c.id);
    delete nodes[nid];
  };
  drop(id);
  setState({ nodes, selectedIds: [] });
}

/** Datei/Ordner öffnen (Doppelklick). Ordner → hineinnavigieren, Textdatei mit Inhalt → Editor. */
export function open(id: string) {
  const n = state.nodes[id];
  if (!n) return;
  if (n.type === 'folder') navigate(id);
  else if (n.inhalt !== undefined) oeffneImEditor(id);
  else emit({ type: 'geoeffnet', name: n.name });
}

export function setSettings(patch: Partial<Settings>) {
  setState({ settings: { ...state.settings, ...patch } });
}

// ---------- Lektion vorbereiten ----------

/** Baut das Dateisystem für eine Lektion neu auf (Reset). */
export function loadLesson(l: Lektion) {
  const nodes = rootNodes();
  const ensure = (path: string, type: NodeType) => {
    const parts = path.split('/').filter(Boolean);
    let parentId = Object.values(nodes).find((n) => n.parentId === null && n.name === parts[0])!.id;
    parts.slice(1).forEach((part, i) => {
      const last = i === parts.length - 2;
      const t: NodeType = last ? type : 'folder';
      let ex = Object.values(nodes).find((n) => n.parentId === parentId && n.name === part);
      if (!ex) {
        ex = makeNode(part, t, parentId);
        nodes[ex.id] = ex;
      }
      parentId = ex.id;
    });
  };
  for (const p of l.start.pfade) ensure(p, p.endsWith('/') ? 'folder' : 'file');
  for (const [p, inhalt] of Object.entries(l.start.inhalte ?? {})) {
    const n = findByPath(p, { ...state, nodes });
    if (n) nodes[n.id] = { ...n, inhalt };
  }
  for (const t of l.start.papierkorb ?? []) {
    const from = Object.values(nodes).find((n) => n.parentId === null && n.name === t.herkunft)?.id ?? ROOT.dokumente;
    const n = makeNode(t.name, t.name.includes('.') ? 'file' : 'folder', ROOT.trash);
    n.deletedFrom = from;
    nodes[n.id] = n;
  }
  for (const n of Object.values(nodes)) {
    if (n.parentId && n.parentId !== ROOT.trash) nodes[n.id] = { ...n, herkunft: pathOf(n.id, { ...state, nodes }) };
  }
  state = { ...state, nodes };
  const loc = findByPath(l.start.ort)?.id ?? ROOT.dokumente;
  setState({
    clipboard: null,
    renamingId: null,
    neuId: null,
    freigeschaltet: l.start.freigeschaltet ?? [],
    editor: { text: '', dateiId: null, gespeichert: '' },
    speichern: null,
    rueckfrage: null,
    verworfen: false,
    selectedIds: [],
    zugDaneben: false,
    explorer: { open: l.start.explorerOffen, location: loc },
    fenster: l.start.explorerOffen ? { Explorer: { minimiert: false, maximiert: false } } : {},
    fensterStapel: l.start.explorerOffen ? ['Explorer'] : [],
    startmenue: false,
  });
}

/** Freies Üben ohne Lektion. */
export function loadDefaultFs() {
  loadLesson({
    id: 'frei', station: '', titel: '', beschreibung: '', kannJetzt: '', intro: [], schritte: [], erfolg: [],
    ziel: { alle: [] },
    start: {
      ort: 'Dokumente', explorerOffen: true,
      pfade: ['Dokumente/Einkaufsliste.txt', 'Dokumente/Brief an Oma.docx', 'Bilder/Sommerfest.jpg', 'Bilder/Hund.jpg', 'Musik/Lieblingslied.mp3'],
      inhalte: { 'Dokumente/Einkaufsliste.txt': 'Brot\nMilch\nÄpfel\n' },
      freigeschaltet: ['speicher-rueckfrage'],
    },
  });
}

// ---------- Programme / Fenster / Startmenü (Quest 3) ----------

/** Ist ein Programm offen (Fenster existiert, auch wenn minimiert)? */
export function programmIstOffen(name: string, s: State = state): boolean {
  return !!s.fenster[name];
}

/** Name des aktiven Fensters (oberstes, nicht minimiertes) oder null. */
export function aktivesFenster(s: State = state): string | null {
  for (let i = s.fensterStapel.length - 1; i >= 0; i--) {
    const n = s.fensterStapel[i];
    if (s.fenster[n] && !s.fenster[n].minimiert) return n;
  }
  return null;
}

/** Teilzustand ohne das Fenster `name`. */
function ohneFenster(name: string): Pick<State, 'fenster' | 'fensterStapel'> {
  const fenster = { ...state.fenster };
  delete fenster[name];
  return { fenster, fensterStapel: state.fensterStapel.filter((n) => n !== name) };
}

function patchFenster(name: string, patch: Partial<State['fenster'][string]>, nachOben = false) {
  const f = state.fenster[name];
  if (!f) return;
  setState({
    fenster: { ...state.fenster, [name]: { ...f, ...patch } },
    ...(nachOben ? { fensterStapel: [...state.fensterStapel.filter((n) => n !== name), name] } : {}),
  });
}

/**
 * Öffnet ein Fenster bzw. holt es nach vorn (minimiert → wiederherstellen).
 * Meldet programm_geoeffnet (neu), fenster_wiederhergestellt + fenster_aktiviert bzw. fenster_aktiviert.
 */
function oeffneFenster(name: string) {
  const f = state.fenster[name];
  if (!f) {
    setState({
      fenster: { ...state.fenster, [name]: { minimiert: false, maximiert: false } },
      fensterStapel: [...state.fensterStapel, name],
    });
    emit({ type: 'programm_geoeffnet', name });
  } else if (f.minimiert) {
    patchFenster(name, { minimiert: false }, true);
    emit({ type: 'fenster_wiederhergestellt', name });
    emit({ type: 'fenster_aktiviert', name });
  } else if (aktivesFenster() !== name) {
    patchFenster(name, {}, true);
    emit({ type: 'fenster_aktiviert', name });
  }
}

/** Programm öffnen (Startmenü, Desktop-Symbol). Ist es schon offen, kommt es nach vorn. */
export function openProgram(name: string) {
  if (name === 'Explorer') openExplorer();
  else oeffneFenster(name);
}

export function closeProgram(name: string) {
  if (name === 'Explorer') {
    closeExplorer();
    return;
  }
  if (!state.fenster[name]) return;
  if (name === 'Editor') {
    if (!frageNach({ art: 'schliessen' })) schliesseEditor();
    return;
  }
  setState(ohneFenster(name));
  emit({ type: 'programm_geschlossen', name });
}

// ---------- Editor: Öffnen, Rückfrage ----------

/** Gibt es im Editor Änderungen, die noch nicht gespeichert sind? */
export function editorGeaendert(s: State = state): boolean {
  return s.editor.text !== s.editor.gespeichert;
}

/**
 * Fragt „Änderungen speichern?“, wenn nötig, und gibt dann true zurück.
 * Solange keine Lektion die Rückfrage erklärt hat ('speicher-rueckfrage'), fragt der Editor nicht.
 */
function frageNach(danach: Danach): boolean {
  if (!editorGeaendert() || !state.freigeschaltet.includes('speicher-rueckfrage')) return false;
  setState({ rueckfrage: danach });
  emit({ type: 'rueckfrage_geoeffnet' });
  return true;
}

/** Wie in Windows: Ein geschlossener Editor fängt beim nächsten Öffnen leer an. */
function schliesseEditor() {
  setState({
    ...ohneFenster('Editor'),
    editor: { text: '', dateiId: null, gespeichert: '' }, speichern: null, rueckfrage: null,
  });
  emit({ type: 'programm_geschlossen', name: 'Editor' });
}

function ladeInEditor(id: string) {
  const n = state.nodes[id];
  if (!n) return;
  const text = n.inhalt ?? '';
  setState({ editor: { text, dateiId: id, gespeichert: text } });
  oeffneFenster('Editor');
  emit({ type: 'geoeffnet', name: n.name });
}

/** Textdatei im Editor öffnen. Ist sie schon offen, kommt der Editor nur nach vorn. */
function oeffneImEditor(id: string) {
  if (state.fenster.Editor && state.editor.dateiId === id) {
    oeffneFenster('Editor');
    emit({ type: 'geoeffnet', name: state.nodes[id].name });
  } else if (!state.fenster.Editor || !frageNach({ art: 'oeffnen', id })) ladeInEditor(id);
}

function machWeiter(d: Danach) {
  if (d.art === 'schliessen') schliesseEditor();
  else ladeInEditor(d.id);
}

/** Antwort auf „Möchtest du die Änderungen speichern?“ */
export function beantworteRueckfrage(antwort: 'speichern' | 'nicht-speichern' | 'abbrechen') {
  const d = state.rueckfrage;
  if (!d) return;
  setState({ rueckfrage: null });
  if (antwort === 'abbrechen') return;
  if (antwort === 'speichern' && !speichereEditor(d)) return; // erst „Speichern unter“, dann geht es weiter
  if (antwort === 'nicht-speichern') setState({ verworfen: true });
  machWeiter(d);
}

// ---------- Editor: Speichern ----------

export function setEditorText(text: string) {
  setState({ editor: { ...state.editor, text } });
}

/** Öffnet „Speichern unter“. Wie Notepad beginnt es bei den Dokumenten. */
export function oeffneSpeichernUnter(danach?: Danach) {
  setState({ speichern: { ort: ROOT.dokumente, danach } });
  emit({ type: 'speichern_dialog_geoeffnet' });
}

export function speichernOrt(id: string) {
  if (!state.speichern || !state.nodes[id] || state.nodes[id].type !== 'folder') return;
  setState({ speichern: { ...state.speichern, ort: id } });
  emit({ type: 'speichern_ort', ort: pathOf(id) });
}

export function speichernAbbrechen() {
  if (!state.speichern) return;
  setState({ speichern: null });
  emit({ type: 'speichern_abgebrochen' });
}

/** Speichert den Editor-Text unter dem Namen im gewählten Ordner. Ohne Endung wird .txt angehängt. */
export function speichereUnter(wunsch: string) {
  const sp = state.speichern;
  const cleaned = wunsch.trim().replace(/[\\/:*?"<>|]/g, '');
  if (!sp || !cleaned) return;
  const name = cleaned.includes('.') ? cleaned : `${cleaned}.txt`;
  const vorhanden = Object.values(state.nodes).find(
    (n) => n.parentId === sp.ort && n.type === 'file' && n.name.toLowerCase() === name.toLowerCase(),
  );
  const node: FsNode = { ...(vorhanden ?? makeNode(name, 'file', sp.ort)), inhalt: state.editor.text };
  const fertig = textFertig();
  setState({
    nodes: { ...state.nodes, [node.id]: node },
    editor: { ...state.editor, dateiId: node.id, gespeichert: state.editor.text },
    speichern: null,
    verworfen: false,
  });
  if (fertig) emit({ type: 'text', text: state.editor.text });
  emit({ type: 'gespeichert', name: node.name, ort: pathOf(sp.ort) });
  if (sp.danach) machWeiter(sp.danach);
}

/**
 * „Speichern“: Hat der Text schon einen Platz, wird dorthin gespeichert (true),
 * sonst kommt „Speichern unter“ (false).
 */
export function speichereEditor(danach?: Danach): boolean {
  if (state.speichern || state.rueckfrage) return false;
  const { dateiId, text } = state.editor;
  const n = dateiId ? state.nodes[dateiId] : undefined;
  if (!n || !n.parentId || n.parentId === ROOT.trash) {
    oeffneSpeichernUnter(danach);
    return false;
  }
  const fertig = textFertig();
  setState({
    verworfen: state.verworfen && !editorGeaendert(),
    nodes: { ...state.nodes, [n.id]: { ...n, inhalt: text } },
    editor: { ...state.editor, gespeichert: text },
  });
  if (fertig) emit({ type: 'text', text });
  emit({ type: 'gespeichert', name: n.name, ort: pathOf(n.parentId) });
  return true;
}

/**
 * Der Editor meldet {type:'text'} erst, wenn man mit Enter (oder durch Speichern) „fertig“ sagt und seit dem
 * letzten Speichern mindestens so viele neue Wörter dastehen. Sonst ginge es mitten im Wort weiter.
 */
export const EDITOR_WOERTER_MIN = 2;
const woerter = (t: string) => t.trim().split(/\s+/).filter((w) => w.length >= 2);

export function textFertig(): boolean {
  const alt = new Set(woerter(state.editor.gespeichert));
  return woerter(state.editor.text).filter((w) => !alt.has(w)).length >= EDITOR_WOERTER_MIN;
}

export function minimizeWindow(name: string) {
  const f = state.fenster[name];
  if (!f || f.minimiert) return;
  patchFenster(name, { minimiert: true });
  emit({ type: 'fenster_minimiert', name });
}

/** Maximieren bzw. wieder auf Normalgröße. */
export function toggleMaximize(name: string) {
  const f = state.fenster[name];
  if (!f) return;
  const max = !f.maximiert;
  patchFenster(name, { maximiert: max }, true);
  emit({ type: max ? 'fenster_maximiert' : 'fenster_wiederhergestellt', name });
}

/** Fenster nach vorn (Klick ins Fenster). Meldet nur, wenn sich etwas ändert. */
export function activateWindow(name: string) {
  const f = state.fenster[name];
  if (!f || f.minimiert || aktivesFenster() === name) return;
  patchFenster(name, {}, true);
  emit({ type: 'fenster_aktiviert', name });
}

/** Klick auf ein Taskleisten-Symbol wie in Windows. */
export function taskbarClick(name: string) {
  const f = state.fenster[name];
  if (!f) openProgram(name);
  else if (f.minimiert) oeffneFenster(name);
  else if (aktivesFenster() === name) minimizeWindow(name);
  else oeffneFenster(name);
}

/** Position/Größe setzen (beim Ziehen). Meldet nichts; siehe windowMoved. */
export function setWindowRect(name: string, r: { x: number; y: number; w: number; h: number }) {
  patchFenster(name, r);
}

/** Ziehen beendet (nur bei spürbarer Bewegung aufrufen). */
export function windowMoved(name: string) {
  emit({ type: 'fenster_verschoben', name });
}

export function openStartmenue() {
  if (state.startmenue) return;
  setState({ startmenue: true });
  emit({ type: 'startmenue_geoeffnet' });
}

export function closeStartmenue() {
  if (!state.startmenue) return;
  setState({ startmenue: false });
  emit({ type: 'startmenue_geschlossen' });
}

export function toggleStartmenue() {
  if (state.startmenue) closeStartmenue();
  else openStartmenue();
}
