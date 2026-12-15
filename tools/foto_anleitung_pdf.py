"""Erzeugt docs/Foto-Anleitung-Ilona-Klaus.pdf (Anleitung für die Posen-Fotos).

Aufruf (aus dem Projektordner):  python tools/foto_anleitung_pdf.py
"""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (Image, KeepTogether, PageBreak, Paragraph,
                                SimpleDocTemplate, Spacer, Table, TableStyle)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "Foto-Anleitung-Ilona-Klaus.pdf"
CHARS = ROOT / "chars"

FONTS = Path("C:/Windows/Fonts")
pdfmetrics.registerFont(TTFont("Seg", str(FONTS / "segoeui.ttf")))
pdfmetrics.registerFont(TTFont("SegB", str(FONTS / "segoeuib.ttf")))
pdfmetrics.registerFont(TTFont("SegI", str(FONTS / "segoeuii.ttf")))
pdfmetrics.registerFontFamily("Seg", normal="Seg", bold="SegB", italic="SegI", boldItalic="SegB")

ACCENT = colors.HexColor("#3b6e8f")
SOFT = colors.HexColor("#eef3f7")
LINE = colors.HexColor("#c9d6e0")

H1 = ParagraphStyle("h1", fontName="SegB", fontSize=22, leading=27, textColor=ACCENT, spaceAfter=4)
SUB = ParagraphStyle("sub", fontName="Seg", fontSize=12, leading=16, textColor=colors.HexColor("#555555"), spaceAfter=14)
H2 = ParagraphStyle("h2", fontName="SegB", fontSize=15, leading=19, textColor=ACCENT, spaceBefore=12, spaceAfter=6)
BODY = ParagraphStyle("body", fontName="Seg", fontSize=10.5, leading=15, spaceAfter=5)
BUL = ParagraphStyle("bul", parent=BODY, leftIndent=12, bulletIndent=0, spaceAfter=3)
CELL = ParagraphStyle("cell", fontName="Seg", fontSize=9.5, leading=13)
CELLB = ParagraphStyle("cellb", parent=CELL, fontName="SegB")
CAP = ParagraphStyle("cap", fontName="SegI", fontSize=9, leading=12, alignment=TA_CENTER, textColor=colors.HexColor("#555555"))
BOX = ParagraphStyle("box", parent=BODY, spaceAfter=0)


def p(text, style=BODY):
    return Paragraph(text, style)


def bullets(items):
    return [Paragraph(t, BUL, bulletText="•") for t in items]


def checkbox_list(items):
    return [Paragraph(t, BUL, bulletText="□") for t in items]


def infobox(text):
    t = Table([[Paragraph(text, BOX)]], colWidths=[170 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), SOFT),
        ("BOX", (0, 0), (-1, -1), 0.8, ACCENT),
        ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


