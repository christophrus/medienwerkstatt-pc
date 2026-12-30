# Konzept: PC-Grundlagen spielerisch lernen

Arbeitstitel: **„PC-Werkstatt“**
Zielgruppe: Teilnehmende einer Medienwerkstatt, die in Ruhe und ohne Druck den Umgang mit dem PC lernen möchten

---

## 1. Die Idee in einem Satz

Die Teilnehmenden bearbeiten kleine, klar umrissene Aufgaben („Erstelle einen Ordner namens *Urlaub*“) in einer **geschützten Übungsumgebung**, in der nichts kaputtgehen kann. Die Software prüft automatisch, ob die Aufgabe geschafft ist, und gibt freundliches, ermutigendes Feedback.

## 2. Leitprinzipien (aus der Zielgruppe abgeleitet)

Menschen lernen unterschiedlich. Die Software nimmt Rücksicht darauf, was beim Lernen hilft. Daraus folgen Designregeln, die über übliche Lernsoftware hinausgehen:

| Bedürfnis | Konsequenz im Design |
|---|---|
| Ermutigung statt Bewertung | **Keine Fehler-Sounds, keine roten Kreuze, kein „Falsch!“.** Stattdessen: „Noch nicht ganz – schau mal hier“. Kein Zeitdruck, kein Punktabzug. |
| Überschaubare Schritte | **Ein Schritt pro Bildschirm.** Kurze Lektionen (3–5 Minuten). Jederzeit pausieren, später weitermachen. |
| Gefahrlos ausprobieren können | **Sandbox-Versprechen sichtbar machen:** „Hier kannst du nichts kaputt machen.“ Reset-Knopf, der alles wieder herstellt. |
| Eigenes Tempo, auch je nach Tagesform | **Selbstbestimmtes Tempo**, Lektionen beliebig wiederholbar, „Heute nur was Leichtes“-Modus. |
| Ruhige Umgebung | Ruhige Farben, keine blinkenden Animationen, Ton optional und standardmäßig leise. |
| Leicht verständliche Texte | **Leichte Sprache**, große Schrift, Vorlesefunktion, Bilder/Animationen statt Textwüsten. |
| Selbst bestimmen | Man entscheidet selbst: Hilfe anzeigen? Schritt überspringen? Pause? |

**Motivation ohne Druck:** Statt Highscores und Ranglisten → persönliche Sammlung (Abzeichen/„Stempel“ im Lernpass), sichtbarer Fortschritt („Du kannst jetzt 7 Dinge, die du letzte Woche noch nicht konntest“). Kein Vergleich mit anderen.

## 3. Übungsumgebung: simulierter Desktop (Entscheidung)

**Entschieden:** Die Software arbeitet **ausschließlich mit einem simulierten Desktop**. Es gibt keine Übungen im echten Windows-Explorer und keine Windows Sandbox.

Ein nachgebauter, vereinfachter Windows-artiger Desktop im Browser: Explorer-Fenster, Papierkorb, Rechtsklick-Menüs, Drag & Drop, ein virtuelles Dateisystem.

- ✅ 100 % sicher, kann nichts beschädigen, sofortiger Reset
- ✅ Jede Aktion ist nachvollziehbar → präzise, schrittgenaue Hilfe („Du hast *links* geklickt – probier mal *rechts*“)
- ✅ Läuft auf jedem Rechner, unabhängig von Windows-Edition, Hardware und IT
- ✅ Schwierigkeit dosierbar (erst nur 3 Ordner, später realistischer)
- ⚠️ Nicht 1:1 echtes Windows → Transfer-Lücke. Gegenmaßnahmen:
  - Der simulierte Desktop orientiert sich **optisch und im Verhalten eng an Windows 11** (gleiche Symbole, gleiche Begriffe, gleiche Menüs: „Neu → Ordner“, „Umbenennen“, „Kopieren“).
  - Lektionen werden schrittweise realistischer („Stützräder abbauen“): erst große Schaltflächen und wenige Dateien, später ein Desktop, der wie der echte aussieht.
  - Der Transfer in den echten Explorer passiert **begleitet durch Betreuer\*innen** im Werkstatt-Alltag (z. B. eine ausdruckbare „Jetzt am echten PC“-Karte pro Station).

### Rahmenbedingungen
- **Keine Administratorrechte** auf den Werkstatt-PCs, Mitwirkung der IT ungewiss → die Software muss **ohne Installation und ohne Admin-Rechte** laufen.
- **Hardware gemischt / unklar** → keine Abhängigkeit von Windows-Edition, Virtualisierung o. Ä. Ein normaler, aktueller Browser muss genügen.
- **Einsatz nur in der Werkstatt** → Daten bleiben lokal auf dem Werkstatt-PC, kein Server, keine Synchronisation nötig.

