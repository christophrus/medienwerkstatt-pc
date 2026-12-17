# Architektur des Prototyps

Web-App mit Vite, React 18 und TypeScript (strict). Der Build erzeugt **eine einzige `dist/index.html`**, die per Doppelklick über `file://` in Chrome läuft. Deshalb gilt: keine Netzwerkanfragen, kein `fetch` von Dateien, Bilder per `import` (werden eingebettet), kein Router.

## Ordner und Zuständigkeiten

| Ordner | Inhalt |
|---|---|
| `src/core/` | **Gemeinsamer Kern.** Typen, Zustand + virtuelles Dateisystem (`store.ts`), Bedingungen (`conditions.ts`), Lektionen (`lessons.ts`). Nur nach Absprache ändern. |
| `src/desktop/` | Simulierter Windows-11-Desktop. Default-Export `Desktop` aus `src/desktop/Desktop.tsx`. |
| `src/tutor/`, `src/profile/`, `src/App.tsx` | Lektions-Ablauf, Begleitfiguren Ilona und Klaus, Profile, Startmenü der App. |
| `src/main.tsx` | Einstieg. `?nur=desktop` zeigt nur den Desktop mit Beispieldateien. |

## Zustand (`src/core/store.ts`)

- `useStore(s => s.xyz)` liest Zustand in React. Selektor muss ein vorhandenes Teilobjekt liefern, keine neu gebauten Arrays (sonst Endlosschleife). Für Listen: `useStore(s => s.nodes)` und dann `childrenOf(id)` im Render.
- Aktionen: `navigate`, `navigateUp`, `openExplorer`, `closeExplorer`, `select`, `createFolder`, `createTextFile`, `startRename`, `cancelRename`, `rename`, `copy`, `cut`, `paste`, `remove` (→ Papierkorb), `restore`, `purge`, `open` (Doppelklick), Fenster/Startmenü: `openProgram`, `closeProgram`, `minimizeWindow`, `toggleMaximize`, `activateWindow`, `taskbarClick`, `setWindowRect`, `windowMoved`, `openStartmenue`, `closeStartmenue`, `toggleStartmenue`, `setSettings`, `loadLesson`, `loadDefaultFs`.
- Hilfen: `childrenOf`, `pathOf`, `findByPath`, `getState`, `programmIstOffen(name)`, `aktivesFenster()`.
- Fenster-Zustand: `state.fenster[Programmname]` (`minimiert`, `maximiert`, optional `x/y/w/h`), `state.fensterStapel` (zuletzt = oben), `state.startmenue`. `state.explorer.open` gilt weiter und ist gleich `fenster.Explorer` vorhanden. Programmnamen: `Explorer`, `Editor`, `Fotos`.
- Die Aktionen melden ihre Ereignisse selbst. **Der Desktop muss nur diese Ereignisse zusätzlich selbst melden** (mit `emit`):
  - `{type:'kontextmenue_geoeffnet', ziel:'hintergrund'}` – Rechtsklick auf freie Fläche im Explorer
  - `{type:'kontextmenue_geoeffnet', ziel:'element', name}` – Rechtsklick auf eine Datei/einen Ordner
  - `{type:'kontextmenue_geoeffnet', ziel:'desktop'}` – Rechtsklick auf den Desktop-Hintergrund
  - `{type:'untermenue_geoeffnet', name:'neu'}` – Untermenü „Neu“ geht auf
  - `{type:'menue_geschlossen'}` – Kontextmenü schließt ohne Auswahl
- `settings.doppelklickMs`: Zeitfenster für Doppelklicks; der Desktop erkennt Doppelklicks selbst (nicht `onDoubleClick`), damit die Zeit einstellbar ist.
- `settings.beschriftungen`: Wenn `true`, stehen unter den Symbolen in der oberen Reihe des Kontextmenüs kleine Beschriftungen.

## data-tutor-Vertrag

Der Tutor findet Elemente über `document.querySelector('[data-tutor="…"]')`, um sie hervorzuheben oder mit der Hand darauf zu zeigen. Der Desktop setzt diese Attribute:

