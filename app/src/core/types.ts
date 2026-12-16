// Gemeinsame Typen für Desktop, Tutor und Profile.

export type NodeType = 'folder' | 'file';
export type FileIcon = 'image' | 'text' | 'doc' | 'music' | 'other';

export interface FsNode {
  id: string;
  name: string;
  type: NodeType;
  /** Eltern-Ordner; für Dinge im Papierkorb: ROOT.trash */
  parentId: string | null;
  icon?: FileIcon;
  /** Nur im Papierkorb: ursprünglicher Eltern-Ordner */
  deletedFrom?: string;
  /** Textdatei mit Inhalt: Nur solche Dateien öffnet ein Doppelklick im Editor. */
  inhalt?: string;
  /** Name beim Start der Lektion, sobald das Element umbenannt wurde. So bleibt erkennbar, welches es war. */
  urname?: string;
  /** Pfad beim Start der Lektion. Kopien und neu Angelegtes haben keinen. */
  herkunft?: string;
}

export const ROOT = {
  desktop: 'desktop',
  dokumente: 'dokumente',
  bilder: 'bilder',
  musik: 'musik',
  trash: 'trash',
} as const;

export const ROOT_NAMES: Record<string, string> = {
  desktop: 'Desktop',
  dokumente: 'Dokumente',
  bilder: 'Bilder',
  musik: 'Musik',
  trash: 'Papierkorb',
};

export interface Clipboard {
  mode: 'copy' | 'cut';
  ids: string[];
}

export interface Settings {
  /** Zeitfenster für einen Doppelklick in ms (einstellbar, z. B. 500 / 800 / 1200) */
  doppelklickMs: number;
  /** Beschriftungen unter den Symbolen im Kontextmenü („Stützräder“) */
  beschriftungen: boolean;
}