### Verworfene Alternativen
- **Windows Sandbox:** braucht Windows Pro, aktivierte Virtualisierung und einmalig die IT; Hilfe nur ergebnisbasiert. Das Prüfskript [sandbox/Check-SandboxSupport.bat](../sandbox/Check-SandboxSupport.bat) bleibt als Werkzeug erhalten, falls die Frage später neu aufkommt.
- **Übungsordner im echten Explorer:** keine Garantie, dass außerhalb des Übungsordners nichts verändert wird; braucht zusätzliche Technik (portable `.exe`, Skripte oder File System Access API), die von der IT gesperrt sein könnte.

## 4. Lernpfad und Questsystem

### 4.1 Grundsatz: ganz vorne anfangen
Manche Teilnehmende haben noch nie an einem PC gesessen. Der Lernpfad setzt deshalb **nichts** voraus: nicht klicken, nicht tippen, nicht lesen können. Die ersten Stationen sind verspielt und sehen noch nicht wie Windows aus. Von Station zu Station wird es Windows-ähnlicher, bis ab Station 3 alles aussieht wie am echten PC („Stützräder abbauen“).

### 4.2 Die Rahmengeschichte: „Die Ausstellung“
Die Werkstatt plant eine **Fotoausstellung vom Sommerfest**. Klaus soll mithelfen, hat aber noch nie mit einem Computer gearbeitet. Ilona zeigt ihm (und uns) alles Schritt für Schritt. Jede Station ist eine **Quest**, die die Ausstellung ein Stück weiterbringt:

| Quest | Station | Worum es geht | Was dabei für die Ausstellung entsteht |
|---|---|---|---|
| 0 „Hallo, Computer!“ | Erste Schritte | Maus bewegen, zeigen, klicken | Der leere Ausstellungsraum geht auf, das Licht geht an |
| 1 „Klaus' Fundkiste“ | Die Maus | Doppelklick, Rechtsklick, Ziehen, Mausrad | Die Fotos sind ausgepackt und sortiert |
| 2 „Ein Schild für die Ausstellung“ | Die Tastatur | Tasten, eigener Name, Korrigieren, Großbuchstaben | Ein Namensschild mit dem eigenen Namen hängt an der Wand |
| 3 „Unterwegs in Windows“ | Windows 11 kennenlernen | Desktop, Startmenü, Fenster öffnen/schließen/wechseln | Das Einladungsplakat ist fertig |
| 4 „Die Fotos kommen an ihren Platz“ | Ordner & Dateien | Explorer kennenlernen, Ordner erstellen, speichern, kopieren, mit der Maus verschieben, löschen/zurückholen | Die Ausstellung wird eröffnet (Ilona und Klaus jubeln) |
| später 5 | Medienwerkstatt-Praxis | Fotos vom Handy, USB-Stick, Projektordner | eigene Ausstellung der Teilnehmenden |

### 4.3 Wie die Quests die Einheiten verbinden
- **Der Weg:** Die Übersicht ist ein gezeichneter Weg mit Haltestellen (Quests) und kleinen Steinen (Aufgaben). Erledigtes bekommt einen Stempel, die nächste Aufgabe ist sanft markiert. Alles bleibt frei wählbar, nichts ist gesperrt. Der Weg ist nur eine **Empfehlung**.
- **Weitermachen mit einem Klick:** Nach dem Öffnen des Profils begrüßt die Begleitfigur und sagt, wo man zuletzt war („Letztes Mal hast du Klaus beim Doppelklick geholfen.“). Ein großer Knopf **„Weitermachen“** startet direkt die nächste Aufgabe. Beim allerersten Start heißt er **„Los geht’s“**.
- **Überleitungen:** Ein Satz von Klaus macht neugierig auf die nächste Aufgabe („Klaus hat in seiner Kiste etwas gefunden, das sich nur mit einem *Doppel*klick öffnen lässt …“). Innerhalb einer Station wird er erst **zu Beginn der nächsten Aufgabe** gesprochen, wenn deren Übungsfläche schon zu sehen ist – sonst redet Klaus über Dinge, die man noch nicht sieht. Zwischen zwei Stationen steht er am Ende als Ausblick. Nach jeder Aufgabe geht es mit **„Weiter“** direkt in die nächste Aufgabe, ohne Umweg über die Übersicht. „Pause“ ist immer gleichwertig daneben.
- **Quest-Anfang und -Ende:** Jede Quest beginnt mit einer kurzen Szene (Ilona und Klaus, 2–3 Sätze: Was haben wir vor?) und endet mit einer kleinen Feier. Das neue Stück der Ausstellung erscheint an der **Ausstellungswand**, die sich über den ganzen Lernpfad füllt.
- **Lernpass:** Jede Aufgabe gibt einen Stempel, mit dem Satz „Das kannst du jetzt: …“.
- **Kein Druck:** keine Punkte, keine Zeit, keine Ranglisten, keine Leben. Wiederholen ist jederzeit möglich und wird nicht anders bewertet.

