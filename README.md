# PC-Werkstatt (Arbeitstitel)

Lernsoftware für eine Medienwerkstatt, für alle, die in Ruhe den Umgang mit dem PC lernen möchten: Sie üben die elementaren PC-Grundlagen (Maus, Fenster, Ordner & Dateien, Tastatur) spielerisch, in einer geschützten Übungsumgebung, ohne Druck und ohne Sorge, etwas kaputt zu machen. Begleitet werden sie von Ilona und Klaus, den Holzmarionetten der Werkstatt.

- Konzept: [docs/KONZEPT.md](docs/KONZEPT.md)
- Foto-Anleitung für die Figuren: [docs/Foto-Anleitung-Ilona-Klaus.pdf](docs/Foto-Anleitung-Ilona-Klaus.pdf)
- Technischer Aufbau: [app/ARCHITEKTUR.md](app/ARCHITEKTUR.md)

**Ausprobieren:** https://christophrus.github.io/medienwerkstatt-pc/ (am besten in Chrome am PC). Profile und Lernstand bleiben dabei im eigenen Browser.

## Status

Prototyp mit komplettem Lernpfad ab null, verbunden durch die Rahmengeschichte „Die Ausstellung“:
- **Quest 0 „Hallo, Computer!“**: Maus bewegen, zeigen, klicken (läuft ganz ohne Klicken an)
- **Quest 1 „Klaus’ Fundkiste“**: Doppelklick, Rechtsklick, Ziehen, Mausrad
- **Quest 2 „Ein Schild für die Ausstellung“**: Tastatur bis zum eigenen Namen
- **Quest 3 „Unterwegs in Windows“**: Desktop-Tour, Startmenü, Programme, Fenster
- **Quest 4 „Die Fotos kommen an ihren Platz“**: Explorer kennenlernen, Ordner erstellen, Text speichern und ändern, Datei umbenennen, kopieren, mit der Maus verschieben (auch mehrere), löschen und zurückholen

Dazu: Weg-Übersicht mit „Weitermachen“, Überleitungen zwischen den Aufgaben, Ausstellungswand, Lernpass, Ilona und Klaus mit drei Hilfe-Stufen, Profile (alle Texte duzen), Vorlesen (Quest 0 mit Aufnahmen, sonst Browser-Stimme).

## Entwickeln

Voraussetzung: Node.js 20 oder neuer.

```powershell
cd app
npm install
npm run dev
```

Dann im Browser http://localhost:5173 öffnen. Mit `?nur=desktop` erscheint nur der Übungs-Desktop.

Hakt die Sprachausgabe, an die Adresse `?sprachlog` anhängen (geht auch mit der gebauten Datei, z. B. `index.html?sprachlog`): Unten links erscheint dann ein Protokoll, wann welcher Satz angefordert wurde, wann er wirklich startete und warum er endete.

## Vertonen

Ilona und Klaus sprechen mit vorab erzeugten Aufnahmen (bisher Quest 0), sonst mit der Computerstimme des Browsers. Stimmen und Einstellungen stehen in `tools/stimmen.json`, der ElevenLabs-Schlüssel in der Umgebungsvariable `ELEVENLABS_API_KEY` oder in `.env` (nie ins Git).

```powershell
node tools/vertonen.mjs q0
node tools/vertonen.mjs q0 --los
```

Die erste Zeile zählt nur, die zweite nimmt auf und verbraucht Guthaben. Vorhandene Aufnahmen kosten nichts noch einmal. Wird ein Text geändert, liest ihn die Computerstimme, bis er neu aufgenommen ist.

## Veröffentlichen

Jeder Push auf `main` baut die App und stellt sie über GitHub Pages online (`.github/workflows/pages.yml`).

## Für die Werkstatt bauen

```powershell
cd app
npm run build
```

Das Ergebnis ist eine einzige Datei `app/dist/index.html`. Sie läuft ohne Installation, ohne Server und ohne Admin-Rechte: auf den Werkstatt-PC kopieren und per Doppelklick in Chrome öffnen. Profile und Fortschritt speichert Chrome auf diesem PC. Über „Einstellungen“ → „Profil exportieren“ entsteht eine Datei, die ein anderer PC auf dem Startbildschirm mit „Profil importieren“ übernimmt.
