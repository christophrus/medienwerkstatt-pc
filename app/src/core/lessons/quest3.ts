import { Lektion, Text } from '../types';

// Quest 3: Windows 11 kennenlernen (Desktop, Startmenü, Fenster).
// Geprüft wird über die Ereignisse startmenue_*, programm_*, fenster_*, gezeigt und text.


const START: Lektion['start'] = {
  ort: 'Dokumente',
  explorerOffen: false,
  pfade: ['Dokumente/Einkaufsliste.txt', 'Dokumente/Brief an Oma.docx', 'Bilder/Sommerfest.jpg', 'Musik/Lieblingslied.mp3'],
};

export const QUEST3: Lektion[] = [
  // ------------------------------------------------------------------
  {
    id: 'q3-tour',
    station: 'Windows 11 kennenlernen',
    titel: 'Entdeckungstour durch Windows',
    beschreibung: 'Du schaust dir den Windows-Bildschirm an: Desktop, Symbole, Taskleiste, Startknopf und Uhr.',
    kannJetzt: 'Ich kenne den Desktop, die Taskleiste, den Startknopf und die Uhr.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Jetzt weiß ich, wie alles heißt. Aber wie kriege ich ein Programm auf den Bildschirm? Zeigst du es mir?',
    },
    start: START,
    intro: [
      {
        sprecher: 'ilona',
        text: 'Willkommen bei Windows! So sieht der Bildschirm an einem richtigen Computer aus. Wir machen zuerst eine kleine Entdeckungstour. Du musst nichts klicken, nur mit der Maus auf die Dinge zeigen.',
      },
    ],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Das große Bild hinter allem heißt Desktop. Das ist wie die Schreibtischplatte: Darauf liegen die Dinge, die man oft braucht. Zeig mal mit der Maus auf das Symbol „Explorer“ links oben.',
        tipp: 'Das Symbol ist die gelbe Mappe links oben. Du musst nur den Mauszeiger darauf schieben, klicken musst du nicht.',
        ziel: ['desktop:Explorer'],
        bis: { ereignis: 'gezeigt', name: 'desktop-symbol' },
      },
      {
        sprecher: 'ilona',
        text: 'Das ist ein Symbol. Mit dem Explorer kann man in seinen Ordnern und Dateien stöbern. Und das Symbol darunter ist der Papierkorb: Dorthin kommt, was man wegwerfen will. Zeig mal darauf.',
        tipp: 'Der Papierkorb liegt gleich unter dem Explorer.',
        ziel: ['desktop:Papierkorb'],
        bis: { ereignis: 'gezeigt', name: 'papierkorb' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Huch, und wenn ich da was wegwerfe, ist es dann für immer weg?',
        },
        text: 'Keine Sorge, im Papierkorb kann man alles zurückholen. Das üben wir später. Jetzt zeig auf die freie Fläche dahinter, auf das blaue Hintergrundbild.',
        tipp: 'Irgendeine freie Stelle im Blauen, wo kein Symbol und kein Fenster ist.',
        ziel: ['hintergrundbild'],
        bis: { ereignis: 'gezeigt', name: 'hintergrundbild' },
      },
      {
        sprecher: 'ilona',
        text: 'Ganz unten ist die Taskleiste, der lange helle Streifen. Dort sieht man, welche Programme gerade offen sind. Zeig mal darauf.',
        tipp: 'Der helle Streifen am unteren Rand des Bildschirms.',
        ziel: ['taskleiste'],
        bis: { ereignis: 'gezeigt', name: 'taskleiste' },
      },
      {
        sprecher: 'ilona',
        text: 'Ganz links in der Taskleiste ist der Startknopf, das Windows-Zeichen mit den vier blauen Kacheln. Damit startet man Programme. Zeig mal darauf.',
        tipp: 'Vier blaue Quadrate, unten links, ganz vorn in der Taskleiste.',
        ziel: ['startknopf'],
        bis: { ereignis: 'gezeigt', name: 'startknopf' },
      },
      {
        sprecher: 'ilona',
        text: 'Und ganz rechts unten steht die Uhr mit Uhrzeit und Datum. Zeig zum Schluss auf die Uhr.',
        tipp: 'Ganz rechts in der Taskleiste stehen Zahlen: die Uhrzeit und das Datum.',
        ziel: ['uhr'],
        bis: { ereignis: 'gezeigt', name: 'uhr' },
      },
    ],
    // Kein ziel: Die Tour endet mit dem letzten Schritt.
    erfolg: [
      {
        sprecher: 'klaus',
        text: 'Desktop, Symbole, Taskleiste, Startknopf, Uhr. Das merke ich mir! Das sieht gar nicht mehr so wild aus.',
      },
      {
        sprecher: 'ilona',
        text: 'Genau. Du kennst jetzt alle wichtigen Stellen auf dem Windows-Bildschirm.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'q3-programm',
    station: 'Windows 11 kennenlernen',
    titel: 'Ein Programm öffnen und schließen',
    beschreibung: 'Du öffnest über das Startmenü den Editor und schließt ihn mit dem ✕ wieder.',
    kannJetzt: 'Ich kann ein Programm über das Startmenü öffnen und mit dem ✕ wieder schließen.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Ein Programm auf und wieder zu, das geht! Aber was ist, wenn ich es nur kurz aus dem Weg haben will, ohne es zu schließen?',
    },
    start: START,
    intro: [
      {
        sprecher: 'ilona',
        text: 'Für das Einladungsplakat brauchen wir ein Programm zum Schreiben. Es heißt „Editor“. Alle Programme findest du im Startmenü. Wir öffnen es jetzt zusammen.',
      },
    ],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Klick einmal auf den Startknopf, das Windows-Zeichen unten links.',
        tipp: 'Vier blaue Quadrate ganz links in der Taskleiste. Ein einzelner Klick mit der linken Maustaste reicht.',
        ziel: ['startknopf'],
        bis: { ereignis: 'startmenue_geoeffnet' },
      },
      {
        sprecher: 'ilona',
        text: 'Das ist das Startmenü. Hier sind die Programme als große Kacheln angeheftet. Klick auf die Kachel „Editor“.',
        tipp: 'Die Kachel mit dem Blatt Papier und dem Stift. Darunter steht „Editor“.',
        ziel: ['startmenue:Editor', 'startknopf'],
        bis: { programmOffen: 'Editor' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Oh, da ist ein Fenster aufgegangen! Das ist der Editor, oder? Und wie kriege ich das wieder weg?',
        },
        text: 'Ja, das ist der Editor. Zum Schließen gibt es oben rechts im Fenster das ✕. Klick darauf. Es geht nichts kaputt, du kannst den Editor jederzeit neu öffnen.',
        tipp: 'Das ✕ ist ganz oben rechts im Fenster, in der Leiste mit dem Namen „Unbenannt – Editor“.',
        ziel: ['fenster-schliessen:Editor'],
        sichtbar: ['Editor'],
        bis: { ereignis: 'programm_geschlossen', name: 'Editor' },
      },
    ],
    ziel: { ereignis: 'programm_geschlossen', name: 'Editor' },
    erfolg: [
      {
        sprecher: 'klaus',
        text: 'Zack, Fenster wieder zu. Und ich kann es jederzeit wieder aufmachen. Das ist ja ganz einfach!',
      },
      {
        sprecher: 'ilona',
        text: 'Genau so geht es: Startknopf, Programm anklicken, und mit dem ✕ wieder schließen.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'q3-fenster-gross-klein',
    station: 'Windows 11 kennenlernen',
    titel: 'Fenster klein und groß',
    beschreibung: 'Du machst ein Fenster klein, holst es über die Taskleiste zurück und machst es groß und wieder normal.',
    kannJetzt: 'Ich kann ein Fenster verstecken (minimieren), über die Taskleiste zurückholen und groß machen.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Jetzt kann ich ein Fenster klein und groß machen. Geht das auch mit zwei Programmen gleichzeitig?',
    },
    start: START,
    intro: [
      {
        sprecher: 'ilona',
        text: 'Fenster kann man klein und groß machen, ganz wie es gerade passt. Dafür gibt es oben rechts drei Knöpfe. Wir probieren sie nacheinander aus. Dafür brauchen wir wieder den Editor.',
      },
    ],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Öffne den Editor: Klick auf den Startknopf und dann auf die Kachel „Editor“.',
        tipp: 'Erst der Startknopf unten links, dann die Kachel „Editor“ im Startmenü.',
        ziel: ['startmenue:Editor', 'startknopf'],
        bis: { programmOffen: 'Editor' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Der Knopf mit dem Strich oben rechts, was macht der? Ich habe Angst, dass dann mein Fenster gelöscht wird.',
        },
        text: 'Keine Angst, Klaus, das ist „Minimieren“. Das Fenster wird nur zur Seite gelegt, es bleibt erhalten. Probier es aus: Klick auf den Knopf mit dem Strich.',
        tipp: 'Der Knopf mit dem Strich ist der linke der drei Knöpfe oben rechts im Fenster.',
        ziel: ['fenster-minimieren:Editor'],
        sichtbar: ['Editor'],
        bis: { fenster: 'Editor', zustand: 'minimiert' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Das Fenster ist weg! Aber unten in der Leiste ist das Symbol noch da, mit einem Strich darunter. Dann ist es also nicht gelöscht?',
        },
        text: 'Genau, es wartet nur dort unten. Der Strich unter dem Symbol zeigt: Das Programm ist noch offen. Klick auf das Editor-Symbol in der Taskleiste, dann kommt das Fenster zurück.',
        tipp: 'Das Symbol mit dem Blatt und dem Stift, unten in der Taskleiste neben dem Startknopf.',
        ziel: ['taskleiste:Editor'],
        fenster: ['Editor'],
        bis: { fenster: 'Editor', zustand: 'sichtbar' },
      },
      {
        sprecher: 'ilona',
        text: 'Da ist es wieder, alles noch da! Der mittlere Knopf macht das Fenster ganz groß. Klick darauf.',
        tipp: 'Der mittlere der drei Knöpfe oben rechts, mit dem Quadrat.',
        ziel: ['fenster-maximieren:Editor'],
        sichtbar: ['Editor'],
        bis: { fenster: 'Editor', zustand: 'gross' },
      },
      {
        sprecher: 'ilona',
        text: 'Jetzt füllt das Fenster den ganzen Bildschirm, praktisch zum Schreiben. Derselbe Knopf bringt es wieder auf normale Größe. Klick noch einmal darauf.',
        tipp: 'Der mittlere Knopf oben rechts. Er zeigt jetzt zwei kleine Quadrate.',
        ziel: ['fenster-maximieren:Editor'],
        sichtbar: ['Editor'],
        bis: { fenster: 'Editor', zustand: 'normal' },
      },
      {
        sprecher: 'ilona',
        text: 'Prima! Zum Aufräumen schließen wir den Editor mit dem ✕ ganz rechts wieder.',
        tipp: 'Das ✕ ist der rechte der drei Knöpfe oben rechts.',
        ziel: ['fenster-schliessen:Editor'],
        sichtbar: ['Editor'],
        bis: { ereignis: 'programm_geschlossen', name: 'Editor' },
      },
    ],
    // Kein ziel: Ein versehentlicher Klick auf das X soll die Übung nicht beenden.
    erfolg: [
      {
        sprecher: 'klaus',
        text: 'Puh, es ging nichts verloren. Klein, groß, wieder normal, und mit der Taskleiste finde ich alles wieder.',
      },
      {
        sprecher: 'ilona',
        text: 'Ganz genau. Minimieren versteckt nur, Schließen beendet das Programm.',
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    id: 'q3-zwei-fenster',
    station: 'Windows 11 kennenlernen',
    titel: 'Zwei Fenster gleichzeitig',
    beschreibung: 'Du öffnest Editor und Fotos, wechselst über die Taskleiste, verschiebst ein Fenster und schreibst eine Zeile für das Einladungsplakat.',
    kannJetzt: 'Ich kann mehrere Programme öffnen, zwischen ihnen wechseln und Fenster verschieben.',
    ueberleitung: {
      sprecher: 'klaus',
      text: 'Das Plakat hängt, die Fotos sind bereit. Jetzt müssen sie nur noch an ihren Platz, in die richtigen Ordner. Zeigst du mir, wie das geht?',
    },
    start: START,
    intro: [
      {
        sprecher: 'ilona',
        text: 'Am Computer hat man oft mehrere Programme gleichzeitig offen. Wir öffnen jetzt zwei: den Editor zum Schreiben und die Fotos vom Sommerfest. Am Ende schreiben wir die Zeile für das Einladungsplakat.',
      },
    ],
    schritte: [
      {
        sprecher: 'ilona',
        text: 'Öffne zuerst den Editor: Startknopf, dann Kachel „Editor“.',
        tipp: 'Erst der Startknopf unten links, dann die Kachel „Editor“.',
        ziel: ['startmenue:Editor', 'startknopf'],
        bis: { programmOffen: 'Editor' },
      },
      {
        sprecher: 'ilona',
        text: 'Jetzt öffne zusätzlich die „Fotos“. Der Editor muss dafür nicht zu. Startknopf, dann Kachel „Fotos“.',
        tipp: 'Die Kachel mit dem kleinen Landschaftsbild im Startmenü.',
        ziel: ['startmenue:Fotos', 'startknopf'],
        // Waren die Fotos schon offen, reicht es, sie nach vorn zu holen.
        bis: { fenster: 'Fotos', zustand: 'aktiv' },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Schön, die Sommerfest-Fotos! Aber wo ist denn der Editor hin? Der Bildschirm ist voll.',
        },
        text: 'Der Editor ist nicht weg, er liegt nur hinter den Fotos. In der Taskleiste sind beide Programme zu sehen. Klick unten auf das Editor-Symbol, dann kommt er nach vorn.',
        tipp: 'Das Symbol mit dem Blatt und dem Stift in der Taskleiste.',
        ziel: ['taskleiste:Editor'],
        fenster: ['Editor', 'Fotos'],
        bis: { alle: [{ fenster: 'Editor', zustand: 'aktiv' }, { programmOffen: 'Fotos' }] },
      },
      {
        sprecher: 'ilona',
        text: 'So wechselt man zwischen Programmen. Jetzt geht es zurück zu den Fotos: Klick in der Taskleiste auf das Fotos-Symbol.',
        tipp: 'Das kleine Landschaftsbild in der Taskleiste.',
        ziel: ['taskleiste:Fotos'],
        fenster: ['Fotos', 'Editor'],
        bis: { alle: [{ fenster: 'Fotos', zustand: 'aktiv' }, { programmOffen: 'Editor' }] },
      },
      {
        sprecher: 'ilona',
        einwurf: {
          sprecher: 'klaus',
          text: 'Die Fotos verdecken jetzt den Editor. Kann ich ein Fenster auch ein Stück zur Seite schieben?',
        },
        text: 'Ja! Fass das Fenster oben an der Titelleiste an, das ist der Streifen mit dem Namen. Halte die linke Maustaste gedrückt, schiebe die Maus ein Stück und lass dann los.',
        tipp: 'Auf den Namen oben im Fenster zeigen, Maustaste drücken und gedrückt lassen, Maus bewegen, loslassen. Wie beim Ziehen aus Quest 1.',
        ziel: ['titelleiste:Fotos', 'titelleiste:Editor'],
        sichtbar: ['Fotos'],
        bis: { ereignis: 'fenster_verschoben' },
      },
      {
        sprecher: 'ilona',
        text: 'Schön, jetzt schreiben wir die Zeile für das Einladungsplakat. Hol den Editor mit der Taskleiste nach vorn, klick ins weiße Feld und tippe zum Beispiel: Einladung zur Fotoausstellung. Wenn du fertig bist, drück die Enter-Taste.',
        tipp: 'Erst das Editor-Symbol in der Taskleiste, dann ins große weiße Feld klicken und losschreiben. Ein paar Wörter genügen. Zum Schluss die Enter-Taste drücken, sie liegt rechts auf der Tastatur.',
        ziel: ['editor-textfeld', 'taskleiste:Editor'],
        bis: { ereignis: 'text' },
      },
    ],
    // Kein ziel: Wer schon früher etwas tippt, soll trotzdem noch das Wechseln üben.
    erfolg: [
      {
        sprecher: 'klaus',
        text: 'Das Einladungsplakat ist fertig! Zwei Programme offen, hin- und hergewechselt, ein Fenster verschoben. Das hätte ich mir nie zugetraut.',
      },
      {
        sprecher: 'ilona',
        text: 'Das hast du gut gemacht. Du kannst jetzt mit Fenstern umgehen wie am echten Computer.',
      },
    ],
  },
];