### 4.4 Die Aufgaben im Einzelnen

**Quest 0 – Erste Schritte** (Vorlesen ist hier immer an; es wird nichts angeklickt, bis Klicken gelernt ist)
1. *Der Zeiger:* „Beweg mal die Maus.“ Sobald sich der Zeiger bewegt, reagiert Ilona. Kein Knopf, kein Klick.
2. *Zeigen:* Mit dem Zeiger auf große Bilder zeigen, sie wackeln oder leuchten. Tipp: Maus liegt flach, bei Platzmangel anheben und neu aufsetzen.
3. *Klicken:* Große Ballons anklicken, die Ziele werden langsam kleiner. Fehlklicks haben keine Folgen.

**Quest 1 – Die Maus**
1. *Doppelklick:* Geschenkpakete öffnen (Tempo einstellbar).
2. *Rechtsklick, das geheime Menü:* Ein Bild ausmalen, die Farben stehen im Rechtsklick-Menü.
3. *Ziehen und Ablegen:* Fotos in die richtigen Kisten legen.
4. *Mausrad:* Durch eine lange Bildergeschichte scrollen.

**Quest 2 – Die Tastatur**
1. *Tasten entdecken:* Eine Taste drücken, der Buchstabe erscheint groß.
2. *Mein Name:* Die Buchstaben des eigenen Namens nacheinander finden.
3. *Der Radiergummi:* Mit der Rücktaste falsche Buchstaben entfernen, Leertaste für Abstände.
4. *Große Buchstaben:* Umschalttaste gedrückt halten, ein Wort für das Schild tippen, Enter.

**Quest 3 – Windows 11 kennenlernen** (ab hier sieht alles aus wie Windows)
1. *Entdeckungstour:* Auf Desktop, Symbole, Taskleiste, Startknopf und Uhr zeigen, die Figur erklärt.
2. *Ein Programm öffnen und schließen:* über das Startmenü öffnen, mit ✕ schließen.
3. *Fenster klein und groß:* minimieren, über die Taskleiste zurückholen, maximieren.
4. *Zwei Fenster:* zwischen zwei Programmen über die Taskleiste wechseln, ein Fenster verschieben.

**Quest 4 – Ordner & Dateien**
1. *Der Explorer:* öffnen, Seitenleiste, Inhalt, Adressleiste, Statuszeile, Fach wechseln, Zurück-Pfeil · 2. Ordner erstellen · 3. *Die Einladung speichern:* Editor, Datei → Speichern unter, Ordner wählen, Namen geben, im Explorer nachsehen · 4. *Die Einladung ändern:* Datei wieder öffnen, etwas dazuschreiben, Datei → Speichern, Rückfrage „Änderungen speichern?“ beim Schließen · 5. *Eine Datei umbenennen:* zwei Kamerafotos („IMG_4711“) bekommen verständliche Namen · 6. Datei kopieren · 7. *Ein Foto in einen Ordner ziehen:* mit der Maus verschieben, Unterschied zum Kopieren · 8. *Mehrere Fotos auf einmal:* mit einem Rahmen markieren, zusammen auf „Bilder“ ziehen · 9. Löschen und zurückholen · später: Pfade, Suchen

**Geplant: eigenes Kapitel Tastenkürzel**
Strg+S, Strg+C, Strg+X, Strg+V usw., dazu einzelne Dateien mit Strg markieren und beim Ziehen mit Strg kopieren (beides noch nicht eingebaut). Bis dahin leiten alle Lektionen zum Weg über Maus und Menü an; Kürzel kommen in Texten und Menüs nicht vor (sie funktionieren aber schon).

### 4.5 Der allererste Start
Wer noch nie an einem PC saß, kann noch kein Profil anlegen (Namen tippen). Das **erste Profil legt eine Betreuer\*in gemeinsam mit der Person an**. Danach geht alles allein.

