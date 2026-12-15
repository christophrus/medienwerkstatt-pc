import { Lektion, Sprecher, SpielId, Text, Bedingung, Schritt } from '../types';

// Quest 0–2: Erste Schritte, Maus, Tastatur. Die Übungsflächen stehen in src/buehnen/.
// Konvention: Ilona erklärt, Klaus probiert mit und ist auch mal unsicher.

const sag = (sprecher: Sprecher, text: Text) => ({ sprecher, text });

const START = { ort: 'Desktop', explorerOffen: false, pfade: [] as string[] };
const buehne = (spiel: SpielId) => ({ typ: 'spiel' as const, spiel });

function schritt(
  text: Text, tipp: Text, bis: Bedingung, ziel?: string[],
  einwurf?: { sprecher: Sprecher; text: Text },
): Schritt {
  return { sprecher: 'ilona', text, tipp, bis, ...(ziel ? { ziel } : {}), ...(einwurf ? { einwurf } : {}) };
}

// ======================================================================
// QUEST 0 · Hallo, Computer!  (alles ohne Klick)
// ======================================================================
export const QUEST0: Lektion[] = [
  {
    id: 'q0-zeiger',
    station: 'Erste Schritte',
    titel: 'Der Zeiger',
    ohneKlick: true,
    buehne: buehne('zeiger'),
    start: START,
    beschreibung: 'Du bewegst die Maus und machst den Raum hell.',
    kannJetzt: 'Ich kann die Maus bewegen und den Zeiger über den Bildschirm führen.',
    ueberleitung: sag('klaus', 'Schau mal, da hängen Bilder an der Wand! Ob etwas passiert, wenn man mit dem Zeiger darauf zeigt?'),
    intro: [
      sag('ilona',
        'Hallo {name}! Das hier ist ein dunkler Ausstellungsraum. Mit der Maus machen wir ihn gleich hell. Hier kann nichts kaputtgehen.'),
    ],
    schritte: [
      schritt(
        'Leg die Hand auf die Maus. Du musst nichts drücken. Schieb die Maus einfach ein Stück über den Tisch.',
        'Die Maus liegt flach auf dem Tisch. Schieb sie langsam nach links oder rechts. Dann bewegt sich der kleine Pfeil auf dem Bildschirm.',
        { ereignis: 'zeiger_bewegt' }, ['flaeche'],
        sag('klaus', 'Ich traue mich kaum, die Maus anzufassen. Muss ich da fest drücken?')),
      schritt(
        'Prima, der Zeiger bewegt sich! Fahr jetzt im ganzen Raum herum. Wo der Zeiger war, wird es hell.',
        'Wird der Platz auf dem Tisch knapp? Heb die Maus kurz an, setz sie woanders flach wieder ab und schieb weiter.',
        { fortschritt: 32 }, ['flaeche'],
        sag('klaus', 'Schau, wo ich war, wird es hell! Ich male mit Licht.')),
    ],
    ziel: { fortschritt: 32 },
    erfolg: [
      sag('ilona', 'Wunderbar! Der ganze Raum ist hell. Du hast den Zeiger über den Bildschirm geführt.'),
      sag('klaus', 'Das war gar nicht schwer. Und jetzt sieht der Raum richtig schön aus!'),
    ],
  },
  {
    id: 'q0-zeigen',
    station: 'Erste Schritte',
    titel: 'Auf etwas zeigen',
    ohneKlick: true,
    buehne: buehne('zeigen'),
    start: START,
    beschreibung: 'Du zeigst mit dem Zeiger auf große Bilder.',
    kannJetzt: 'Ich kann mit dem Zeiger genau auf etwas zeigen.',
    ueberleitung: sag('klaus',
      'Jetzt weiß ich, wie man zeigt. Aber da schweben Ballons herum. Wie bekommen wir die weg? Vielleicht mit einem Klick?'),
    intro: [
      sag('ilona', 'Der Zeiger kann auf Dinge zeigen. Hier sind vier große Bilder. Wenn du mit dem Zeiger darauf zeigst, freuen sie sich.'),
    ],
    schritte: [
      schritt(
        'Zeig mit dem Zeiger auf die Sonne. Du musst nicht klicken, nur hinzeigen.',
        'Schieb die Maus, bis die Spitze vom Pfeil mitten auf der Sonne liegt. Wird der Platz auf dem Tisch knapp? Heb die Maus kurz an und setz sie woanders wieder ab.',
        { ereignis: 'gezeigt', name: 'sonne' }, ['bild:sonne'],
        sag('klaus', 'Ob die Sonne etwas macht, wenn ich nur hinzeige?')),
      schritt(
        'Sehr gut, die Sonne hat gewackelt! Zeig jetzt auf die Blume.',
        'Die Blume ist das rosa Bild. Führ den Zeiger langsam dorthin.',
        { ereignis: 'gezeigt', name: 'blume' }, ['bild:blume'],
        sag('klaus', 'Sie hat sich richtig gefreut! Ich glaube, die Bilder mögen uns.')),
      schritt(
        'Jetzt fehlen noch das Haus und die Katze. Zeig auf beide.',
        'Das Haus ist unten links, die Katze unten rechts. Du kannst dir Zeit lassen.',
        { fortschritt: 4 }, ['bild:haus', 'bild:katze']),
    ],
    ziel: { fortschritt: 4 },
    erfolg: [
      sag('ilona', 'Prima! Du hast auf alle vier Bilder gezeigt. Alle haben einen goldenen Stern.'),
      sag('klaus', 'Zeigen kann ich jetzt auch!'),
    ],
  },
  {
    id: 'q0-klicken',
    station: 'Erste Schritte',
    titel: 'Klicken',
    ohneKlick: true,
    buehne: buehne('klicken'),
    start: START,
    beschreibung: 'Du klickst mit der linken Maustaste auf Ballons.',
    kannJetzt: 'Ich kann mit der linken Maustaste auf etwas klicken.',
    ueberleitung: sag('klaus',
      'Klicken kann ich jetzt! In meiner Fundkiste liegen Pakete. Die gehen aber nicht auf, wenn ich nur einmal klicke. Ilona, was nun?'),
    intro: [
      sag('ilona',
        'Jetzt lernen wir klicken. Das heißt: Mit dem Zeiger auf etwas zeigen und dann die linke Maustaste einmal kurz drücken. Die linke Taste ist die linke der beiden vorne an der Maus.'),
      sag('klaus', 'Ich will die Ballons platzen lassen! Aber ganz ohne Knall, oder?'),
    ],
    schritte: [
      schritt(
        'Zeig auf einen Ballon und drück einmal kurz die linke Maustaste.',
        'Die Maus hat zwei Tasten. Nimm die linke. Drück sie kurz herunter und lass sofort wieder los. Wenn du danebenklickst, passiert nichts.',
        { ereignis: 'geklickt', name: 'ballon' }, ['ballon']),
      schritt(
        'Der Ballon ist zu Konfetti geworden. Mach so weiter, bis vier Ballons weg sind.',
        'Zeig mitten auf den Ballon und klick einmal mit links. Ein neuer Ballon kommt von selbst.',
        { fortschritt: 4 }, ['ballon'],
        sag('klaus', 'Plopp! Das Konfetti ist schön. Ich mach auch mit!')),
      schritt(
        'Die Ballons werden kleiner. Du schaffst die letzten vier auch. Lass dir Zeit.',
        'Zeig genau auf den Ballon, bevor du klickst. Klappt es nicht gleich, versuch es einfach noch einmal.',
        { fortschritt: 8 }, ['ballon'],
        sag('klaus', 'Huch, ich hab daneben geklickt. Macht nichts, noch mal!')),
    ],
    ziel: { fortschritt: 8 },
    erfolg: [
      sag('ilona', 'Geschafft, alle Ballons sind weg! Du kannst jetzt klicken. Das ist der wichtigste Schritt am Computer.'),
      sag('klaus', 'Im Ausstellungsraum ist jetzt Licht an. Das haben wir zusammen gemacht!'),
    ],
  },
];

