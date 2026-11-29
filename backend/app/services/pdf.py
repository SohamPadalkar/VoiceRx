from io import BytesIO
from datetime import datetime, timedelta, timezone
from xml.sax.saxutils import escape

import re
from pathlib import Path

from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

from reportlab.lib import colors
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import (
    getSampleStyleSheet,
    ParagraphStyle,
)
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    KeepTogether,
    HRFlowable,
)

from app.schemas.prescription import ConfirmedPrescription


PRIMARY = colors.HexColor("#0F766E")
INK = colors.HexColor("#1E293B")
MUTED = colors.HexColor("#64748B")
LINE = colors.HexColor("#E2E8F0")
LIGHT = colors.HexColor("#F0FDFA")


FONT_DIR = Path(__file__).resolve().parents[1] / "fonts"

pdfmetrics.registerFont(
    TTFont(
        "NotoSans",
        str(FONT_DIR / "NotoSans.ttf"),
        shapable=True,
    )
)

pdfmetrics.registerFont(
    TTFont(
        "NotoSansDevanagari",
        str(FONT_DIR / "NotoSansDevanagari.ttf"),
        shapable=True,
    )
)

pdfmetrics.registerFontFamily(
    "NotoSans",
    normal="NotoSans",
    bold="NotoSans",
    italic="NotoSans",
    boldItalic="NotoSans",
)

pdfmetrics.registerFontFamily(
    "NotoSansDevanagari",
    normal="NotoSansDevanagari",
    bold="NotoSansDevanagari",
    italic="NotoSansDevanagari",
    boldItalic="NotoSansDevanagari",
)


def safe(value):
    if value is None:
        return "Not specified"

    text = str(value)

    segments = re.split(
        r"([\u0900-\u097F\u200C\u200D]+)",
        text,
    )

    result = []

    for segment in segments:
        if not segment:
            continue

        if re.search(r"[\u0900-\u097F]", segment):
            result.append(
                '<font name="NotoSansDevanagari">'
                + escape(segment)
                + "</font>"
            )
        else:
            result.append(escape(segment))

    return "".join(result)