## 5. Ablauf einer Lektion

```
┌──────────────────────────────────────────────────────────────┐
│ 1. ERKLÄREN   kurze Animation / Bild + 1–2 Sätze (vorlesbar) │
│ 2. VORMACHEN  „Schau mal, so geht's“ – Ilona/Klaus zeigen es  │
│ 3. MITMACHEN  Selbst ausprobieren, Schritt-Hinweise sichtbar   │
│ 4. SELBST     Gleiche Aufgabe, Hinweise nur auf Wunsch        │
│ 5. FEIERN     Stempel im Lernpass, ruhige positive Rückmeldung │
└──────────────────────────────────────────────────────────────┘
```

**Wer ist dran?** Es muss immer sofort klar sein, ob man einen Knopf klicken oder selbst etwas tun soll:
- *Knopf klicken:* Die Übungsfläche ist abgedunkelt und sagt „Klick erst rechts auf ‚Los geht’s‘“. Im Panel gibt es genau **einen** gefüllten Knopf mit ▶, der sanft pulsiert. Darüber steht „Lies in Ruhe. Dann klick unten auf ‚Los geht’s‘“. Solange vorgelesen wird, steht auf der Fläche stattdessen „Ilona spricht. Danach klick auf ‚Los geht’s‘“ mit dem Balken. **Beim ersten Mal** (am Ende von Station 0, „Weiter zur nächsten Aufgabe“) erklärt Ilona den Knopf unten rechts: Wenn es nicht weitergeht, schau immer dort nach. Er ist dann größer, hat einen Goldrand, und die Hand zeigt sofort darauf. **Danach** kommen Hand und Goldrand erst, wenn der Knopf nach dem Vorlesen (sonst nach der Lesezeit) 10 Sekunden lang nicht geklickt wurde.
- *Selbst handeln:* Kein pulsierender Knopf. Stattdessen steht im Panel groß „Du bist dran!“ mit „Links, mit der Maus 🖱️“ oder „Tipp auf deiner Tastatur ⌨️“, und die Übungsfläche bekommt einen gelben Rahmen. Die gezeichnete Tastatur ist nur zum Suchen da, das steht darüber. Klickt jemand darauf, sagt Ilona, dass sie nur ein Bild ist und man auf der echten Tastatur drückt. Dabei ist nichts gesperrt, die nächste echte Taste beendet den Hinweis. Hilfe-Knöpfe sind dann bewusst unauffällig (hell, nicht gefüllt).
- *Erst zuhören:* Solange Ilona oder Klaus sprechen, bleibt die Übungsfläche gesperrt (auch für die Tastatur), im Panel steht „Hör erst zu. Gleich bist du dran.“ Erst danach erscheint „Du bist dran!“. Die gesperrte Fläche verliert ihre Farben, der Mauszeiger zeigt „Warten“, und „Ilona spricht. Gleich bist du dran.“ steht darauf, mit einem Balken, der sich beim Vorlesen füllt. Bei der Freigabe kommen die Farben zurück und kurz erscheint „Jetzt du!“. Wer schon vorher auf das Richtige zeigt, muss nicht neu ansetzen: Es zählt kurz nach der Freigabe von selbst. Ist das Vorlesen aus oder gibt es keine deutsche Stimme, wird nicht gesperrt.
- *Zuhören (ohne Klicken):* „Hör zu. Es geht von allein weiter.“ So laufen **alle Gespräche**: nach dem Vorlesen, ohne Vorlesen nach der Lesezeit (90 ms pro Zeichen plus 2 s). Einen „Weiter“-Knopf gibt es dort nicht, er hat verwirrt. Klicken muss man nur „Los geht’s“ vor der Geschichte und vor der Übung sowie am Ende „Weiter zur nächsten Aufgabe“ oder „Pause“.

**Hilfe-Stufen** (man fordert sie selbst an, „Ich brauche einen Tipp“-Knopf):
1. Sanfter Hinweis in Worten
2. Das Ziel-Element wird leicht hervorgehoben
3. Die Hand der Begleitfigur zeigt den nächsten Schritt (siehe Abschnitt 6)

Nach längerer Inaktivität (z. B. 60 s) erscheint *freundlich* ein Angebot: „Möchtest du einen Tipp?“ – nie automatisch eine Lösung.

**Noch nicht erklärt = ausgegraut.** Menüpunkte, die unumkehrbar sind oder noch nicht dran waren (derzeit „Endgültig löschen“ im Papierkorb), stehen ausgegraut da, bis eine Lektion sie erklärt und freischaltet.