// ======================================================================
// QUEST 1 · Klaus' Fundkiste  (die Maus)
// ======================================================================
export const QUEST1: Lektion[] = [
  {
    id: 'q1-doppelklick',
    station: 'Die Maus',
    titel: 'Doppelklick',
    buehne: buehne('doppelklick'),
    start: START,
    beschreibung: 'Du öffnest Geschenkpakete mit einem Doppelklick.',
    kannJetzt: 'Ich kann einen Doppelklick machen: zweimal schnell hintereinander klicken.',
    ueberleitung: sag('klaus',
      'In den Paketen waren Bilder, aber die sind nur schwarz-weiß! Ilona, kann man die ausmalen? Mit der rechten Maustaste soll da etwas gehen …'),
    intro: [
      sag('ilona',
        'In Klaus’ Kiste liegen Geschenkpakete. Sie gehen nur mit einem Doppelklick auf. Doppelklick heißt: zweimal ganz schnell hintereinander mit der linken Maustaste klicken.'),
    ],
    schritte: [
      schritt(
        'Zeig auf ein Paket und klick zweimal schnell hintereinander: klick-klick!',
        'Halte die Maus ganz ruhig und drück die linke Taste zweimal schnell. Die Betreuung kann das Tempo einstellen, wenn es zu schnell geht.',
        { ereignis: 'doppelgeklickt', name: 'paket' }, ['paket'],
        sag('klaus', 'Ich klicke und klicke, aber mein Paket bleibt zu. Ich glaube, ich bin zu langsam!')),
      schritt(
        'Das erste Paket ist offen! Mach jetzt die anderen drei auch auf.',
        'Zweimal ganz schnell klicken, ohne die Maus zu bewegen. Klappt es nicht, wackelt das Paket nur freundlich. Dann versuchst du es noch einmal.',
        { fortschritt: 4 }, ['paket'],
        sag('klaus', 'Bei mir klappt es nur manchmal. Ich versuche es einfach noch mal.')),
    ],
    ziel: { fortschritt: 4 },
    erfolg: [
      sag('ilona', 'Alle vier Pakete sind offen! Ein Doppelklick öffnet am Computer fast alles.'),
      sag('klaus', 'Ein Bild, eine Sonnenblume, ein Fotoapparat und ein Ballon. Das passt perfekt zur Ausstellung!'),
    ],
  },
  {
    id: 'q1-rechtsklick',
    station: 'Die Maus',
    titel: 'Rechtsklick: das geheime Menü',
    buehne: buehne('rechtsklick'),
    start: START,
    beschreibung: 'Du malst ein Bild mit dem Rechtsklick-Menü aus.',
    kannJetzt: 'Ich kann einen Rechtsklick machen und im Menü etwas auswählen.',
    ueberleitung: sag('klaus',
      'Das Bild ist schön bunt! Jetzt liegen noch ganz viele Fotos durcheinander. Die müssen in die richtigen Kisten. Kann man die irgendwie hinschieben?'),
    intro: [
      sag('ilona',
        'Die Maus hat zwei Tasten. Die rechte Taste öffnet fast überall ein geheimes Menü. Das nennt man Rechtsklick. Hier malen wir damit ein Bild aus.'),
    ],
    schritte: [
      schritt(
        'Zeig auf die Sonne oder das Dach und drück die rechte Maustaste.',
        'Die rechte Taste ist die rechte der beiden vorne an der Maus. Drück sie einmal kurz, mit dem Zeiger mitten auf einer Fläche.',
        { ereignis: 'rechtsgeklickt' }, ['flaeche:sonne', 'flaeche:dach', 'flaeche:wand'],
        sag('klaus', 'Hoppla, ich habe links und rechts verwechselt. Bei mir tut sich nichts!')),
      schritt(
        'Ein Menü mit Farben ist aufgegangen. Klick mit der linken Maustaste auf eine Farbe.',
        'Ist das Menü wieder zu? Kein Problem. Mach einfach noch einmal einen Rechtsklick auf eine Fläche.',
        { fortschritt: 1 }, ['farbe:gelb', 'farbe:rot', 'farbe:blau']),
      schritt(
        'Wunderschön! Male noch mehr Flächen an. Jede Fläche hat ihr eigenes Menü.',
        'Rechtsklick auf eine weiße Fläche, dann links auf eine Farbe. Bis vier Flächen bunt sind.',
        { fortschritt: 4 }, ['flaeche:dach', 'flaeche:wand', 'flaeche:himmel', 'flaeche:wiese'],
        sag('klaus', 'Ich male den Himmel lila. Warum nicht?')),
    ],
    ziel: { fortschritt: 4 },
    erfolg: [
      sag('ilona', 'Das Bild ist bunt! Mit der rechten Maustaste öffnet sich ein Menü. Das brauchst du am Computer noch oft.'),
      sag('klaus', 'Mein Haus hat jetzt ein rotes Dach. Das sieht gemütlich aus.'),
    ],
  },
  {
    id: 'q1-ziehen',
    station: 'Die Maus',
    titel: 'Ziehen und Ablegen',
    buehne: buehne('ziehen'),
    start: START,
    beschreibung: 'Du ziehst Fotos in die passenden Kisten.',
    kannJetzt: 'Ich kann etwas mit gedrückter Maustaste ziehen und an einer anderen Stelle ablegen.',
    ueberleitung: sag('klaus',
      'Alle Fotos sind sortiert! Es gibt aber noch eine lange Bildergeschichte vom Sommerfest. Die ist so lang, dass sie gar nicht auf den Bildschirm passt …'),
    intro: [
      sag('ilona',
        'Auf dem Tisch liegen Fotos. Sie sollen in die Kisten: Blumen zu Blumen, Tiere zu Tieren. Dafür ziehen wir sie mit der Maus. Das geht so: Taste gedrückt halten, Maus schieben, Taste loslassen.'),
    ],
    schritte: [
      schritt(
        'Zeig auf ein Foto und halte die linke Maustaste gedrückt. Noch nicht loslassen!',
        'Drück die linke Taste und lass sie nicht los. Das Foto hängt dann an deinem Zeiger.',
        { ereignis: 'geklickt', name: 'foto' }, ['foto'],
        sag('klaus', 'Ich lasse immer zu früh los! Das Foto bleibt dann einfach liegen.')),
      schritt(
        'Schieb die Maus zur passenden Kiste. Dort lässt du die Taste los. Passt das Foto nicht, fliegt es einfach zurück.',
        'Eine Blume gehört in die Kiste „Blumen“, ein Tier in die Kiste „Tiere“. Halte die Taste die ganze Zeit gedrückt, bis du an der Kiste bist.',
        { ereignis: 'abgelegt' }, ['kiste:blumen', 'kiste:tiere'],
        sag('klaus', 'Mein Hund ist wieder zurückgeflogen. Ach so, der gehört ja zu den Tieren! Nicht schlimm.')),
      schritt(
        'Das hat geklappt! Sortiere jetzt alle sechs Fotos in die Kisten.',
        'Drücken, halten, schieben, loslassen. Du hast so viel Zeit, wie du brauchst.',
        { fortschritt: 6 }, ['foto']),
    ],
    ziel: { fortschritt: 6 },
    erfolg: [
      sag('ilona', 'Alle Fotos liegen in den richtigen Kisten. Ziehen und Ablegen brauchst du am Computer ständig.'),
      sag('klaus', 'Blumen links, Tiere rechts. Schön ordentlich!'),
    ],
  },
  {
    id: 'q1-mausrad',
    station: 'Die Maus',
    titel: 'Das Mausrad',
    buehne: buehne('mausrad'),
    start: START,
    beschreibung: 'Du scrollst mit dem Mausrad durch eine lange Bildergeschichte.',
    kannJetzt: 'Ich kann mit dem Mausrad lange Seiten nach unten und oben rollen.',
    ueberleitung: sag('ilona',
      'Das goldene Foto ist gefunden! Für die Ausstellung brauchen wir jetzt noch Namensschilder. Die schreibt man nicht mit der Maus, sondern mit der Tastatur …'),
    intro: [
      sag('ilona',
        'Auf der Maus sitzt zwischen den Tasten ein kleines Rad. Damit rollt man lange Seiten nach unten. Das heißt Scrollen. Hier ist eine lange Bildergeschichte vom Sommerfest.'),
    ],
    schritte: [
      schritt(
        'Leg einen Finger auf das Mausrad und dreh es ein Stück zu dir hin.',
        'Das Rad liegt zwischen den beiden Maustasten. Dreh es langsam zu dir hin. Der Zeiger sollte dabei auf dem Bild stehen.',
        { ereignis: 'gescrollt' }, ['geschichte'],
        sag('klaus', 'Das Rad ist ja ganz leicht zu drehen. Ich fühle ein kleines Klicken dabei.')),
      schritt(
        'Prima, die Geschichte geht weiter! Dreh noch ein Stück, bis du bei der Hälfte bist.',
        'Es geht nach oben statt nach unten? Dann dreh das Rad einfach andersherum.',
        { fortschritt: 4 }, ['geschichte'],
        sag('klaus', 'Ich habe in die falsche Richtung gedreht, jetzt bin ich wieder ganz oben! Macht nichts, andersrum.')),
      schritt(
        'Ganz unten ist etwas versteckt. Dreh weiter, bis du es findest.',
        'Dreh das Rad immer weiter zu dir hin. Das Bild ganz unten leuchtet golden.',
        { fortschritt: 8 }, ['geschichte']),
    ],
    ziel: { fortschritt: 8 },
    erfolg: [
      sag('ilona', 'Du hast das goldene Foto gefunden! Mit dem Mausrad kommst du durch jede lange Seite.'),
      sag('klaus', 'Das Sommerfest war wirklich schön. Dieses Foto kommt in die Mitte der Ausstellung!'),
    ],
  },
];