def table(rows, widths):
    data = [[Paragraph(c, CELLB if i == 0 else CELL) for c in r] for i, r in enumerate(rows)]
    t = Table(data, colWidths=[w * mm for w in widths], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), SOFT),
        ("GRID", (0, 0), (-1, -1), 0.5, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return t


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Seg", 8.5)
    canvas.setFillColor(colors.HexColor("#888888"))
    canvas.drawString(20 * mm, 12 * mm, "PC-Werkstatt · Foto-Anleitung Ilona & Klaus")
    canvas.drawRightString(190 * mm, 12 * mm, f"Seite {doc.page}")
    canvas.restoreState()


POSEN_BEIDE = [
    ["Datei-Name", "Pose", "So sieht es aus", "Wofür in der App"],
    ["…_neutral", "Neutral, zugewandt", "Schaut freundlich direkt in die Kamera, Arme locker unten.", "Standardbild, Erklären"],
    ["…_zeigt-links", "Zeigt nach links", "Ein Arm zeigt deutlich zur Seite (aus Sicht der Kamera nach links), Kopf schaut mit.", "Auf etwas im Bildschirm hinweisen"],
    ["…_zeigt-rechts", "Zeigt nach rechts", "Wie oben, zur anderen Seite.", "Auf etwas im Bildschirm hinweisen"],
    ["…_zeigt-unten", "Zeigt nach unten", "Arm zeigt schräg nach unten, Kopf leicht gesenkt.", "Hinweis auf die Taskleiste / den unteren Rand"],
    ["…_nachdenklich", "Nachdenklich", "Hand am Kinn oder Kopf leicht schief gelegt.", "„Möchtest du einen Tipp?“"],
    ["…_freut-sich", "Freut sich", "Beide Arme hoch, Kopf leicht nach oben.", "Aufgabe geschafft"],
    ["…_winkt", "Winkt", "Ein Arm erhoben wie zum Winken. Gern 2–3 Bilder mit unterschiedlicher Armhöhe.", "Begrüßung und Abschied"],
    ["…_doest", "Döst / Pause", "Kopf zur Seite geneigt, Augen-Bereich abgewandt, entspannt hängend.", "Pausenbildschirm"],
]

POSEN_KLAUS = [
    ["Datei-Name", "Pose", "So sieht es aus", "Wofür in der App"],
    ["klaus_huch", "Huch! (erschrocken)", "Beide Hände an den Kopf oder hochgerissen, Oberkörper leicht zurück.", "Klaus macht vor, dass Fehler passieren dürfen"],
    ["klaus_verwirrt", "Verwirrt", "Kratzt sich am Kopf (Hand an der Mütze), Kopf schief.", "„Wo war nochmal der Papierkorb?“"],
    ["klaus_erleichtert", "Erleichtert", "Schultern sinken, Kopf leicht gesenkt, Arme locker.", "„Zum Glück kann man das rückgängig machen!“"],
]

POSEN_EXTRA = [
    ["Datei-Name", "Motiv", "So sieht es aus", "Wofür in der App"],
    ["ilona_hand-zeigt / klaus_hand-zeigt", "Nur die Hand, zeigend", "Nahaufnahme der Hand (mit etwas Arm und Faden), schräg nach oben links zeigend – wie ein Mauszeiger.", "Die Hand der Figur zeigt beim Vormachen, wohin man klicken muss"],
    ["ilona_hand-klickt / klaus_hand-klickt", "Nur die Hand, „drückend“", "Wie oben, aber leicht nach vorn/unten geneigt, als würde sie etwas drücken.", "Klick-Moment beim Vormachen"],
    ["duo_begruessung", "Beide zusammen", "Ilona und Klaus nebeneinander, beide winken oder schauen in die Kamera.", "Startbildschirm, Profilauswahl"],
    ["duo_jubel", "Beide zusammen", "Beide freuen sich, Arme hoch.", "Station abgeschlossen, Lernpass"],
]


def build():
    doc = SimpleDocTemplate(str(OUT), pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm,
                            topMargin=18 * mm, bottomMargin=20 * mm,
                            title="Foto-Anleitung Ilona & Klaus", author="PC-Werkstatt")
    s = []

    # --- Seite 1: Worum geht es ---
    s.append(p("Fotoshooting mit Ilona &amp; Klaus", H1))
    s.append(p("Anleitung für die Posen-Fotos der Lernsoftware „PC-Werkstatt“", SUB))

    imgs = []
    for name in ("ilona", "klaus"):
        f = CHARS / f"{name}.jpg"
        if f.exists():
            imgs.append([Image(str(f), width=70 * mm, height=56 * mm, kind="proportional"),
                         p(f"So sieht {name.capitalize()} bisher aus", CAP)])
    if imgs:
        t = Table([[imgs[0][0], imgs[1][0]], [imgs[0][1], imgs[1][1]]], colWidths=[85 * mm, 85 * mm])
        t.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER")]))
        s += [t, Spacer(1, 8)]

    s.append(p("Worum geht es?", H2))
    s.append(p("In der Lernsoftware begleiten <b>Ilona</b> und <b>Klaus</b> die Teilnehmenden. "
               "<b>Ilona erklärt</b>, wie etwas geht, und freut sich mit. <b>Klaus lernt mit</b>: Er ist auch neu am PC, "
               "macht mal etwas falsch und zeigt, dass man das wieder reparieren kann."))
    s.append(p("Damit die beiden in der App lebendig wirken, brauchen wir von jeder Figur mehrere Fotos in "
               "verschiedenen Haltungen („Posen“). Die bisherigen Bilder sind schön, aber zu klein und haben den "
               "Rahmen schon mit drauf."))
    s.append(infobox("<b>Das Wichtigste in Kürze:</b> ruhiger, einfarbiger Hintergrund · <b>ohne</b> den Bildschirm-Rahmen · "
                     "Stativ und immer gleicher Abstand · weiches Licht ohne Blitz · pro Pose 3–5 Fotos · "
                     "Dateien wie in dieser Anleitung benennen."))

    s.append(p("Wer macht was? (Vorschlag)", H2))
    s.append(table([
        ["Aufgabe", "Was ist zu tun?"],
        ["Puppenspiel", "Führt Ilona bzw. Klaus in die Pose. Achtet darauf, dass die eigenen Hände nicht im Bild sind."],
        ["Kamera", "Bedient Kamera oder Handy auf dem Stativ, löst aus, kontrolliert die Schärfe."],
        ["Licht &amp; Hintergrund", "Baut Hintergrund und Licht auf, achtet auf Schatten und Falten."],
        ["Liste &amp; Auswahl", "Hakt auf der Checkliste (letzte Seite) ab, was fertig ist, und sucht später das beste Foto aus."],
    ], [45, 125]))
    s.append(p("Die Rollen können gern zwischendurch getauscht werden. Niemand muss vor die Kamera.", BODY))

    s.append(PageBreak())

    # --- Seite 2: Aufbau ---
    s.append(p("1. Aufbau", H2))
    s += bullets([
        "<b>Hintergrund:</b> einfarbig und ruhig, am besten ein glattes <b>hellgraues oder weißes</b> Tuch oder Plakat. "
        "Wenn vorhanden, geht auch ein <b>grüner Stoff (Greenscreen)</b>. Falten glatt ziehen. "
        "Wichtig: Der Hintergrund soll sich farblich deutlich von Haaren, Mütze und Kleidung abheben.",
        "<b>Kein Rahmen:</b> Bitte <b>ohne</b> den Bildschirm-förmigen Ausschnitt fotografieren. "
        "Den Rahmen zeichnet die App selbst um die Figur. So können wir die Figuren auch freistellen.",
        "<b>Abstand zum Hintergrund:</b> Die Figur etwa 1 Meter vor dem Hintergrund aufhängen, dann gibt es keine Schatten darauf.",
        "<b>Fäden:</b> Die Marionettenfäden dürfen sichtbar sein, das gehört dazu. Aber in allen Bildern ungefähr gleich.",
    ])

    s.append(p("2. Kamera", H2))
    s += bullets([
        "Kamera oder gutes Handy, immer auf einem <b>Stativ</b>. Höhe: auf <b>Augenhöhe der Figur</b>.",
        "<b>Abstand und Position mit Klebeband auf dem Boden markieren</b>, damit alle Bilder gleich groß werden.",
        "<b>Bildausschnitt:</b> Kopf und Oberkörper bis etwa zur Hüfte, wie auf den bisherigen Fotos. "
        "Rundherum etwas Platz lassen, besonders oben (für erhobene Arme). Lieber zu viel Rand als zu wenig.",
        "<b>Querformat</b>, höchste Auflösung (mindestens 2000 Pixel an der langen Seite). Format JPG in bester Qualität, "
        "wenn möglich zusätzlich RAW.",
        "<b>Kein Blitz</b>, kein Zoom, kein Filter, kein Porträt-Modus mit unscharfem Hintergrund.",
        "Schärfe auf das <b>Gesicht</b> legen. Nach den ersten Fotos am großen Bildschirm prüfen.",
    ])

    s.append(p("3. Licht", H2))
    s += bullets([
        "Weiches, gleichmäßiges Licht: Tageslicht am Fenster (keine direkte Sonne) oder zwei Lampen links und rechts schräg vorn.",
        "Keine harten Schatten im Gesicht, kein Gegenlicht.",
        "<b>Für alle Fotos dasselbe Licht</b>, also möglichst alles an einem Termin fotografieren.",
    ])

    s.append(p("4. Beim Fotografieren", H2))
    s += bullets([
        "Pro Pose <b>3–5 Fotos</b> machen, die Pose dazwischen leicht verändern. Ausgesucht wird später.",
        "Die Posen dürfen <b>deutlich und übertrieben</b> sein, wie im Puppentheater. Kleine Bilder in der App müssen sie gut erkennen lassen.",
        "Hände der Puppenspieler*innen und Personen nicht im Bild.",
        "Zum Schluss ein „Kontroll-Foto“ mit einem Zettel, auf dem Datum und Figur stehen. Das hilft beim Sortieren.",
    ])

    s.append(PageBreak())

    # --- Seite 3: Posen ---
    s.append(p("5. Die Posen", H2))
    s.append(p("<b>Für Ilona und Klaus</b> (Datei-Name beginnt mit <i>ilona_</i> bzw. <i>klaus_</i>):"))
    s.append(table(POSEN_BEIDE, [30, 30, 62, 48]))
    s.append(Spacer(1, 8))
    s.append(KeepTogether([
        p("<b>Nur für Klaus</b> (er lernt mit und darf sich auch mal vertun):"),
        table(POSEN_KLAUS, [30, 30, 62, 48]),
    ]))
    s.append(Spacer(1, 8))
    s.append(KeepTogether([
        p("<b>Hände und gemeinsame Bilder:</b>"),
        table(POSEN_EXTRA, [40, 28, 56, 46]),
    ]))
    s.append(Spacer(1, 6))
    s.append(infobox("<b>Wenn die Zeit knapp ist,</b> zuerst diese Posen: neutral, zeigt-links, zeigt-rechts, freut-sich, "
                     "nachdenklich, winkt (beide), dazu klaus_huch und je eine zeigende Hand. Damit kann die App schon arbeiten."))

    s.append(PageBreak())

    # --- Seite 4: Abgabe + Checkliste ---
    s.append(p("6. Dateien benennen und abgeben", H2))
    s += bullets([
        "Name nach dem Schema <b>figur_pose_nummer.jpg</b>, z. B. <i>ilona_winkt_01.jpg</i>, <i>klaus_huch_03.jpg</i>.",
        "Nur Kleinbuchstaben, keine Umlaute und keine Leerzeichen (ä → ae, ö → oe, ü → ue, ß → ss).",
        "Alle Fotos (auch die nicht so guten) in einen Ordner <b>posen</b> legen, darin je ein Unterordner "
        "<b>ilona</b>, <b>klaus</b> und <b>duo</b>.",
        "Die <b>beste Aufnahme</b> jeder Pose zusätzlich mit „_beste“ kennzeichnen, z. B. <i>ilona_winkt_beste.jpg</i>.",
        "Den Ordner per USB-Stick an die Software-Entwicklung geben. Die Bilder kommen dann in den Projektordner "
        "<i>chars/posen/</i>.",
    ])

    s.append(p("Optional, wenn Lust und Zeit da ist", H2))
    s += bullets([
        "<b>Kurze Videos</b> (3–5 Sekunden, ohne Ton) von „winkt“ und „freut sich“. Gleicher Aufbau wie bei den Fotos.",
        "Ein Foto vom <b>Original-Rahmen</b> (der Bildschirm-Ausschnitt) allein, von vorn und gerade. Dann kann die App ihn nachbilden.",
        "Behind-the-Scenes-Fotos vom Shooting. Personen nur mit deren Einverständnis.",
    ])

    s.append(p("Checkliste", H2))
    rows = [["Pose", "Ilona", "Klaus"]]
    for r in POSEN_BEIDE[1:]:
        rows.append([r[1], "□", "□"])
    for r in POSEN_KLAUS[1:]:
        rows.append([r[1], "–", "□"])
    rows += [["Hand zeigt", "□", "□"], ["Hand klickt", "□", "□"],
             ["Duo: Begrüßung", "□ (beide)", ""], ["Duo: Jubel", "□ (beide)", ""]]
    data = [[Paragraph(c, CELLB if i == 0 else CELL) for c in r] for i, r in enumerate(rows)]
    t = Table(data, colWidths=[80 * mm, 40 * mm, 40 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), SOFT), ("GRID", (0, 0), (-1, -1), 0.5, LINE),
        ("ALIGN", (1, 0), (-1, -1), "CENTER"),
        ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    s.append(t)
    s.append(Spacer(1, 10))
    s.append(p("Vielen Dank! Ihr gebt Ilona und Klaus damit ihr Gesicht in der Lernsoftware.", CAP))

    doc.build(s, onFirstPage=footer, onLaterPages=footer)
    print(OUT)


if __name__ == "__main__":
    build()