**Aus Versehen falsch abgebogen?** Hier wartet die Hilfe nicht auf den Knopf. Landet man während eines Schritts in einem anderen Ordner (z. B. aus Versehen in einen Ordner hineingeklickt) oder schließt den Explorer, erscheint sofort „Hoppla! … Das macht nichts!“ mit dem Rückweg (Seitenleiste, Zurück-Pfeil oder Taskleiste), Rahmen und zeigender Hand. Ist man wieder richtig, verschwindet der Hinweis. Schritte, deren Aufgabe ein Ortswechsel ist, prüfen das nicht.

## 6. Begleitfiguren: Ilona und Klaus

Die Werkstatt hat zwei eigene Holzmarionetten, **Ilona** und **Klaus** (Fotos in [chars/](../chars/)). Sie begleiten durch die Software, statt einer anonymen Hilfe-Stimme.

**Warum das gut passt:**
- Bekannte Figuren aus der eigenen Werkstatt schaffen Vertrauen und Wiedererkennung, das ist „unsere“ Software.
- Auf den Fotos schauen beide **durch einen Bildschirm-förmigen Rahmen**: Sie sitzen quasi im Monitor. Genau so erscheinen sie in der App, in einem kleinen „Fernseher“-Fenster am Rand.
- Marionetten wirken freundlich und nicht belehrend; ein Hinweis von Klaus fühlt sich weniger nach Prüfung an als eine Systemmeldung.

**Rollen:**
- **Ilona erklärt.** Sie zeigt, wie es geht, gibt Tipps und freut sich mit.
- **Klaus lernt mit.** Er ist selbst noch neu am PC, macht auch mal etwas falsch („Huch, jetzt hab ich das in den Papierkorb geschoben … zum Glück kann man das zurückholen!“) und probiert es noch einmal. So wird vorgelebt: **Fehler sind normal und reparierbar.** Das nimmt Druck.
- Die Rollen sind fest, man wählt keine Begleitfigur aus: Alle Erklärungen, Tipps und Hilfen kommen von Ilona, Klaus stellt die Fragen. So passen die Dialoge immer, und jeder Text braucht nur eine Stimme.
- Die „Geisterhand“ aus Abschnitt 5 wird zur **Hand der Figur**: Beim Vormachen zeigt Ilonas bzw. Klaus' Hand (an Marionettenfäden) den Weg.

**Bildmaterial – ein Projekt für die Medienwerkstatt selbst:**
Die vorhandenen Fotos sind Standbilder mit geringer Auflösung (ca. 530 px). Für die App werden je Figur einige **Posen** gebraucht, vor ruhigem, einheitlichem Hintergrund:

| Pose | Verwendung |
|---|---|
| neutral / zugewandt | Erklären, Standard |
| zeigt nach links / rechts | Vormachen, Hinweis auf ein Element |
| nachdenklich | Tipp anbieten, „Hmm, wie war das noch?“ |
| freut sich / klatscht | Lektion geschafft |
| winkt | Begrüßung, Abschied |
| (nur Klaus) erschrocken / „huch“ | vorgelebter Fehler |

Die Fotos werden **in der Werkstatt selbst produziert**, gemeinsam mit den Teilnehmenden. Das macht sie zu Mitgestalter\*innen ihrer eigenen Lernsoftware. Die genaue Anleitung für das Fotoshooting (Aufbau, Licht, Posen, Dateinamen, Checkliste) steht in [Foto-Anleitung-Ilona-Klaus.pdf](Foto-Anleitung-Ilona-Klaus.pdf) (erzeugt mit `tools/foto_anleitung_pdf.py`). Bis die neuen Fotos da sind, arbeitet der Prototyp mit den vorhandenen Fotos.

**Rechte:** Geklärt: Fotos und Figuren dürfen in der Software verwendet und auch öffentlich gezeigt werden (z. B. in einem öffentlichen Repository).

## 7. Rolle der Betreuer\*innen