// ======================================================================
// QUEST 2 · Ein Schild für die Ausstellung  (die Tastatur)
// ======================================================================
export const QUEST2: Lektion[] = [
  {
    id: 'q2-tasten',
    station: 'Die Tastatur',
    titel: 'Tasten entdecken',
    buehne: buehne('tasten'),
    start: START,
    beschreibung: 'Du probierst Tasten aus und suchst bestimmte Tasten.',
    kannJetzt: 'Ich kann Tasten drücken und kenne die Leertaste und die Enter-Taste.',
    ueberleitung: sag('klaus',
      'Jetzt kenne ich ein paar Tasten! Auf das Schild soll aber mein Name. Wo finde ich da bloß die richtigen Buchstaben?'),
    intro: [
      sag('ilona', 'Das ist die Tastatur. Mit ihr schreibt man Buchstaben, Wörter und ganze Briefe. Unten auf dem Bildschirm siehst du eine kleine Kopie davon. Sie hilft dir beim Suchen.'),
    ],
    schritte: [
      schritt(
        'Drück eine beliebige Taste auf deiner Tastatur. Es ist keine falsch.',
        'Such dir eine Taste aus und drück sie kurz mit einem Finger. Die Taste erscheint dann riesig auf dem Bildschirm.',
        { ereignis: 'taste' }, ['taste:a'],
        sag('klaus', 'Darf ich da wirklich einfach draufdrücken? Geht dann auch nichts kaputt?')),
      schritt(
        'Sehr gut! Probier noch ein paar andere Tasten aus. Du brauchst fünf verschiedene.',
        'Jede Taste zählt, ob Buchstabe, Zahl oder etwas anderes. Die Tasten unten leuchten kurz auf, wenn du sie drückst.',
        { fortschritt: 5 }),
      schritt(
        'Jetzt suchen wir eine bestimmte Taste: das A. Es leuchtet unten auf der kleinen Tastatur sanft gelb.',
        'Das A liegt links in der mittleren Buchstabenreihe. Such auf deiner Tastatur nach dem A und drück es.',
        { fortschritt: 6 }, ['taste:naechste', 'taste:a'],
        sag('klaus', 'Ich habe erst das P erwischt. Das A ist doch ganz woanders. Noch mal!')),
      schritt(
        'Die lange Taste ganz unten ist die Leertaste. Sie macht Abstand zwischen zwei Wörtern. Drück sie einmal.',
        'Die Leertaste ist die größte Taste. Du kannst sie mit dem Daumen drücken.',
        { fortschritt: 7 }, ['taste:naechste', 'taste:leer']),
      schritt(
        'Und die Enter-Taste, sie liegt rechts. Sie heißt: Fertig, weiter! Drück sie auch.',
        'Die Enter-Taste ist groß und liegt auf der rechten Seite. Oft hat sie einen Pfeil, der nach links geknickt ist.',
        { fortschritt: 8 }, ['taste:naechste', 'taste:enter']),
    ],
    ziel: { fortschritt: 8 },
    erfolg: [
      sag('ilona', 'Das A, die Leertaste und die Enter-Taste: gefunden! Du kennst die Tastatur jetzt ein bisschen.'),
      sag('klaus', 'Die Tastatur beißt gar nicht. Sie ist sogar ganz nett!'),
    ],
  },
  {
    id: 'q2-name',
    station: 'Die Tastatur',
    titel: 'Mein Name',
    buehne: buehne('name'),
    start: START,
    beschreibung: 'Du tippst deinen eigenen Namen.',
    kannJetzt: 'Ich kann meinen Namen auf der Tastatur tippen.',
    ueberleitung: sag('klaus',
      'Oje, ich habe mich vertippt, und jetzt steht da ein falscher Buchstabe auf meinem Schild. Gibt es am Computer einen Radiergummi?'),
    intro: [
      sag('ilona', 'Auf das Namensschild soll dein Name: {name}. Du suchst die Buchstaben nacheinander auf der Tastatur. Der nächste Buchstabe steht groß da und leuchtet auf der kleinen Tastatur gelb.'),
    ],
    schritte: [
      schritt(
        'Such den ersten Buchstaben und drück ihn auf deiner Tastatur.',
        'Schau, welcher Buchstabe gelb leuchtet, und such ihn auf deiner Tastatur. Es ist egal, ob du ihn klein schreibst.',
        { fortschritt: 1 }, ['taste:naechste'],
        sag('klaus', 'Ich suche gerade den ersten Buchstaben von meinem Namen. Wo ist der nur?')),
      schritt(
        'Gut! Jetzt der nächste Buchstabe und so weiter. Es drängt dich keiner.',
        'Drückst du einen anderen Buchstaben, passiert nichts. Such einfach den gelben.',
        { fortschritt: 50 }, ['taste:naechste']),
      schritt(
        'Du bist bald fertig! Tipp die letzten Buchstaben.',
        'Such den gelben Buchstaben und drück ihn. Dann ist dein Name komplett.',
        { fortschritt: 100 }, ['taste:naechste']),
    ],
    ziel: { fortschritt: 100 },
    erfolg: [
      sag('ilona', 'Da steht dein Name: {name}! Am Anfang gehört eigentlich ein großer Buchstabe hin. Das lernen wir noch. Kleine Buchstaben sind jetzt völlig in Ordnung.'),
      sag('klaus', 'Ich habe meinen Namen auch getippt. Er sieht richtig gut aus!'),
    ],
  },
  {
    id: 'q2-radiergummi',
    station: 'Die Tastatur',
    titel: 'Der Radiergummi',
    buehne: buehne('radiergummi'),
    start: START,
    beschreibung: 'Du löschst falsche Buchstaben und machst Abstand zwischen Wörtern.',
    kannJetzt: 'Ich kann mit der Rücktaste Buchstaben löschen und mit der Leertaste Abstand machen.',
    ueberleitung: sag('ilona',
      'Jetzt fehlt nur noch der große Anfangsbuchstabe. Dafür gibt es die Umschalt-Taste. Mit ihr wird aus einem a ein A. Dann hängen wir das Schild auf!'),
    intro: [
      sag('ilona',
        'Beim Tippen passiert es jedem: Ein Buchstabe ist zu viel. Dafür gibt es die Rücktaste. Sie ist der Radiergummi der Tastatur und liegt oben rechts.'),
    ],
    schritte: [
      schritt(
        'Am Ende vom Wort sind drei orange Buchstaben zu viel. Drück die Rücktaste. Dann verschwindet der letzte.',
        'Die Rücktaste hat einen Pfeil nach links. Sie liegt oben rechts, über der Enter-Taste.',
        { fortschritt: 1 }, ['taste:backspace'],
        sag('klaus', 'Hier sind lauter orange Buchstaben, die gar nicht dahin gehören. Weg damit!')),
      schritt(
        'Drück die Rücktaste noch zweimal, bis die orangen Buchstaben ganz weg sind.',
        'Pro Druck verschwindet ein Buchstabe. Drück so oft, bis nur noch „Sommerfest“ da steht.',
        { fortschritt: 3 }, ['taste:backspace'],
        sag('klaus', 'Huch, jetzt habe ich zu viel weggemacht! Dann tippe ich es einfach wieder hin.')),
      schritt(
        'Jetzt steht „Sommerfest“ da. Wir wollen noch ein zweites Wort. Dazwischen kommt ein Abstand: Drück die Leertaste.',
        'Die Leertaste ist die lange Taste ganz unten. Ein Druck macht einen Abstand.',
        { fortschritt: 4 }, ['taste:leer', 'taste:naechste']),
      schritt(
        'Jetzt tippst du das zweite Wort: Foto. Groß oder klein ist hier egal.',
        'Such nacheinander die gelben Buchstaben. Hast du dich vertippt, hilft die Rücktaste.',
        { fortschritt: 8 }, ['taste:naechste']),
    ],
    ziel: { fortschritt: 8 },
    erfolg: [
      sag('ilona', 'Sehr schön, zwei Wörter mit Abstand! Fehler sind am Computer nicht schlimm: Mit der Rücktaste ist alles wieder gut.'),
      sag('klaus', 'Radieren und Abstand machen kann ich jetzt auch.'),
    ],
  },
  {
    id: 'q2-grossschreiben',
    station: 'Die Tastatur',
    titel: 'Große Buchstaben',
    buehne: buehne('grossschreiben'),
    start: START,
    beschreibung: 'Du schreibst große Buchstaben und hängst ein Namensschild auf.',
    kannJetzt: 'Ich kann mit der Umschalt-Taste große Buchstaben schreiben und mit Enter bestätigen.',
    ueberleitung: sag('klaus', 'Das Schild hängt an der Wand! Und gleich sieht der Bildschirm ganz anders aus, wie bei einem richtigen Computer mit Windows. Kommst du mit?'),
    intro: [
      sag('ilona',
        'Namen schreibt man mit einem großen Anfangsbuchstaben. Dafür gibt es die Umschalt-Taste. Sie hat einen dicken Pfeil nach oben und liegt links unten.'),
    ],
    schritte: [
      schritt(
        'Halte die Umschalt-Taste mit einem Finger gedrückt. Drück mit dem anderen Finger das A.',
        'Zuerst Umschalt festhalten, dann dazu das A drücken. Beide Tasten sind gleichzeitig unten. Dann erst loslassen.',
        { fortschritt: 1 }, ['taste:naechste', 'taste:shift'],
        sag('klaus', 'Zwei Tasten gleichzeitig? Dafür brauche ich ja zwei Finger. Dann geht es los!')),
      schritt(
        'Ein großes A! Noch einmal: Umschalt festhalten und diesmal das S drücken.',
        'Umschalt gedrückt halten, S dazu drücken. Kam ein kleines s? Dann hast du die Umschalt-Taste zu früh losgelassen.',
        { fortschritt: 2 }, ['taste:naechste', 'taste:shift']),
      schritt(
        'Jetzt das Namensschild. Fang mit einem großen Buchstaben an, zum Beispiel A für „Ausstellung“ oder den Anfang deines Namens.',
        'Umschalt festhalten und den ersten Buchstaben drücken. Danach tippst du ganz normal weiter.',
        { fortschritt: 3 }, ['taste:shift', 'schild'],
        sag('klaus', 'Auf mein Schild kommt „Klaus“, mit einem großen K. Ich bin gespannt!')),
      schritt(
        'Schreib das Wort zu Ende. Wenn es fertig ist, drück die Enter-Taste. Dann hängt das Schild.',
        'Hast du dich vertippt? Die Rücktaste löscht den letzten Buchstaben. Ist alles gut, drück Enter.',
        { fortschritt: 4 }, ['taste:enter', 'schild']),
    ],
    ziel: { fortschritt: 4 },
    erfolg: [
      sag('ilona', 'Das Schild hängt! Mit der Umschalt-Taste schreibst du große Buchstaben, und mit Enter bestätigst du.'),
      sag('klaus', 'Das sieht richtig professionell aus. Fast wie in einem Museum!'),
    ],
  },
];