def generate_prescription_pdf(
    confirmed: ConfirmedPrescription,
) -> bytes:

    buffer = BytesIO()

    document = SimpleDocTemplate(
        buffer,
        pagesize=A5,
        rightMargin=12 * mm,
        leftMargin=12 * mm,
        topMargin=12 * mm,
        bottomMargin=15 * mm,
        title="VoiceRx Prescription",
        author="VoiceRx",
    )

    styles = getSampleStyleSheet()

    styles.add(ParagraphStyle(
        name="Brand",
        fontName="Helvetica-Bold",
        fontSize=24,
        leading=28,
        textColor=PRIMARY,
    ))

    styles.add(ParagraphStyle(
        name="SmallText",
        fontName="NotoSans",
        fontSize=8,
        leading=12,
        textColor=MUTED,
        splitLongWords=True,
        shaping=True,
    ))

    styles.add(ParagraphStyle(
        name="SectionTitle",
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=15,
        textColor=PRIMARY,
        spaceBefore=10,
        spaceAfter=7,
    ))

    styles.add(ParagraphStyle(
        name="MedicineTitle",
        fontName="NotoSans",
        fontSize=11,
        leading=17,
        textColor=INK,
        spaceAfter=5,
        shaping=True,
    ))

    styles.add(ParagraphStyle(
        name="PrescriptionBody",
        fontName="NotoSans",
        fontSize=9,
        leading=15,
        textColor=INK,
        splitLongWords=True,
        shaping=True,
    ))

    story = []

    def body(text):
        return Paragraph(
            text,
            styles["PrescriptionBody"],
        )

    patient = confirmed.patient
    prescription = confirmed.prescription

    ist = timezone(timedelta(hours=5, minutes=30))

    confirmed_date = datetime.fromisoformat(
        confirmed.confirmed_at
    ).astimezone(ist).strftime(
        "%d %b %Y, %I:%M %p"
    )

    # Header

    story.append(
        Paragraph("VoiceRx", styles["Brand"])
    )

    story.append(Paragraph(
        "Digital Prescription | Prototype",
        styles["SmallText"],
    ))

    story.append(Spacer(1, 4 * mm))

    story.append(HRFlowable(
        width="100%",
        thickness=1,
        color=PRIMARY,
    ))

    story.append(Spacer(1, 4 * mm))

    # Patient information

    patient_data = [
        [
            body("<b>Patient name</b>"),
            body(safe(patient.name)),
        ],
        [
            body("<b>Contact</b>"),
            body(safe(patient.phone)),
        ],
        [
            body("<b>Date</b>"),
            body(safe(confirmed_date)),
        ],
        [
            body("<b>Prescription ID</b>"),
            body(safe(confirmed.prescription_id)),
        ],
    ]

    patient_table = Table(
        patient_data,
        colWidths=[
            document.width * 0.32,
            document.width * 0.68,
        ],
    )

    patient_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))

    story.append(patient_table)

    # Medications

    story.append(Paragraph(
        "Medications",
        styles["SectionTitle"],
    ))

    if not prescription.medicines:
        story.append(body("No medicines prescribed."))

    for index, medicine in enumerate(
        prescription.medicines,
        start=1,
    ):

        medicine_name = safe(medicine.name)

        if medicine.strength:
            medicine_name += (
                f" - {safe(medicine.strength)}"
            )

        dose = " ".join(
            value for value in [
                medicine.dose,
                medicine.dose_unit,
            ]
            if value
        )

        duration = (
            f"{medicine.days} days"
            if medicine.days is not None
            else "Not specified"
        )

        medicine_story = [
            Paragraph(
                f"{index}. {medicine_name}",
                styles["MedicineTitle"],
            ),
            body(f"<b>Dose:</b> {safe(dose)}"),
            body(
                f"<b>Route:</b> "
                f"{safe(medicine.route)}"
            ),
            body(
                f"<b>Frequency:</b> "
                f"{safe(medicine.frequency)}"
            ),
            body(
                f"<b>Duration:</b> "
                f"{safe(duration)}"
            ),
        ]

        if medicine.timings:
            medicine_story.append(body(
                "<b>Timings:</b> "
                + safe(", ".join(medicine.timings))
            ))

        if medicine.food_timing:
            medicine_story.append(body(
                "<b>Food:</b> "
                + safe(medicine.food_timing)
            ))

        if medicine.instructions:
            medicine_story.append(body(
                "<b>Instructions:</b> "
                + safe(medicine.instructions)
            ))

        medicine_story.extend([
            Spacer(1, 3 * mm),
            HRFlowable(
                width="100%",
                thickness=0.5,
                color=LINE,
            ),
            Spacer(1, 3 * mm),
        ])

        story.append(KeepTogether(medicine_story))

    # General advice

    if prescription.advice:
        story.append(Paragraph(
            "General advice",
            styles["SectionTitle"],
        ))

        for advice in prescription.advice:
            story.append(body(
                f"- {safe(advice)}"
            ))
            story.append(Spacer(1, 2 * mm))

    # Follow-up

    if prescription.follow_up:
        story.append(Paragraph(
            "Follow-up",
            styles["SectionTitle"],
        ))

        story.append(
            body(safe(prescription.follow_up))
        )

    # Doctor information and signature

    story.append(Spacer(1, 8 * mm))

    story.append(KeepTogether([
        body("<b>Doctor name:</b> __________________"),
        Spacer(1, 3 * mm),
        body("<b>Registration no:</b> _______________"),
        Spacer(1, 8 * mm),
        body("<b>Signature:</b> _____________________"),
    ]))

    def footer(canvas, doc):
        canvas.saveState()

        canvas.setStrokeColor(LINE)

        canvas.line(
            12 * mm,
            12 * mm,
            A5[0] - 12 * mm,
            12 * mm,
        )

        canvas.setFont("Helvetica", 7)
        canvas.setFillColor(MUTED)

        canvas.drawString(
            12 * mm,
            8 * mm,
            "VoiceRx prototype | Unsigned",
        )

        canvas.drawRightString(
            A5[0] - 12 * mm,
            8 * mm,
            f"Page {doc.page}",
        )

        canvas.restoreState()

    document.build(
        story,
        onFirstPage=footer,
        onLaterPages=footer,
    )

    pdf_bytes = buffer.getvalue()
    buffer.close()

    return pdf_bytes