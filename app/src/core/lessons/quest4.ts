import { Lektion } from '../types';

// Alle Lektionen der Station spielen im selben Dateisystem: Was eine Lektion anlegt,
// ist in der nächsten schon da (Ordner „Ausstellung“ in Bilder, neue Fotonamen, dann das kopierte Foto darin).
const DATEIEN = [
  'Dokumente/Einkaufsliste.txt',
  'Dokumente/Brief an Oma.docx',
  'Dokumente/Alter Zettel.txt',
  'Bilder/Sommerfest.jpg',
  'Bilder/Hund.jpg',
  'Musik/Lieblingslied.mp3',
];

/** Ab „Eine Datei kopieren“: Die zwei Kamerafotos haben schon ihre neuen Namen. */
const DATEIEN_BENANNT = [...DATEIEN, 'Bilder/Kuchen.jpg', 'Bilder/Tanz.jpg'];

/** Ab „Mehrere Fotos auf einmal“: Kuchen und Tanz sind in die Ausstellung umgezogen. */
const AUSSTELLUNG = ['Einladung.txt', 'Sommerfest.jpg', 'Kuchen.jpg', 'Tanz.jpg'].map((n) => `Bilder/Ausstellung/${n}`);
const KAMERA = ['Blumen.jpg', 'Girlande.jpg', 'Grill.jpg', 'Luftballons.jpg'];
const KAMERA_FOTOS = KAMERA.map((n) => `Dokumente/Kamera/${n}`);

const START4: Lektion['start'] = { ort: 'Dokumente', explorerOffen: false, pfade: DATEIEN };