- **Betreuer-Ansicht** (mit einfachem PIN geschützt): Fortschritt je Person, wo hakt es häufig?
- Lektionen freischalten/ausblenden, Reihenfolge und Empfehlungen festlegen.
- **Lektions-Editor (Pflicht-Funktion):** Betreuer\*innen erstellen und ändern Lektionen **ohne Programmierkenntnisse**.
  - Formular statt Code: Titel, Station, Ausgangslage (welche Ordner/Dateien liegen schon da?), Schritte mit Text und gewünschtem Ergebnis aus einer Auswahlliste („Ordner existiert“, „Datei liegt in Ordner“, „Datei ist im Papierkorb“ …).
  - **Ausgangslage per Vormachen:** Die Betreuerin baut die Startsituation einfach im simulierten Desktop auf (Ordner anlegen, Dateien hinlegen) und speichert sie.
  - **Testen-Knopf:** Lektion sofort selbst durchspielen.
  - Vorlagen zum Kopieren („wie Lektion *Ordner erstellen*, nur mit anderem Namen“).
  - Mitgelieferte Lektionen bleiben schreibgeschützt; Änderungen entstehen als eigene Kopie.
- **Datenschutz:** Pseudonyme statt Klarnamen, Daten bleiben lokal auf dem Werkstatt-PC, kein Server, keine Cloud. Es werden keine sensiblen Daten erfasst.
- **Export/Import** von Lektionen und Fortschritt als Datei (z. B. per USB-Stick auf einen anderen Werkstatt-PC übertragen, Sicherungskopie).
  - *Profile (umgesetzt):* Export in den Einstellungen, Import dort und auf dem Startbildschirm (am neuen PC gibt es ja noch kein Profil). Ist das Profil dort schon vorhanden, werden die Lernstände zusammengeführt, Geschafftes geht nie verloren. Lektionen folgen mit dem Betreuer-Editor.
- Ausdruckbarer **Lernpass/Zertifikat** – macht Gelerntes sichtbar und kann z. B. bei Bewerbungen hilfreich sein.

## 8. Barrierefreiheit

- Leichte Sprache
- **Alle werden geduzt.** Es gibt keine Du/Sie-Wahl (Entscheidung Dezember 2026). Das hält die Texte einfach, halbiert den Pflegeaufwand im Editor und die Zeichenzahl für die Sprachausgabe.
  - Systemtexte (Knöpfe, Menüs) werden möglichst neutral formuliert („Tipp anzeigen“, „Weiter“), damit nur die eigentlichen Anleitungen doppelt gepflegt werden müssen.
- Vorlesefunktion: Ilona und Klaus sprechen mit eigenen Computerstimmen (siehe Abschnitt 9, Sprachausgabe); jederzeit abschaltbar, Lautstärke einstellbar
- Schriftgröße und Kontrast einstellbar
- Bedienbar auch mit Trackball/großer Maus; Klick-Toleranz einstellbar (Zielflächen groß)
- Doppelklick-Geschwindigkeit einstellbar (häufige Hürde!)

## 9. Technischer Entwurf

```
medienwerkstatt-pc/
├── app/                 Web-App (TypeScript + Vite + React oder Svelte)
│   ├── desktop/         simulierter Windows-11-Desktop: Fenster-Manager, Explorer, Papierkorb
│   ├── vfs/             virtuelles Dateisystem (im Speicher, mit Reset)
│   ├── tutor/           Lektions-Engine: Schritte, Prüfbedingungen, Hilfe-Stufen
│   ├── editor/          Lektions-Editor für Betreuer*innen
│   └── profile/         Profile der Teilnehmenden, Lernpass, Fortschritt
├── lessons/             mitgelieferte Lektionen (JSON), werden in die App eingebaut
├── chars/               Fotos der Begleitfiguren Ilona und Klaus
├── tools/               Hilfsskripte (Foto-Anleitung als PDF, Sprachausgabe erzeugen)
├── sandbox/             (verworfen) Systemcheck für Windows Sandbox, nur als Werkzeug
└── docs/
```

**Lektionsformat (Entwurf)** – deklarativ; der Editor erzeugt genau dieses Format, Betreuer\*innen sehen es aber nie als Text:

```yaml
id: ordner-erstellen
station: dateien
titel: Einen Ordner erstellen
start:
  ort: Dokumente
  dateien: []
schritte:
  - text: Mach einen Rechtsklick auf eine freie Stelle im Fenster.
    erwartet: { ereignis: kontextmenue_geoeffnet }
  - text: Fahre mit der Maus auf „Neu“ und klicke auf „Ordner“.
    erwartet: { ereignis: ordner_erstellt }
  - text: Tippe den Namen „Urlaub“ und drücke Enter.
    erwartet: { pruefung: existiert, pfad: Dokumente/Urlaub, typ: ordner }
ziel:
  - { pruefung: existiert, pfad: Dokumente/Urlaub, typ: ordner }
```