/** Zustand eines offenen Fensters (Schlüssel in State.fenster = Programmname). */
export interface FensterZustand {
  minimiert: boolean;
  maximiert: boolean;
  /** Eigene Position/Größe in px relativ zum Desktop; undefined = Standardplatz des Programms */
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

export interface State {
  nodes: Record<string, FsNode>;
  clipboard: Clipboard | null;
  /** Explorer-Fenster: open == (fenster.Explorer existiert) */
  explorer: { open: boolean; location: string };
  /** Offene Fenster nach Programmname ('Explorer', 'Editor', 'Fotos') */
  fenster: Record<string, FensterZustand>;
  /** Stapelreihenfolge der offenen Fenster, zuletzt = ganz oben */
  fensterStapel: string[];
  /** Startmenü offen? */
  startmenue: boolean;
  /** Element, das gerade umbenannt wird (Eingabefeld sichtbar) */
  renamingId: string | null;
  /** Für diese Lektion freigeschaltete Funktionen (alles andere aus FUNKTIONEN bleibt ausgegraut) */
  freigeschaltet: Funktion[];
  /**
   * Inhalt des Editors und die Datei, unter der er gespeichert ist (null = „Unbenannt“).
   * gespeichert = Text beim letzten Öffnen/Speichern; weicht text davon ab, gibt es ungespeicherte Änderungen.
   */
  editor: { text: string; dateiId: string | null; gespeichert: string };
  /** Fenster „Speichern unter“ offen? ort = Ordner, den es gerade zeigt; danach = was nach dem Speichern weitergeht */
  speichern: { ort: string; danach?: Danach } | null;
  /** Rückfrage „Änderungen speichern?“ offen? Enthält, was nach der Antwort passieren soll. */
  rueckfrage: Danach | null;
  /** Zuletzt wurden Änderungen mit „Nicht speichern“ verworfen und seitdem nichts Neues gespeichert */
  verworfen: boolean;
  /** Zuletzt neu angelegtes Element – bleibt Ziel für „Zeig mir, wo“, auch wenn es falsch benannt wurde */
  neuId: string | null;
  /** Markierte Elemente im Explorer */
  selectedIds: string[];
  /** Zuletzt wurde etwas gezogen, aber nicht auf einem Ordner losgelassen */
  zugDaneben: boolean;
  settings: Settings;
}

/** Was der Editor nach der Rückfrage „Änderungen speichern?“ tun soll. */
export type Danach = { art: 'schliessen' } | { art: 'oeffnen'; id: string };

/** Ereignisse, die der Desktop meldet und der Tutor auswertet. */
export type TutorEvent =
  | { type: 'kontextmenue_geoeffnet'; ziel: 'hintergrund' | 'element' | 'desktop'; name?: string }
  | { type: 'untermenue_geoeffnet'; name: 'neu' }
  | { type: 'menue_geschlossen' }
  | { type: 'ordner_erstellt'; name: string }
  | { type: 'umbenannt'; alt: string; name: string }
  | { type: 'kopiert'; name: string }
  | { type: 'ausgeschnitten'; name: string }
  | { type: 'eingefuegt'; name: string }
  /** Mit der Maus auf einen Ordner gezogen; ziel = Name des Ordners */
  | { type: 'verschoben'; name: string; ziel: string }
  | { type: 'geloescht'; name: string }
  | { type: 'wiederhergestellt'; name: string }
  | { type: 'navigiert'; ort: string }
  | { type: 'geoeffnet'; name: string }
  | { type: 'explorer_geoeffnet' }
  | { type: 'explorer_geschlossen' }
  // --- Übungsflächen (Quest 0–2): Maus- und Tastaturspiele ---
  /** Zeiger wurde bewegt (gedrosselt, höchstens ~5×/s melden) */
  | { type: 'zeiger_bewegt' }
  /** Zeiger zeigt auf ein benanntes Ding (Hover-Beginn). Auch für die Windows-Tour (Quest 3). */
  | { type: 'gezeigt'; name: string }
  | { type: 'geklickt'; name: string }
  | { type: 'doppelgeklickt'; name: string }
  | { type: 'rechtsgeklickt'; name: string }
  /** Etwas wurde per Ziehen abgelegt; ziel = wohin */
  | { type: 'abgelegt'; name: string; ziel: string }
  | { type: 'gescrollt' }
  /** Taste gedrückt; taste = KeyboardEvent.key, z. B. 'a', 'A', ' ', 'Enter', 'Backspace', 'Shift' */
  | { type: 'taste'; taste: string }
  /** Aktueller Text in einem Tipp-Spiel */
  | { type: 'text'; text: string }
  /** Zählerstand eines Spiels, z. B. 3 von 5 Ballons. Bedingung {fortschritt: n} prüft wert >= n. */
  | { type: 'spiel_fortschritt'; wert: number }
  // --- Windows (Quest 3): Startmenü und Fenster ---
  | { type: 'startmenue_geoeffnet' }
  | { type: 'startmenue_geschlossen' }
  /** name = Programmname, z. B. 'Editor', 'Fotos', 'Explorer' */
  | { type: 'programm_geoeffnet'; name: string }
  | { type: 'programm_geschlossen'; name: string }
  | { type: 'fenster_minimiert'; name: string }
  | { type: 'fenster_maximiert'; name: string }
  | { type: 'fenster_wiederhergestellt'; name: string }
  | { type: 'fenster_aktiviert'; name: string }
  | { type: 'fenster_verschoben'; name: string }
  // Editor: Datei-Menü und Speichern (Quest 4)
  | { type: 'editor_menue_geoeffnet' }
  | { type: 'speichern_dialog_geoeffnet' }
  /** Im Fenster „Speichern unter“ einen Ordner gewählt; ort = Pfad, z. B. 'Bilder/Ausstellung' */
  | { type: 'speichern_ort'; ort: string }
  /** Datei gespeichert; ort = Pfad des Ordners */
  | { type: 'gespeichert'; name: string; ort: string }
  | { type: 'speichern_abgebrochen' }
  /** „Möchtest du die Änderungen speichern?“ ist aufgegangen */
  | { type: 'rueckfrage_geoeffnet' };

export type EventType = TutorEvent['type'];

// ---------- Lektionen ----------

/** Ein Text, den Ilona oder Klaus sagen. Alle Texte duzen. `{name}` wird durch den Namen ersetzt. */
export type Text = string;

/** Feste Rollen: Ilona erklärt, hilft und gibt Tipps. Klaus lernt mit, fragt und freut sich. */
export type Sprecher = 'ilona' | 'klaus';

export type Bedingung =
  | { ereignis: EventType; name?: string; ziel?: 'hintergrund' | 'element' | 'desktop'; ort?: string }
  | { existiert: string; typ?: NodeType }
  | { fehlt: string }
  | { imPapierkorb: string }
  | { ort: string }
  /** Das Fenster „Speichern unter“ zeigt gerade diesen Ordner */
  | { speichernOrt: string }
  /** Der Editor ist zu, und es ging nichts verloren (nicht mit „Nicht speichern“ geschlossen) */
  | { editorGespeichertUndZu: true }
  /** Das Namensfeld dieser Datei ist offen, oder sie hat schon einen anderen Namen (Angabe: ursprünglicher Name) */
  | { wirdUmbenannt: string }
  /** Die Datei mit diesem ursprünglichen Namen liegt jetzt unter diesem Pfad (Groß und klein ist egal, wie in Windows) */
  | { umbenannt: string; zu: string }
  | { fortschritt: number }
  /** Programm ist offen (Fenster existiert, egal ob minimiert) */
  | { programmOffen: string }
  /** Fenster in diesem Zustand: aktiv = ganz vorn, normal = zu sehen und nicht maximiert */
  | { fenster: string; zustand: 'aktiv' | 'sichtbar' | 'minimiert' | 'gross' | 'normal' }
  /** Diese Datei (Pfad beim Start) wurde kopiert und liegt in der Zwischenablage */
  | { inAblage: string }
  /** In diesem Ordner (Pfad) liegt ein neu angelegter Ordner */
  | { neuerOrdner: string }
  /** Alles, was in diesem Ordner (Pfad) liegt, ist markiert */
  | { allesMarkiert: string }
  /** Diese Dateien (Pfade beim Start) liegen jetzt in diesem Ordner, egal auf welchem Weg */
  | { verschoben: string[]; nach: string }
  | { alle: Bedingung[] }
  | { eines: Bedingung[] };

/** Funktionen, die erst eine Lektion erklären muss, bevor sie benutzbar sind. */
export type Funktion = 'endgueltig-loeschen' | 'speicher-rueckfrage';

export interface Schritt {
  sprecher: Sprecher;
  text: Text;
  /** Hilfe-Stufe 1 */
  tipp: Text;
  /**
   * data-tutor-Ziele für Hilfe-Stufe 2/3 (Hervorheben, zeigende Hand).
   * Es wird das ERSTE Ziel genommen, das gerade im DOM existiert.
   */
  ziel?: string[];
  /** Optionaler Einwurf einer anderen Figur, der VOR dem Schritttext gezeigt wird. */
  einwurf?: { sprecher: Sprecher; text: Text };
  /** Wann ist der Schritt geschafft? */
  bis: Bedingung;
  /**
   * Normalerweise passt der Tutor auf, dass man im Ordner bleibt, in dem der Schritt begann
   * (siehe „Abweg“ in LessonView). true schaltet das für diesen Schritt ab.
   */
  ortEgal?: boolean;
  /** Diese Programme müssen offen sein (auch minimiert). Sonst führt ein „Hoppla!“ zurück (siehe tutor/fehlt.ts). */
  fenster?: string[];
  /** Diese Programme müssen offen und zu sehen sein */
  sichtbar?: string[];
  /** Diese Datei (Pfad beim Start) muss kopiert in der Zwischenablage liegen */
  ablage?: string;
}

/** Übungsflächen für Quest 0–2 (keine Windows-Optik). Umsetzung in src/buehnen/. */
export type SpielId =
  | 'zeiger'        // Q0: Maus bewegen
  | 'zeigen'        // Q0: auf Bilder zeigen
  | 'klicken'       // Q0: Ballons klicken
  | 'doppelklick'   // Q1: Pakete öffnen
  | 'rechtsklick'   // Q1: Bild ausmalen über Rechtsklick-Menü
  | 'ziehen'        // Q1: Fotos in Kisten ziehen
  | 'mausrad'       // Q1: Bildergeschichte scrollen
  | 'tasten'        // Q2: Taste drücken → großer Buchstabe
  | 'name'          // Q2: eigenen Namen tippen
  | 'radiergummi'   // Q2: Rücktaste und Leertaste
  | 'grossschreiben'; // Q2: Umschalt + Wort + Enter

export type Buehne =
  | { typ: 'desktop' }
  | { typ: 'spiel'; spiel: SpielId; optionen?: Record<string, unknown> };

export interface Lektion {
  id: string;
  station: string;
  titel: string;
  /** Wo geübt wird. Standard: der simulierte Windows-Desktop. */
  buehne?: Buehne;
  /**
   * Für Menschen, die noch nicht klicken können (Quest 0): Intro, Einwürfe und
   * Erfolgstexte gehen ohne Klick weiter (nach dem Vorlesen bzw. nach einigen Sekunden),
   * und Vorlesen ist immer an.
   */
  ohneKlick?: boolean;
  /** „Das kannst du jetzt: …“ für den Lernpass */
  kannJetzt: Text;
  /** Satz am Ende, der neugierig auf die nächste Aufgabe macht */
  ueberleitung?: { sprecher: Sprecher; text: Text };
  beschreibung: Text;
  start: {
    /** Pfad, den der Explorer zu Beginn zeigt, z. B. 'Dokumente' (bei Spielen egal) */
    ort: string;
    explorerOffen: boolean;
    /**
     * Funktionen, die erst nach ihrer Erklärung benutzbar sind, stehen ausgegraut im Menü.
     * Hier schaltet eine Lektion sie frei, z. B. ['endgueltig-loeschen'].
     */
    freigeschaltet?: Funktion[];
    /** Pfade; Ordner enden mit '/', z. B. 'Bilder/Ausstellung/' */
    pfade: string[];
    /** Inhalt von Textdateien aus pfade (Pfad → Text). Nur Dateien mit Inhalt lassen sich im Editor öffnen. */
    inhalte?: Record<string, string>;
    /** Dinge, die schon im Papierkorb liegen */
    papierkorb?: { name: string; herkunft: string }[];
  };
  intro: { sprecher: Sprecher; text: Text }[];
  schritte: Schritt[];
  /**
   * Dateien und Ordner (Pfade), die während der ganzen Lektion an ihrem Platz bleiben müssen. Äußere Ordner zuerst.
   * Werden sie gelöscht, umbenannt oder verschoben, führt ein „Hoppla!“ zurück (siehe tutor/fehlt.ts).
   */
  bleibt?: string[];
  /**
   * Ist das erfüllt, ist die Lektion sofort fertig (auch wenn Schritte übersprungen wurden).
   * Weglassen, wenn die Lektion erst mit dem letzten Schritt enden soll (z. B. eine Tour).
   */
  ziel?: Bedingung;
  erfolg: { sprecher: Sprecher; text: Text }[];
}

// ---------- Quests ----------

export interface Quest {
  id: string;
  nummer: number;
  titel: string;
  /** Name der Station, z. B. „Die Maus“ */
  station: string;
  /** Kurze Szene am Anfang der Quest (2–3 Sätze, Ilona und Klaus) */
  anfang: { sprecher: Sprecher; text: Text }[];
  /** Kleine Feier am Ende */
  ende: { sprecher: Sprecher; text: Text }[];
  /** Lektions-IDs in empfohlener Reihenfolge */
  lektionen: string[];
  /** Stück für die Ausstellungswand */
  belohnung: { titel: string; beschreibung: Text; symbol: string };
}