| data-tutor | Element |
|---|---|
| `hintergrund` | freie Fläche im Inhaltsbereich des Explorers |
| `element:<Name>` | Datei/Ordner im Inhaltsbereich, z. B. `element:Sommerfest.jpg`; `element:neu` ist der zuletzt angelegte Ordner, egal wie er inzwischen heißt |
| `umbenennen-feld` | Eingabefeld beim Umbenennen |
| `menue:ausschneiden`, `menue:kopieren`, `menue:umbenennen`, `menue:loeschen` | Symbole oben im Kontextmenü einer Datei |
| `menue:oeffnen` | „Öffnen“ im Kontextmenü einer Datei |
| `menue:neu`, `menue:neu-ordner`, `menue:neu-textdokument`, `menue:einfuegen` | Kontextmenü des Hintergrunds |
| `menue:wiederherstellen`, `menue:endgueltig-loeschen` | Kontextmenü im Papierkorb |
| `seitenleiste:<Name>` | Einträge links im Explorer: Desktop, Dokumente, Bilder, Musik, Papierkorb |
| `desktop:Explorer`, `desktop:Papierkorb` | Symbole auf dem Desktop |
| `taskleiste:<Programm>` | Symbol in der Taskleiste: `taskleiste:Explorer`, `taskleiste:Editor`, `taskleiste:Fotos` (`taskleiste:explorer` bleibt als Alias) |
| `taskleiste`, `startknopf`, `uhr` | Taskleiste (ganze Leiste), Startknopf, Uhr |
| `hintergrundbild` | freie Desktop-Fläche hinter Symbolen und Fenstern |
| `startmenue`, `startmenue:Explorer`, `startmenue:Editor`, `startmenue:Fotos`, `startmenue:einaus` | Startmenü, seine Kacheln, Ein/Aus-Knopf |
| `fenster:<Programm>`, `titelleiste:<Programm>` | Fenster bzw. Titelleiste (zum Verschieben) |
| `fenster-minimieren:<Programm>`, `fenster-maximieren:<Programm>`, `fenster-schliessen:<Programm>` | Knöpfe oben rechts (`explorer-schliessen` bleibt als Alias für den Explorer) |
| `editor-textfeld`, `fotos-galerie`, `foto:<Titel>` | Inhalt von Editor und Fotos |
| `explorer-zurueck`, `explorer-hoch` | Navigationsknöpfe |
| `editor-menue:datei`, `menue:speichern`, `menue:speichern-unter` | Datei-Menü des Editors |
| `rueckfrage:speichern`, `rueckfrage:nicht-speichern`, `rueckfrage:abbrechen` | Rückfrage „Möchtest du die Änderungen speichern?“ |
| `speichern-fenster`, `speichern-seitenleiste:<Name>`, `speichern-ordner:<Name>`, `speichern-hoch`, `speichern-adresse`, `speichern-name-leer` / `speichern-name` (leer / ausgefüllt), `speichern-ok`, `speichern-abbrechen` | Fenster „Speichern unter“ |
| `explorer-seitenleiste`, `explorer-adresse`, `explorer-status` | Teile des Explorers (melden `gezeigt` mit demselben Namen; der Inhaltsbereich `hintergrund` meldet `gezeigt` als `explorer-inhalt`) |

## Lektionen

Format siehe `Lektion` in `src/core/types.ts`. Ein Schritt ist geschafft, wenn `erfuellt(schritt.bis, getState(), ereignis)` wahr ist. Nach jedem Ereignis wird außerdem `lektion.ziel` geprüft: Ist das Ziel schon erreicht, ist die Lektion fertig (auch wenn Schritte übersprungen wurden).

**Freischalten:** Funktionen, die noch keine Lektion erklärt hat, stehen ausgegraut im Menü (Typ `Funktion` in `types.ts`, derzeit `endgueltig-loeschen` und `speicher-rueckfrage`; ohne letztere schließt der Editor ohne Rückfrage). Eine Lektion schaltet sie mit `start.freigeschaltet: ['endgueltig-loeschen']` frei; der Store hält das in `state.freigeschaltet`.

**Abweg:** In welchem Ordner ein Schritt spielt, ergibt sich aus der Lektion (`heimOrt` in `LessonView`: letzter früherer Schritt mit `ort`, sonst `start.ort`). Ist der Explorer woanders, minimiert oder zu, zeigt das Panel „Hoppla!“ mit dem Rückweg und `Hinweis` zeigt mit der Hand darauf. Ausgenommen sind Schritte, deren `bis` eine `ort`-Bedingung enthält, Schritte mit `ortEgal: true` und Schritte, bevor die Lektion den Explorer geöffnet hat.

**Ist noch alles da?** `src/tutor/fehlt.ts` prüft das für alle Desktop-Lektionen gemeinsam. Eine Lektion gibt nur an, was sie braucht:
- `Lektion.bleibt: ['Bilder/Ausstellung', …]`: Dateien und Ordner, die nicht gelöscht, umbenannt oder verschoben sein dürfen (äußere Ordner zuerst). Welche gemeint sind, bleibt über `FsNode.herkunft` (Pfad beim Start) erkennbar.
- `Schritt.ablage: 'Bilder/Sommerfest.jpg'`: muss kopiert (nicht ausgeschnitten) in der Zwischenablage liegen.
- `Schritt.fenster` / `Schritt.sichtbar: ['Editor']`: Programme müssen offen bzw. offen und zu sehen sein.

Fehlt etwas, nennt das „Hoppla!“ immer nur den nächsten Handgriff. Beim Anlegen eines Ordners (`{ neuerOrdner }`, `{ existiert, typ: 'folder' }`) wird ohne weitere Angaben geprüft.