- `erwartet.ereignis` → schrittgenaue Begleitung (was wurde gerade getan?)
- `erwartet.pruefung` / `ziel.pruefung` → Zustand des virtuellen Dateisystems (was ist das Ergebnis?)

**Auslieferung:** Als **Web-App ohne Installation und ohne Admin-Rechte**: ein Ordner mit `index.html`, der per Doppelklick im Browser startet (oder vom USB-Stick). Kein Server nötig. **Vollbild:** Browser erlauben es erst nach einem Klick, deshalb schaltet die App beim Anklicken des Profils um (pro Profil in den Einstellungen abschaltbar). „Vollbild verlassen“ ist auf jeder Seite zu sehen. Damit niemand aus Versehen hinausgerät, fragt die App jedes Mal nach („Weiter im Vollbild“ / „Ohne Vollbild“), und Esc wirkt nur, wenn man es lange gedrückt hält. Das Kreuz, das Chrome am oberen Bildrand einblendet, kann die App nicht abschalten; auch danach kommt die Rückfrage. Das Rechtsklick-Menü des Browsers ist überall aus. Einen Kiosk-Modus ohne sichtbaren Ausgang gibt es bewusst nicht.

**Sprachausgabe (Stimmen von Ilona und Klaus):** Computerstimmen über **ElevenLabs** (kostenloser Tarif). Die App läuft offline und ohne Server, deshalb werden die Stimmen **nicht live** in der App erzeugt, sondern **vorab**:
- **Stand:** Quest 0 ist testweise vertont (Ilona: „Matilda“, Klaus: „Will“; 40 Texte, 3.555 Zeichen, rund 2.850 Credits). Alles andere liest die Browser-Stimme. Bibliotheks-Stimmen lassen sich im kostenlosen Tarif nicht per Schnittstelle nutzen, nur die Standardstimmen.
- Ein Skript (`tools/vertonen.mjs`) liest alle Texte der mitgelieferten Lektionen, erzeugt pro Text eine MP3-Datei mit der Stimme der sprechenden Figur und legt sie in die App. Jeder Text braucht nur eine Stimme, weil die Rollen fest sind (Ilona erklärt, Klaus lernt mit). Ilona und Klaus bekommen je eine feste, passende Stimme.
- Der API-Schlüssel liegt nur auf dem Entwickler-Rechner (`.env`, nicht im Git) und **nie** auf den Werkstatt-PCs.
- Jede Audiodatei wird anhand von Text + Stimme wiedererkannt; nur **neue oder geänderte** Texte verbrauchen Guthaben.
- **Lektionen aus dem Betreuer-Editor** haben zunächst keine fertigen Aufnahmen. Dafür liest die **Browser-Stimme** vor (Web Speech API; unter Windows 11 sind deutsche Stimmen offline vorhanden). Exportierte Lektionen können später durch das Skript nachvertont und als Update eingespielt werden.
- **Kostenloser Tarif, Stand Dezember 2026:** 10.000 Credits pro Monat (ungefähr 10.000 Zeichen), nicht übertragbar, nur **nicht-kommerzielle Nutzung mit Namensnennung** („Stimmen: elevenlabs.io“, z. B. im Info-Bildschirm der App). Gezählt (Stand Quest 0–4, noch ohne „Eine Datei umbenennen“): **rund 32.100 Zeichen** gesprochener Text (Ilona 24.700, Klaus 7.400; dazu kommen noch Begrüßung und „Hoppla!“-Hinweise), also gut drei Monate Gratis-Kontingent. Texte mit `{name}` (6 Stück) brauchen für die Aufnahme eine Fassung ohne Namen. Der Grundbestand wird also über mehrere Monate vertont, oder man nutzt für einen Monat den günstigsten bezahlten Tarif (rund 5–6 $, 30.000 Credits, mit kommerziellen Rechten; reicht knapp nicht für alles auf einmal). Bedingungen vor dem Start auf elevenlabs.io noch einmal prüfen.