export const QUEST4: Lektion[] = [
  // ------------------------------------------------------------------
  {
    id: 'explorer-kennenlernen',
    station: 'Ordner & Dateien',
    titel: 'Der Explorer',
    beschreibung: 'Du öffnest den Explorer und lernst seine Teile kennen: Seitenleiste, Inhalt, Adressleiste und Zurück-Pfeil.',
    kannJetzt: 'Ich kann den Explorer öffnen und darin zwischen Dokumenten und Bildern wechseln.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Ich will meine Sachen für die Ausstellung ordentlich zusammen haben. Kann man sich im Explorer eine eigene Mappe machen?',
    },
    start: START4,
    intro: [
      {
        sprecher: 'ilona',
        text: 'Im Computer liegen ganz viele Dateien: Briefe, Fotos, Musik. Damit man sie wiederfindet, gibt es den Explorer. Er ist wie ein Aktenschrank mit Fächern und Mappen.',
      },
    ],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Öffne zuerst den Explorer: Mach einen Doppelklick auf die gelbe Mappe links oben auf dem Desktop.',
        tipp: 'Zweimal schnell hintereinander mit der linken Maustaste auf die gelbe Mappe klicken. Es geht auch mit einem Klick auf die gelbe Mappe unten in der Taskleiste.',
        ziel: ['desktop:Explorer', 'taskleiste:Explorer'],
        bis: { ereignis: 'explorer_geoeffnet' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Oh, ein Fenster! Da ist ja ganz schön viel drin. Was ist das alles?',
        },
        text: 'Links ist die Seitenleiste. Dort stehen die wichtigsten Fächer: Desktop, Dokumente, Bilder, Musik und ganz unten der Papierkorb. Zeig mal mit der Maus auf die Seitenleiste.',
        tipp: 'Der schmale Streifen links im Fenster, mit Dokumente, Bilder und Musik.',
        ziel: ['explorer-seitenleiste'],
        bis: { ereignis: 'gezeigt', name: 'explorer-seitenleiste' },
      },
      {
        sprecher: 'ilona',
        text: 'Rechts im großen Feld siehst du, was im Fach liegt. Gerade sind wir in „Dokumente“: Da liegen ein Brief, eine Einkaufsliste und ein alter Zettel. Zeig auf das große Feld.',
        tipp: 'Die große helle Fläche rechts, in der die Dateien liegen.',
        ziel: ['hintergrund'],
        bis: { ereignis: 'gezeigt', name: 'explorer-inhalt' },
      },
      {
        sprecher: 'ilona',
        text: 'Oben steht, wo du gerade bist, wie eine Adresse auf einem Brief. Das ist die Adressleiste. Zeig darauf.',
        tipp: 'Der lange Streifen oben im Fenster, in dem „Dokumente“ steht.',
        ziel: ['explorer-adresse'],
        bis: { ereignis: 'gezeigt', name: 'explorer-adresse' },
      },
      {
        sprecher: 'ilona',
        text: 'Und ganz unten steht, wie viele Dinge im Fach liegen. Zeig auf die Zeile ganz unten im Fenster.',
        tipp: 'Die schmale Zeile am unteren Rand des Fensters, dort steht „3 Elemente“.',
        ziel: ['explorer-status'],
        bis: { ereignis: 'gezeigt', name: 'explorer-status' },
      },
      {
        sprecher: 'ilona',
        text: 'Jetzt wechseln wir das Fach. Klick links in der Seitenleiste einmal auf „Bilder“.',
        tipp: 'In der Seitenleiste links steht „Bilder“ mit einem kleinen Landschaftsbild davor. Ein Klick genügt.',
        ziel: ['seitenleiste:Bilder'],
        bis: { ort: 'Bilder' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Da sind ja die Fotos vom Sommerfest! Und oben steht jetzt „Bilder“. Aber wie komme ich wieder zurück?',
        },
        text: 'Mit dem Pfeil nach links, oben links im Fenster. Er heißt „Zurück“ und bringt dich dahin, wo du vorher warst. Klick einmal darauf.',
        tipp: 'Der kleine Pfeil nach links, ganz oben links unter dem Fenstertitel.',
        ziel: ['explorer-zurueck'],
        bis: { ort: 'Dokumente' },
      },
    ],
    // Kein ziel: Die Tour endet mit dem letzten Schritt.
    erfolg: [
      {
        sprecher: 'ilona',
        text: 'Prima! Jetzt kennst du den Explorer: links die Fächer, rechts der Inhalt, oben die Adresse. Und mit dem Pfeil geht es zurück.',
      },
      {
        sprecher: 'klaus',
        text: 'Der Explorer ist ja gar nicht so schlimm. Fast wie mein Aktenschrank zu Hause!',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'ordner-erstellen',
    kannJetzt: 'Ich kann einen neuen Ordner anlegen und ihm einen Namen geben.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Ein Ordner für die Ausstellung! Da soll auch meine Einladung hinein, die wir neulich geschrieben haben. Aber wo ist die eigentlich hin?',
    },
    station: 'Ordner & Dateien',
    titel: 'Einen Ordner erstellen',
    beschreibung: 'Du legst bei den Bildern einen neuen Ordner mit dem Namen „Ausstellung“ an.',
    start: { ort: 'Dokumente', explorerOffen: true, pfade: DATEIEN },
    intro: [
      {
        sprecher: 'ilona',
        text: 'Ja! Ein Ordner ist so eine Mappe: Darin kann man Dinge ordentlich sortieren. Wir machen jetzt einen Ordner für die Ausstellung. Er soll „Ausstellung“ heißen und dort liegen, wo die Fotos sind: bei den Bildern.',
      },
    ],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Geh zuerst zu den Bildern: Klick links in der Seitenleiste auf „Bilder“.',
        tipp: 'In der Seitenleiste links steht „Bilder“ mit einem kleinen Landschaftsbild davor.',
        ziel: ['seitenleiste:Bilder'],
        bis: { ort: 'Bilder' },
      },
      {
        sprecher: 'ilona',
        text: 'Hier liegen die Fotos. Mach einen Rechtsklick auf eine freie, weiße Stelle im Fenster. Rechtsklick heißt: die rechte Maustaste drücken.',
        tipp: 'Die rechte Maustaste ist die Taste auf der rechten Seite der Maus. Klick damit ins Weiße, nicht auf eine Datei.',
        ziel: ['hintergrund'],
        bis: { ereignis: 'kontextmenue_geoeffnet', ziel: 'hintergrund' },
      },
      {
        sprecher: 'ilona',
        text: 'Ein Menü ist aufgegangen. Zeig mit der Maus auf „Neu“. Daneben öffnet sich ein zweites Menü. Klick dort auf „Ordner“.',
        tipp: 'Ist das Menü wieder zu? Kein Problem: Einfach noch mal mit rechts ins Weiße klicken.',
        ziel: ['menue:neu-ordner', 'menue:neu', 'hintergrund'],
        bis: { neuerOrdner: 'Bilder' },
      },
      {
        sprecher: 'ilona',
        text: 'Super! Der neue Ordner heißt noch „Neuer Ordner“, der Name ist blau markiert. Tippe jetzt einfach Ausstellung und drück die Enter-Taste.',
        tipp: 'Steht beim Ordner nicht genau „Ausstellung“? Mach einen Rechtsklick auf den Ordner und klick auf „Umbenennen“. Dann kannst du den Namen neu tippen.',
        ziel: ['umbenennen-feld', 'menue:umbenennen', 'element:neu', 'element:Neuer Ordner'],
        bis: { existiert: 'Bilder/Ausstellung', typ: 'folder' },
      },
    ],
    ziel: { existiert: 'Bilder/Ausstellung', typ: 'folder' },
    erfolg: [
      {
        sprecher: 'ilona',
        text: 'Geschafft! Du hast deinen ersten eigenen Ordner angelegt. Da kommen jetzt die Fotos für die Ausstellung hinein.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'datei-speichern',
    station: 'Ordner & Dateien',
    titel: 'Die Einladung speichern',
    beschreibung: 'Du schreibst die Einladung im Editor und speicherst sie in den Ordner „Ausstellung“.',
    kannJetzt: 'Ich kann einen Text speichern: mit Namen und im richtigen Ordner.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Moment mal! Auf der Einladung steht ja gar nicht, wann die Ausstellung ist. Kann man eine gespeicherte Datei noch ändern?',
    },
    start: { ort: 'Bilder', explorerOffen: false, pfade: [...DATEIEN, 'Bilder/Ausstellung/'] },
    intro: [
      {
        sprecher: 'ilona',
        text: 'Die Einladung war nur im Editor offen. Als der Editor zuging, war sie weg. Damit eine Datei bleibt, muss man sie speichern. Speichern heißt: Die Datei bekommt einen Namen und einen Platz in einem Ordner.',
      },
      {
        sprecher: 'ilona',
        text: 'Wir schreiben die Einladung noch einmal und speichern sie in unseren Ordner „Ausstellung“.',
      },
    ],
    bleibt: ['Bilder/Ausstellung'],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Öffne den Editor: Startknopf, dann Kachel „Editor“.',
        tipp: 'Erst der Startknopf unten links, dann die Kachel mit dem Blatt und dem Stift.',
        ziel: ['startmenue:Editor', 'startknopf'],
        bis: { programmOffen: 'Editor' },
      },
      {
        sprecher: 'ilona',
        text: 'Klick ins weiße Feld und tippe: Einladung zur Fotoausstellung. Wenn du fertig bist, drück die Enter-Taste.',
        tipp: 'Ins große weiße Feld klicken und losschreiben. Zum Schluss die Enter-Taste drücken, sie liegt rechts auf der Tastatur.',
        ziel: ['editor-textfeld'],
        bis: { ereignis: 'text' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Und wenn ich den Editor jetzt zumache, ist dann wieder alles weg?',
        },
        text: 'Ja, darum speichern wir jetzt. Klick oben im Editor auf das Wort „Datei“.',
        tipp: '„Datei“ steht oben links im Editor-Fenster, gleich unter dem Fenstertitel.',
        ziel: ['editor-menue:datei'],
        bis: { ereignis: 'editor_menue_geoeffnet' },
      },
      {
        sprecher: 'ilona',
        text: 'Ein Menü ist aufgegangen. Klick auf „Speichern unter …“.',
        tipp: 'Ist das Menü wieder zu? Einfach noch mal oben auf „Datei“ klicken.',
        ziel: ['menue:speichern-unter', 'editor-menue:datei'],
        bis: { ereignis: 'speichern_dialog_geoeffnet' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Huch, noch ein Fenster! Das sieht ja fast aus wie der Explorer.',
        },
        text: 'Genau! Hier suchst du aus, wohin die Datei kommt. Links ist wieder die Seitenleiste. Unser Ordner „Ausstellung“ liegt bei den Bildern: Klick links auf „Bilder“.',
        tipp: 'In der Seitenleiste links im neuen Fenster steht „Bilder“. Ist das Fenster weg? Oben im Editor auf „Datei“ und „Speichern unter …“ klicken.',
        ziel: ['speichern-seitenleiste:Bilder', 'menue:speichern-unter', 'editor-menue:datei'],
        bis: { speichernOrt: 'Bilder' },
      },
      {
        sprecher: 'ilona',
        text: 'Da ist der Ordner „Ausstellung“. Öffne ihn mit einem Doppelklick.',
        tipp: 'Zweimal schnell hintereinander auf die gelbe Mappe „Ausstellung“ klicken.',
        ziel: ['speichern-ordner:Ausstellung', 'speichern-seitenleiste:Bilder', 'menue:speichern-unter', 'editor-menue:datei'],
        bis: { speichernOrt: 'Bilder/Ausstellung' },
      },
      {
        sprecher: 'ilona',
        text: 'Jetzt bekommt die Datei einen Namen. Klick unten ins Feld „Dateiname“, tippe Einladung und klick dann auf „Speichern“.',
        tipp: 'Das Feld „Dateiname“ ist unten im Fenster. Der Knopf „Speichern“ ist unten rechts. Schon woanders gespeichert? Kein Problem: oben auf „Datei“, „Speichern unter …“, und noch mal.',
        ziel: ['speichern-name-leer', 'speichern-ok', 'menue:speichern-unter', 'editor-menue:datei'],
        bis: { ereignis: 'gespeichert', ort: 'Bilder/Ausstellung', name: 'Einladung.txt' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Gespeichert? Ich sehe aber gar nichts Neues.',
        },
        text: 'Schau mal oben in den Fenstertitel: Da steht jetzt „Einladung.txt“ statt „Unbenannt“. Und im Explorer können wir nachsehen. Klick unten in der Taskleiste auf die gelbe Mappe.',
        tipp: 'Die gelbe Mappe unten in der Taskleiste öffnet den Explorer. Ein Doppelklick auf die Mappe auf dem Desktop geht auch.',
        ziel: ['taskleiste:Explorer', 'desktop:Explorer'],
        bis: { ereignis: 'explorer_geoeffnet' },
      },
      {
        sprecher: 'ilona',
        text: 'Wir sind bei den Bildern. Öffne den Ordner „Ausstellung“ mit einem Doppelklick.',
        tipp: 'Zweimal schnell hintereinander auf die gelbe Mappe „Ausstellung“ klicken.',
        ziel: ['element:Ausstellung', 'seitenleiste:Bilder'],
        bis: { ort: 'Bilder/Ausstellung' },
      },
    ],
    // Kein ziel: Die Lektion endet, wenn man die gespeicherte Datei im Ordner gesehen hat.
    erfolg: [
      {
        sprecher: 'ilona',
        text: 'Da ist sie: die Einladung, im Ordner „Ausstellung“. Gespeichert ist gespeichert. Sie bleibt da, auch wenn du den Editor zumachst.',
      },
      {
        sprecher: 'klaus',
        text: 'Meine erste gespeicherte Datei! Die geht jetzt nicht mehr verloren.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'datei-aendern',
    station: 'Ordner & Dateien',
    titel: 'Die Einladung ändern',
    beschreibung: 'Du öffnest die gespeicherte Einladung, schreibst etwas dazu und speicherst noch einmal.',
    kannJetzt: 'Ich kann eine Datei wieder öffnen, ändern und noch einmal speichern.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Die Einladung ist fertig. Jetzt fehlen noch die Fotos. Zwei habe ich schon von der Kamera geholt. Aber die haben so komische Namen! Was soll denn „IMG_4711“ heißen?',
    },
    start: {
      ort: 'Bilder/Ausstellung',
      explorerOffen: true,
      pfade: [...DATEIEN, 'Bilder/Ausstellung/Einladung.txt'],
      inhalte: { 'Bilder/Ausstellung/Einladung.txt': 'Einladung zur Fotoausstellung\n' },
      freigeschaltet: ['speicher-rueckfrage'],
    },
    intro: [
      {
        sprecher: 'ilona',
        text: 'Ja, das geht ganz einfach. Eine gespeicherte Datei kannst du immer wieder öffnen und etwas dazuschreiben. Danach speicherst du sie noch einmal.',
      },
    ],
    bleibt: ['Bilder/Ausstellung', 'Bilder/Ausstellung/Einladung.txt'],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Öffne die Einladung: Mach einen Doppelklick auf „Einladung.txt“.',
        tipp: 'Zweimal schnell hintereinander mit der linken Maustaste auf „Einladung.txt“ klicken.',
        ziel: ['element:Einladung.txt', 'taskleiste:Explorer'],
        bis: { ereignis: 'geoeffnet', name: 'Einladung.txt' },
      },
      {
        sprecher: 'ilona',
        text: 'Da ist dein Text wieder. Klick unter den Text ins Weiße und tippe: Am Samstag um 15 Uhr. Wenn du fertig bist, drück die Enter-Taste.',
        tipp: 'Klick ins große weiße Feld, unter „Einladung zur Fotoausstellung“. Dann blinkt dort ein Strich, und du kannst schreiben.',
        ziel: ['editor-textfeld'],
        bis: { ereignis: 'text' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Muss ich jetzt wieder den ganzen Weg gehen, mit Ordner und Namen?',
        },
        text: 'Nein, die Datei hat ja schon einen Namen und einen Platz. Oben im Titel steht ein Sternchen. Das heißt: noch nicht gespeichert. Klick oben im Editor auf das Wort „Datei“.',
        tipp: '„Datei“ steht oben links im Editor-Fenster, gleich unter dem Fenstertitel.',
        ziel: ['editor-menue:datei'],
        bis: { ereignis: 'editor_menue_geoeffnet' },
      },
      {
        sprecher: 'ilona',
        text: 'Diesmal klickst du nur auf „Speichern“. Dann kommt der neue Text in dieselbe Datei, ohne noch ein Fenster.',
        tipp: '„Speichern“ steht ganz oben im Menü. Ist das Menü wieder zu? Einfach noch mal oben auf „Datei“ klicken.',
        ziel: ['menue:speichern', 'editor-menue:datei'],
        bis: { ereignis: 'gespeichert', ort: 'Bilder/Ausstellung' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Das Sternchen ist weg, also ist alles gespeichert! Ach, da fällt mir ein: Der Eintritt ist frei. Das muss auch noch drauf.',
        },
        text: 'Klick wieder unter den Text und tippe: Eintritt frei. Dann drück die Enter-Taste.',
        tipp: 'Klick ins große weiße Feld, unter die letzte Zeile. Dann schreiben und zum Schluss Enter drücken.',
        ziel: ['editor-textfeld'],
        bis: { ereignis: 'text' },
      },
      {
        sprecher: 'ilona',
        text: 'Diesmal speichern wir nicht selbst. Wir probieren aus, was der Computer dann macht. Klick oben rechts im Editor auf das X.',
        tipp: 'Das X ist ganz oben rechts am Editor-Fenster. Damit schließt man ein Fenster.',
        ziel: ['fenster-schliessen:Editor'],
        bis: { ereignis: 'rueckfrage_geoeffnet' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Huch, was will der Computer denn jetzt von mir?',
        },
        text: 'Er passt auf, dass nichts verloren geht. Er fragt, ob er deine Änderungen speichern soll. Ja, das soll er! Klick auf „Speichern“. Bei „Nicht speichern“ wäre der neue Satz weg.',
        tipp: 'Der blaue Knopf „Speichern“. Ist die Frage wieder zu? Dann klick noch mal auf das X vom Editor.',
        ziel: ['rueckfrage:speichern', 'fenster-schliessen:Editor'],
        // Erst fertig, wenn der Editor zu ist – der nächste Schritt öffnet die Datei neu.
        bis: { editorGespeichertUndZu: true },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Und der neue Satz ist jetzt wirklich drin?',
        },
        text: 'Schau nach! Öffne „Einladung.txt“ noch einmal mit einem Doppelklick.',
        tipp: 'Die Datei liegt im Ordner „Ausstellung“. Zweimal schnell hintereinander darauf klicken.',
        ziel: ['element:Einladung.txt', 'taskleiste:Explorer'],
        bis: { ereignis: 'geoeffnet', name: 'Einladung.txt' },
      },
    ],
    // Kein ziel: Die Lektion endet, wenn man die geänderte Datei noch einmal gesehen hat.
    erfolg: [
      {
        sprecher: 'klaus',
        text: 'Alles da! Jetzt wissen die Leute, wann sie kommen sollen, und dass es nichts kostet.',
      },
      {
        sprecher: 'ilona',
        text: 'Merk dir: Wenn du etwas geändert hast, klick auf „Datei“ und dann auf „Speichern“. Und wenn der Computer beim Schließen fragt, klick auf „Speichern“.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'datei-umbenennen',
    station: 'Ordner & Dateien',
    titel: 'Eine Datei umbenennen',
    beschreibung: 'Du gibst zwei Fotos von der Kamera einen Namen, den man versteht.',
    kannJetzt: 'Ich kann einer Datei einen neuen Namen geben.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Jetzt weiß ich, welches Foto welches ist. Zeigst du mir, wie ein Foto in den Ordner „Ausstellung“ kommt?',
    },
    start: {
      ort: 'Bilder',
      explorerOffen: true,
      pfade: [...DATEIEN, 'Bilder/Ausstellung/Einladung.txt', 'Bilder/IMG_4711.jpg', 'Bilder/IMG_4712.jpg'],
    },
    intro: [
      {
        sprecher: 'ilona',
        text: 'So nennt die Kamera ihre Fotos: Sie zählt einfach durch. Das versteht kein Mensch. Aber du kannst jeder Datei einen neuen Namen geben. Das heißt: umbenennen.',
      },
    ],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Auf dem Foto „IMG_4711.jpg“ ist der Kuchen vom Sommerfest. Mach einen Rechtsklick auf dieses Foto.',
        tipp: 'Zeig mit der Maus auf das Foto, unter dem „IMG_4711.jpg“ steht. Drück dann die rechte Maustaste.',
        ziel: ['element:IMG_4711.jpg'],
        bis: { eines: [{ ereignis: 'kontextmenue_geoeffnet', ziel: 'element', name: 'IMG_4711.jpg' }, { wirdUmbenannt: 'IMG_4711.jpg' }] },
      },
      {
        sprecher: 'ilona',
        text: 'Das Menü kennst du schon. Klick oben in der Reihe mit den kleinen Symbolen auf „Umbenennen“.',
        tipp: 'Unter dem Symbol steht „Umbenennen“. Ist das Menü zu? Einfach noch mal mit rechts auf „IMG_4711.jpg“ klicken.',
        ziel: ['menue:umbenennen', 'element:IMG_4711.jpg'],
        bis: { wirdUmbenannt: 'IMG_4711.jpg' },
      },
      {
        sprecher: 'ilona',
        text: 'Der alte Name ist jetzt blau markiert. Tippe einfach Kuchen und drück die Enter-Taste. Das „.jpg“ dahinter bleibt stehen, es bedeutet: Das ist ein Foto.',
        tipp: 'Du musst den alten Namen nicht löschen. Er verschwindet, sobald du lostippst. Zum Schluss die Enter-Taste drücken.',
        ziel: ['umbenennen-feld', 'menue:umbenennen', 'element:IMG_4711.jpg'],
        bis: { umbenannt: 'IMG_4711.jpg', zu: 'Bilder/Kuchen.jpg' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: '„Kuchen“! Jetzt weiß ich sofort, was drauf ist. Auf dem anderen Foto tanzen alle.',
        },
        text: 'Dann soll „IMG_4712.jpg“ ab jetzt Tanz heißen. Das geht genauso: Rechtsklick auf das Foto, „Umbenennen“, Tanz tippen und Enter drücken.',
        tipp: 'Fang mit einem Rechtsklick auf „IMG_4712.jpg“ an. Klick dann oben im Menü auf „Umbenennen“.',
        ziel: ['umbenennen-feld', 'menue:umbenennen', 'element:IMG_4712.jpg'],
        bis: { umbenannt: 'IMG_4712.jpg', zu: 'Bilder/Tanz.jpg' },
      },
    ],
    erfolg: [
      {
        sprecher: 'ilona',
        text: 'Super! Das Foto selbst hat sich nicht verändert, nur sein Name. Mit einem guten Namen findest du deine Dateien später leicht wieder.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'datei-kopieren',
    kannJetzt: 'Ich kann eine Datei kopieren und in einen anderen Ordner einfügen.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Toll! Aber muss ich dafür jedes Mal ins Menü? Aus der Fundkiste habe ich die Fotos doch einfach mit der Maus gezogen.',
    },
    station: 'Ordner & Dateien',
    titel: 'Eine Datei kopieren',
    beschreibung: 'Du kopierst ein Foto in den Ordner „Ausstellung“.',
    start: { ort: 'Bilder', explorerOffen: true, pfade: [...DATEIEN_BENANNT, 'Bilder/Ausstellung/Einladung.txt'] },
    intro: [
      {
        sprecher: 'ilona',
        text: 'Beim Kopieren entsteht eine zweite, gleiche Datei. Das Original bleibt, wo es ist, wie beim Kopierer im Büro. Wir kopieren das Foto „Sommerfest“ in deinen neuen Ordner „Ausstellung“.',
      },
    ],
    bleibt: ['Bilder/Ausstellung', 'Bilder/Sommerfest.jpg'],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Mach einen Rechtsklick auf das Bild „Sommerfest.jpg“.',
        tipp: 'Zeig mit der Maus genau auf das Bild und drück dann die rechte Maustaste.',
        ziel: ['element:Sommerfest.jpg'],
        bis: { ereignis: 'kontextmenue_geoeffnet', ziel: 'element', name: 'Sommerfest.jpg' },
      },
      {
        sprecher: 'ilona',
        text: 'Oben im Menü sind kleine Symbole. Klick auf „Kopieren“, das sind zwei Blätter übereinander.',
        tipp: 'Das Menü ist zu? Einfach noch mal mit rechts auf „Sommerfest.jpg“ klicken.',
        ziel: ['menue:kopieren', 'element:Sommerfest.jpg'],
        ablage: 'Bilder/Sommerfest.jpg',
        bis: { inAblage: 'Bilder/Sommerfest.jpg' },
      },
      {
        sprecher: 'ilona',
        text: 'Das Bild liegt jetzt in der Zwischenablage, wie auf einem unsichtbaren Notizzettel. Öffne nun den Ordner „Ausstellung“ mit einem Doppelklick.',
        tipp: 'Doppelklick heißt: zweimal schnell hintereinander mit der linken Maustaste klicken.',
        ziel: ['element:Ausstellung', 'seitenleiste:Bilder'],
        ablage: 'Bilder/Sommerfest.jpg',
        bis: { ort: 'Bilder/Ausstellung' },
      },
      {
        sprecher: 'ilona',
        text: 'Hier liegt schon die Einladung. Mach einen Rechtsklick auf eine freie, weiße Stelle daneben und klick auf „Einfügen“.',
        tipp: 'Achte darauf, dass oben im Fenster „Ausstellung“ steht. Sonst noch mal den Ordner öffnen.',
        ziel: ['menue:einfuegen', 'hintergrund'],
        ablage: 'Bilder/Sommerfest.jpg',
        bis: { alle: [{ existiert: 'Bilder/Ausstellung/Sommerfest.jpg' }, { existiert: 'Bilder/Sommerfest.jpg' }] },
      },
    ],
    ziel: { alle: [{ existiert: 'Bilder/Ausstellung/Sommerfest.jpg' }, { existiert: 'Bilder/Sommerfest.jpg' }] },
    erfolg: [
      {
        sprecher: 'ilona',
        text: 'Prima! Jetzt gibt es das Foto zweimal: im Ordner „Bilder“ und in der „Ausstellung“.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'datei-ziehen',
    station: 'Ordner & Dateien',
    titel: 'Ein Foto in einen Ordner ziehen',
    beschreibung: 'Du verschiebst zwei Fotos mit der Maus in den Ordner „Ausstellung“.',
    kannJetzt: 'Ich kann eine Datei mit der Maus in einen anderen Ordner ziehen.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Das ging ja schnell! Von der Kamera sind noch vier Fotos gekommen. Muss ich die jetzt alle einzeln ziehen?',
    },
    start: {
      ort: 'Bilder',
      explorerOffen: true,
      pfade: [...DATEIEN_BENANNT, 'Bilder/Ausstellung/Einladung.txt', 'Bilder/Ausstellung/Sommerfest.jpg'],
    },
    intro: [
      {
        sprecher: 'ilona',
        text: 'Gut aufgepasst! Im Explorer geht das genauso: Foto anfassen, zum Ordner ziehen, loslassen. Dann liegt es dort. So bringen wir noch zwei Fotos in die Ausstellung.',
      },
    ],
    bleibt: ['Bilder/Ausstellung', 'Bilder/Hund.jpg', 'Bilder/Sommerfest.jpg'],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Zeig auf das Foto „Kuchen.jpg“. Drück die linke Maustaste und halte sie fest. Schieb das Foto auf den Ordner „Ausstellung“. Wird der Ordner blau, lass los.',
        tipp: 'Die linke Maustaste bleibt die ganze Zeit gedrückt. Erst wenn der Ordner „Ausstellung“ blau leuchtet, lässt du los.',
        ziel: ['element:Kuchen.jpg'],
        bis: { verschoben: ['Bilder/Kuchen.jpg'], nach: 'Bilder/Ausstellung' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Schwupp, drin! Das Foto vom Tanzen soll auch noch mit.',
        },
        text: 'Dann zieh auch „Tanz.jpg“ auf den Ordner „Ausstellung“. Anfassen, festhalten, hinüberschieben, loslassen.',
        tipp: 'Zeig auf das Foto „Tanz.jpg“ und halte die linke Maustaste gedrückt, bis der Ordner „Ausstellung“ blau leuchtet.',
        ziel: ['element:Tanz.jpg'],
        bis: { verschoben: ['Bilder/Tanz.jpg'], nach: 'Bilder/Ausstellung' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Aber jetzt sind die beiden Fotos hier ja weg! Beim Kopieren ist es doch dageblieben.',
        },
        text: 'Stimmt, beim Ziehen zieht ein Foto um. Das heißt: verschieben. Öffne den Ordner „Ausstellung“ mit einem Doppelklick und schau nach.',
        tipp: 'Zweimal schnell hintereinander auf die gelbe Mappe „Ausstellung“ klicken.',
        ziel: ['element:Ausstellung', 'seitenleiste:Bilder'],
        bis: { ort: 'Bilder/Ausstellung' },
      },
    ],
    // Kein ziel: Die Lektion endet, wenn man im Ordner nachgeschaut hat.
    erfolg: [
      {
        sprecher: 'ilona',
        text: 'Da sind sie! Merk dir: Beim Kopieren gibt es die Datei danach zweimal. Beim Ziehen wandert sie an einen neuen Platz.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'mehrere-ziehen',
    station: 'Ordner & Dateien',
    titel: 'Mehrere Fotos auf einmal',
    beschreibung: 'Du markierst vier Fotos mit einem Rahmen und verschiebst sie zusammen.',
    kannJetzt: 'Ich kann mehrere Dateien markieren und zusammen verschieben.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Toll! Aber oje, in meinen Dokumenten liegt noch so viel alter Kram. Und ich glaube, ich habe aus Versehen etwas Wichtiges gelöscht …',
    },
    start: {
      ort: 'Dokumente/Kamera',
      explorerOffen: true,
      pfade: [...DATEIEN, ...AUSSTELLUNG, ...KAMERA_FOTOS],
    },
    intro: [
      {
        sprecher: 'ilona',
        text: 'Nein, das geht auf einmal! Du markierst zuerst alle Fotos, dann werden sie blau. Die neuen Fotos liegen hier im Ordner „Kamera“. Sie sollen zu den anderen Bildern.',
      },
    ],
    bleibt: ['Dokumente/Kamera'],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Zeig im Fenster rechts unten auf eine freie, weiße Stelle. Halte die linke Maustaste gedrückt und zieh schräg nach links oben. Es entsteht ein Rahmen. Sind alle vier Fotos blau, lass los.',
        tipp: 'Fang im Weißen an, nicht auf einem Foto. Der Rahmen muss jedes Foto berühren. Du kannst es so oft probieren, wie du willst.',
        ziel: ['hintergrund'],
        bis: { eines: [{ allesMarkiert: 'Dokumente/Kamera' }, { verschoben: KAMERA_FOTOS, nach: 'Bilder' }] },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Alle vier sind blau! Und wie nehme ich die jetzt mit?',
        },
        text: 'Fass einfach eines der blauen Fotos an, die anderen kommen mit. Halte die linke Maustaste gedrückt und zieh sie links auf „Bilder“. Wird „Bilder“ blau, lass los.',
        tipp: 'Zeig auf ein blaues Foto, drück die linke Maustaste und halte sie fest. Schieb die Maus nach links auf „Bilder“ und lass erst dort los.',
        ziel: KAMERA.map((n) => `element:${n}`),
        bis: { verschoben: KAMERA_FOTOS, nach: 'Bilder' },
      },
      {
        sprecher: 'ilona',
        text: 'Der Ordner „Kamera“ ist jetzt leer. Klick links auf „Bilder“ und schau, ob alle Fotos angekommen sind.',
        tipp: 'In der Seitenleiste links steht „Bilder“ mit einem kleinen Landschaftsbild davor.',
        ziel: ['seitenleiste:Bilder'],
        bis: { ort: 'Bilder' },
      },
    ],
    // Kein ziel: Die Lektion endet, wenn man bei den Bildern nachgeschaut hat.
    erfolg: [
      {
        sprecher: 'klaus',
        text: 'Alle vier sind da, mit einem einzigen Handgriff! Das spart mir viel Zeit.',
      },
      {
        sprecher: 'ilona',
        text: 'Genau: erst markieren, dann ziehen. Markierte Dateien kannst du auch zusammen kopieren oder löschen.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'loeschen-wiederherstellen',
    kannJetzt: 'Ich kann Dateien löschen und aus dem Papierkorb zurückholen.',
    station: 'Ordner & Dateien',
    titel: 'Löschen und zurückholen',
    beschreibung: 'Du löschst eine Datei und holst eine andere aus dem Papierkorb zurück.',
    start: {
      ort: 'Bilder/Ausstellung',
      explorerOffen: true,
      pfade: [...DATEIEN, ...AUSSTELLUNG, ...KAMERA.map((n) => `Bilder/${n}`), 'Dokumente/Kamera/'],
      papierkorb: [{ name: 'Geburtstagsliste.txt', herkunft: 'Dokumente' }],
    },
    intro: [
      {
        sprecher: 'ilona',
        text: 'Heute räumen wir auf. Keine Angst vor dem Löschen: Gelöschte Dateien kommen erst in den Papierkorb, und von dort kann man sie zurückholen.',
      },
    ],
    bleibt: ['Dokumente/Einkaufsliste.txt', 'Dokumente/Brief an Oma.docx', 'Dokumente/Alter Zettel.txt'],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Der alte Kram liegt bei den Dokumenten. Klick links in der Seitenleiste auf „Dokumente“.',
        tipp: 'In der Seitenleiste links, gleich unter „Desktop“.',
        ziel: ['seitenleiste:Dokumente'],
        bis: { ort: 'Dokumente' },
      },
      {
        sprecher: 'ilona',
        text: 'Den „Alten Zettel“ brauchen wir nicht mehr. Mach einen Rechtsklick darauf und klick oben im Menü auf den Mülleimer „Löschen“.',
        tipp: 'Der Mülleimer ist ganz rechts in der oberen Reihe des Menüs.',
        ziel: ['menue:loeschen', 'element:Alter Zettel.txt'],
        bis: { imPapierkorb: 'Alter Zettel.txt' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Huch! Ich habe vorhin aus Versehen meine Geburtstagsliste gelöscht. Ist die jetzt für immer weg?',
        },
        text: 'Keine Sorge, die ist im Papierkorb! Klick links in der Leiste auf „Papierkorb“.',
        tipp: 'Links im Fenster ist eine Liste: Desktop, Dokumente, Bilder … Ganz unten steht der Papierkorb.',
        ziel: ['seitenleiste:Papierkorb', 'desktop:Papierkorb'],
        bis: { ort: 'Papierkorb' },
      },
      {
        sprecher: 'ilona',
        text: 'Da ist sie ja! Mach einen Rechtsklick auf „Geburtstagsliste.txt“ und klick auf „Wiederherstellen“.',
        tipp: 'Wiederherstellen heißt: Die Datei geht zurück an ihren alten Platz.',
        ziel: ['menue:wiederherstellen', 'element:Geburtstagsliste.txt'],
        bis: { existiert: 'Dokumente/Geburtstagsliste.txt' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Nanu, jetzt ist sie aus dem Papierkorb verschwunden! Wo ist sie denn hin?',
        },
        text: 'Wiederherstellen heißt: Die Datei geht genau dorthin zurück, wo sie vor dem Löschen war. Die Geburtstagsliste lag bei den Dokumenten. Klick links in der Seitenleiste auf „Dokumente“ und schau nach.',
        tipp: 'In der Seitenleiste links steht „Dokumente“, gleich unter „Desktop“.',
        ziel: ['seitenleiste:Dokumente'],
        bis: { ort: 'Dokumente' },
      },
    ],
    // Erst fertig, wenn man in Dokumente nachgeschaut hat, wo die Liste gelandet ist.
    ziel: { alle: [{ existiert: 'Dokumente/Geburtstagsliste.txt' }, { imPapierkorb: 'Alter Zettel.txt' }, { ort: 'Dokumente' }] },
    erfolg: [
      {
        sprecher: 'klaus',
        text: 'Da ist sie ja, wieder an ihrem alten Platz bei den Dokumenten. Puh, zum Glück! Danke dir!',
      },
      {
        sprecher: 'ilona',
        text: 'Gut gemacht! Jetzt weißt du: Gelöscht ist nicht gleich weg.',
      },
    ],
  },
];
