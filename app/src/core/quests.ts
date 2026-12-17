import { Quest } from './types';

/**
 * Die Rahmengeschichte „Die Ausstellung“: Die Werkstatt plant eine Fotoausstellung
 * vom Sommerfest. Klaus soll helfen, kennt sich aber mit Computern nicht aus.
 * Ilona zeigt ihm (und uns) alles. Jede Quest bringt die Ausstellung ein Stück weiter.
 *
 * Platzhalter in Texten: {name} = Name aus dem Profil.
 */
export const QUESTS: Quest[] = [
  {
    id: 'q0', nummer: 0, titel: 'Hallo, Computer!', station: 'Erste Schritte',
    lektionen: ['q0-zeiger', 'q0-zeigen', 'q0-klicken'],
    anfang: [
      { sprecher: 'klaus', text: 'Hallo {name}! Stell dir vor: Wir machen eine Ausstellung mit den Fotos vom Sommerfest. Und ich soll das am Computer vorbereiten. Ich hab aber noch nie an so einem Ding gesessen!' },
      { sprecher: 'ilona', text: 'Keine Sorge, Klaus. Wir lernen das ganz in Ruhe zusammen, Schritt für Schritt. {name} hilft uns dabei. Hier kann nichts kaputtgehen.' },
    ],
    ende: [
      { sprecher: 'klaus', text: 'Ich kann die Maus bewegen und klicken! Schau mal, im Ausstellungsraum ist jetzt Licht an.' },
    ],
    belohnung: { titel: 'Licht an!', symbol: '💡', beschreibung: 'Der Ausstellungsraum ist offen und hell.' },
  },
  {
    id: 'q1', nummer: 1, titel: 'Klaus’ Fundkiste', station: 'Die Maus',
    lektionen: ['q1-doppelklick', 'q1-rechtsklick', 'q1-ziehen', 'q1-mausrad'],
    anfang: [
      { sprecher: 'klaus', text: 'Ich habe eine Kiste mit Sachen für die Ausstellung gefunden. Da sind Pakete drin, Bilder, Fotos … aber wie bekomme ich die mit der Maus auf?' },
      { sprecher: 'ilona', text: 'Die Maus kann noch viel mehr als nur klicken. Das schauen wir uns jetzt an.' },
    ],
    ende: [
      { sprecher: 'klaus', text: 'Alles ausgepackt und sortiert! Die Fotos liegen bereit.' },
    ],
    belohnung: { titel: 'Die Fotos sind da', symbol: '🖼️', beschreibung: 'Alle Fotos sind ausgepackt und sortiert.' },
  },
  {
    id: 'q2', nummer: 2, titel: 'Ein Schild für die Ausstellung', station: 'Die Tastatur',
    lektionen: ['q2-tasten', 'q2-name', 'q2-radiergummi', 'q2-grossschreiben'],
    anfang: [
      { sprecher: 'ilona', text: 'Jede Ausstellung braucht Namensschilder. Darauf soll stehen, wer mitgemacht hat. Dafür brauchen wir die Tastatur.' },
      { sprecher: 'klaus', text: 'Die vielen Tasten! Ob ich da meinen Namen finde?' },
    ],
    ende: [
      { sprecher: 'ilona', text: 'Das Schild mit deinem Namen hängt jetzt an der Ausstellungswand. Sieht gut aus!' },
    ],
    belohnung: { titel: 'Namensschild', symbol: '🏷️', beschreibung: 'Dein Name steht an der Ausstellungswand.' },
  },
  {
    id: 'q3', nummer: 3, titel: 'Unterwegs in Windows', station: 'Windows 11 kennenlernen',
    lektionen: ['q3-tour', 'q3-programm', 'q3-fenster-gross-klein', 'q3-zwei-fenster'],
    anfang: [
      { sprecher: 'klaus', text: 'Jetzt sieht der Bildschirm aus wie ein richtiger Computer! Da sind ganz viele Symbole und unten eine Leiste. Was ist das alles?' },
      { sprecher: 'ilona', text: 'Das ist Windows, so heißt das Programm, das den Computer steuert. Wir schauen uns alles in Ruhe an. Danach machen wir das Einladungsplakat.' },
    ],
    ende: [
      { sprecher: 'klaus', text: 'Ich kann Programme öffnen und Fenster hin- und herschieben. Und das Einladungsplakat ist fertig!' },
    ],
    belohnung: { titel: 'Einladungsplakat', symbol: '📜', beschreibung: 'Die Einladung zur Ausstellung hängt aus.' },
  },
  {
    id: 'q4', nummer: 4, titel: 'Die Fotos kommen an ihren Platz', station: 'Ordner & Dateien',
    lektionen: ['explorer-kennenlernen', 'ordner-erstellen', 'datei-speichern', 'datei-aendern', 'datei-umbenennen', 'datei-kopieren', 'datei-ziehen', 'mehrere-ziehen', 'loeschen-wiederherstellen'],
    anfang: [
      { sprecher: 'klaus', text: 'Fast geschafft! Jetzt müssen die Fotos nur noch ordentlich in einen Ordner für die Ausstellung.' },
      { sprecher: 'ilona', text: 'Ordner sind wie Mappen im Regal. Ich zeige dir, wie man sie anlegt und Dateien hineinlegt.' },
    ],
    ende: [
      { sprecher: 'ilona', text: 'Die Ausstellung ist eröffnet! Und das alles hast du am Computer vorbereitet. Herzlichen Glückwunsch, {name}!' },
      { sprecher: 'klaus', text: 'Danke, dass du mir geholfen hast! Allein hätte ich das nie geschafft.' },
    ],
    belohnung: { titel: 'Ausstellung eröffnet', symbol: '🎉', beschreibung: 'Die Fotoausstellung vom Sommerfest ist eröffnet.' },
  },
];

export function questFuer(lektionId: string): Quest | undefined {
  return QUESTS.find((q) => q.lektionen.includes(lektionId));
}

/** Empfohlene nächste Lektion: die erste noch nicht erledigte auf dem Weg. */
export function naechsteLektion(erledigt: string[]): string | undefined {
  for (const q of QUESTS) for (const id of q.lektionen) if (!erledigt.includes(id)) return id;
  return undefined;
}

/** Lektion, die auf `id` folgt (über Quest-Grenzen hinweg). */
export function folgeLektion(id: string): string | undefined {
  const alle = QUESTS.flatMap((q) => q.lektionen);
  const i = alle.indexOf(id);
  return i >= 0 ? alle[i + 1] : undefined;
}

/** Was bei der Feier am Ende der Station gesprochen wird */
export function feierText(q: Quest): string {
  return `Geschafft! Ein neues Stück für die Ausstellung: ${q.belohnung.titel} – ${q.belohnung.beschreibung}`;
}

/** Text mit Platzhaltern füllen. */
export function fuelle(text: string, name: string): string {
  return text.replace(/\{name\}/g, name);
}