**Datenspeicherung:** Im Browser (`localStorage`/IndexedDB) des jeweiligen Werkstatt-PCs. Folgen, die beachtet werden müssen:
- Die Daten hängen an **PC + Browser**. Wechselt jemand den Platz, hilft der Export/Import (siehe Abschnitt 7).
- **Standard-Browser: Chrome** (installiert, aktuell). Firefox ist ebenfalls vorhanden, speichert aber getrennt. Damit nicht versehentlich zwei Datenstände entstehen, startet eine **Desktop-Verknüpfung** die App immer in Chrome.
- **Alle nutzen dasselbe Windows-Konto** → Windows trennt die Personen nicht. Die App bringt deshalb eine eigene **Profilauswahl** mit: Startbildschirm mit Kacheln (Pseudonym + selbst gewähltes Bild/Symbol). Kein Passwort, um keine Hürde zu bauen; wer will, kann ein einfaches **Bilder-PIN** (drei Symbole antippen) setzen.
- Die IT löscht Browserdaten nicht. Trotzdem gibt es eine **Sicherungs-Erinnerung** in der Betreuer-Ansicht (Schutz vor Rechnertausch, Neuinstallation, versehentlichem Löschen).
- Weil alles über `file://` läuft, müssen Lektionen in die App eingebaut sein (kein Nachladen von Dateien) – Vite baut dafür eine einzelne, eigenständige Datei.

## 10. Mögliche Erweiterungen (später)

- Station „Internet sicher nutzen“ (Fake-Browser, Phishing erkennen – in simulierter Umgebung)
- Station „E-Mail“ (simuliertes Postfach: Anhang speichern, Datei verschicken)
- Station „Bildbearbeitung light“ (zuschneiden, drehen) – passt zur Medienwerkstatt
- Partner-Modus: Zwei Teilnehmende lösen gemeinsam eine Mission (soziales Lernen)
- Tagesform-Abfrage zu Beginn („Wie geht's dir heute?“ → schlägt leichte oder neue Aufgaben vor)

## 11. Vorgeschlagene Roadmap

| Phase | Inhalt | Ergebnis |
|---|---|---|
| 0 | Konzept abstimmen, mit 2–3 Betreuer\*innen besprechen | dieses Dokument, überarbeitet |
| 1 | Prototyp: simulierter Desktop + Explorer + 3 Lektionen „Ordner & Dateien“ ✅ | erster Test mit Teilnehmenden |
| 1b | Questsystem mit Rahmengeschichte, Quests 0–3 (Maus, Tastatur, Windows) | kompletter Lernpfad ab null |
| 2 | Lektions-Engine, Hilfe-Stufen, Lernpass, Profile, Stationen 1–3 komplett | nutzbare Version 1 |
| 3 | Betreuer-Ansicht, Export/Import, Vorlesen, Einstellungen | Einsatz in der Werkstatt |
| 4 | Lektions-Editor für Betreuer\*innen | Betreuer\*innen pflegen Inhalte selbst |
| 5 | Stationen 4–5, Missionen, Erweiterungen, realistischere Desktop-Stufe | Ausbau |

**Wichtig:** Früh und oft mit echten Teilnehmenden testen (mit Einverständnis, begleitet). Ihre Rückmeldung ist wichtiger als jede Annahme in diesem Dokument.

## 12. Entscheidungen und offene Fragen

**Entschieden (Dezember 2026):**
- Übungsumgebung: nur simulierter Desktop (keine Sandbox, kein echter Explorer)
- Einsatzort: nur in der Werkstatt, Daten bleiben lokal
- Lektionen: Betreuer\*innen erstellen sie selbst über einen Editor
- Keine Admin-Rechte, Hardware gemischt → Web-App ohne Installation
- Werkstatt-PCs: Windows 11 → der simulierte Desktop orientiert sich an Windows 11 (Taskleiste linksbündig wie auf den Werkstatt-PCs, neues Kontextmenü mit Symbolleiste für Ausschneiden/Kopieren/Umbenennen/Löschen, Explorer im Windows-11-Stil)
- Browser: Chrome (Standard für die App) und Firefox, jeweils aktuell
- Ein gemeinsames Windows-Konto für alle → Profilauswahl in der App
- Browserdaten werden nicht gelöscht
- Ansprache: alle werden geduzt (keine Du/Sie-Wahl)
- Begleitfiguren: die Werkstatt-Marionetten Ilona und Klaus; Fotos dürfen verwendet und veröffentlicht werden
- Posen-Fotos entstehen in der Werkstatt (Anleitung: `docs/Foto-Anleitung-Ilona-Klaus.pdf`)
- Stimmen: Computerstimmen über ElevenLabs (kostenloser Tarif), vorab erzeugt; Browser-Stimme als Ersatz

**Noch offen:**
- Kommen die Stimmen „Matilda“ (Ilona) und „Will“ (Klaus) in der Werkstatt gut an? (Quest 0 gemeinsam anhören, bevor der Rest vertont wird)
- Gilt die Nutzung in der Werkstatt als „nicht-kommerziell“ im Sinne der ElevenLabs-Bedingungen? (sonst einmalig einen bezahlten Monat nutzen)