**Bedingungen:** Wo es geht, Zustände statt Ereignisse nehmen (`{ programmOffen }`, `{ fenster, zustand }`, `{ inAblage }`, `{ neuerOrdner }`, `{ existiert }`). Ereignisse aus der kurzen „Gut gemacht!“-Pause gehen sonst verloren. Den Zählerstand der Übungen (`fortschritt`) merkt sich `LessonView`. Ein `ziel` beendet die Lektion sofort, deshalb nur setzen, wenn es nicht aus Versehen erreichbar ist.

Für Schritte, die den Editor brauchen, prüft `src/tutor/abweg.ts` zusätzlich: Editor zu, Fenster „Speichern unter“ zu oder am falschen Ort, Datei im falschen Ordner gespeichert, nichts mehr zu speichern. Der Zielordner kommt aus `bis` (`{ speichernOrt }` oder `{ ereignis: 'gespeichert', ort }`). Beim Schritt mit `{ editorGespeichertUndZu: true }` führen alle Umwege (auch „Nicht speichern“, `state.verworfen`) zurück zum X und zur Rückfrage, damit der Editor danach sicher zu ist. Beim Umbenennen (`{ wirdUmbenannt }`, `{ umbenannt, zu }`) fängt `umbenennAbweg` ab: vertippt, Namensfeld zu, anderes Foto erwischt, Foto gelöscht. Welche Datei gemeint ist, bleibt über `FsNode.urname` auch nach dem Umbenennen erkennbar. `{ eines: [...] }` ist erfüllt, sobald eine der Bedingungen zutrifft.

**Ziehen und Markieren** (`src/desktop/useZiehen.ts`): Elemente lassen sich auf alles ziehen, was `data-ablage=<Ordner-Id>` trägt (Ordner, Seitenleiste, Papierkorb). Ziehen verschiebt immer. Ein Rahmen ab einer weißen Stelle markiert mehrere Elemente (`state.selectedIds`), Menü und Entf-Taste gelten dann für alle. Gezogen wird erst ab 10 px Bewegung, und wer auf dem Element selbst loslässt, hat nur geklickt. Bedingungen: `{ allesMarkiert: Ordner }`, `{ verschoben: [Startpfade], nach: Ordner }`. `state.zugDaneben` merkt sich, dass zuletzt neben einem Ordner losgelassen wurde (für das „Hoppla!“).

**Vorlesen** (`src/tutor/speech.ts`): `sprich()` spielt eine Aufnahme aus `src/stimmen/` ab, wenn es für Figur und Text eine gibt (`aufnahmen.ts`), sonst spricht die Browser-Stimme. Welche Texte eine Station braucht, sammelt `src/core/sprechtexte.ts`; neue gesprochene Textarten dort ergänzen. Der Name aus `{name}` kommt in Aufnahmen nicht vor.

## Fenster, Startmenü und gemeldete Ereignisse (Quest 3)

Fenster (Explorer, Editor, Fotos) laufen über `WindowFrame` (`src/desktop/WindowFrame.tsx`): Minimieren, Maximieren/Wiederherstellen, Schließen, Verschieben an der Titelleiste (im Desktop-Bereich gehalten), Stapelreihenfolge per Klick. Die Taskleiste verhält sich wie in Windows: minimiert → zurückholen, offen aber nicht aktiv → nach vorn, aktiv → minimieren.

Ereignisse (name = Programmname):
- `startmenue_geoeffnet` / `startmenue_geschlossen`
- `programm_geoeffnet` (nur beim Neuöffnen) / `programm_geschlossen`; der Explorer meldet zusätzlich weiter `explorer_geoeffnet` / `explorer_geschlossen`
- `fenster_minimiert`, `fenster_maximiert`, `fenster_wiederhergestellt` (aus Minimiert oder aus Maximiert), `fenster_aktiviert` (nach vorn geholt; beim Zurückholen aus Minimiert kommt erst `wiederhergestellt`, dann `aktiviert`)
- `fenster_verschoben`: erst beim Loslassen und nur bei mindestens 8 px Bewegung
- `gezeigt` (einmal pro Betreten): `startknopf`, `taskleiste`, `uhr`, `desktop-symbol` (Explorer- oder Papierkorb-Symbol), `papierkorb`, `hintergrundbild`
- Speichern (Editor): `editor_menue_geoeffnet`, `speichern_dialog_geoeffnet`, `speichern_ort` (ort = Pfad des gewählten Ordners), `gespeichert` (name, ort), `speichern_abgebrochen`, `rueckfrage_geoeffnet`. Bedingungen können mit `{ ereignis, ort }` auf den Ordner prüfen. Der Editor-Text liegt im Store (`state.editor`), „Speichern unter“ in `state.speichern`; Schließen des Editors leert ihn. Dateien mit `inhalt` (Lektion: `start.inhalte`) öffnet ein Doppelklick im Editor; Dateien ohne Inhalt melden nur `geoeffnet`. Weicht `editor.text` von `editor.gespeichert` ab, steht ein `*` im Titel.
- `text` aus dem Editor: erst wenn mit Enter abgeschlossen wird und seit dem letzten Speichern mindestens 2 neue Wörter dastehen (`EDITOR_WOERTER_MIN`); Speichern zählt wie Enter
