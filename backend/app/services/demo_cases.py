from app.schemas.prescription import Prescription, Medicine


DEMO_CASES = {
    "fever": {
        "title": "Fever consultation",
        "language": "en-IN",
        "transcript": (
            "Take Paracetamol 500 mg, one tablet orally "
            "twice daily, morning and night, after food "
            "for three days. Drink plenty of water. "
            "Follow up after three days."
        ),
        "prescription": Prescription(
            medicines=[
                Medicine(
                    id="demo-fever-1",
                    name="Paracetamol",
                    strength="500 mg",
                    dose="1",
                    dose_unit="tablet",
                    route="Oral",
                    frequency="Twice daily",
                    timings=["Morning", "Night"],
                    food_timing="After food",
                    days=3,
                )
            ],
            advice=["Drink plenty of water."],
            follow_up="After three days.",
        ),
    },

    "diabetes": {
        "title": "Diabetes follow-up",
        "language": "hi-IN",
        "transcript": (
            "Metformin 500 mg की एक गोली सुबह और रात "
            "खाने के बाद लें। तीस दिन तक जारी रखें। "
            "ब्लड शुगर नियमित रूप से चेक करें। "
            "तीस दिन बाद वापस आएं।"
        ),
        "prescription": Prescription(
            medicines=[
                Medicine(
                    id="demo-diabetes-1",
                    name="Metformin",
                    strength="500 mg",
                    dose="1",
                    dose_unit="tablet",
                    route="Oral",
                    frequency="Twice daily",
                    timings=["Morning", "Night"],
                    food_timing="After food",
                    days=30,
                )
            ],
            advice=[
                "ब्लड शुगर नियमित रूप से चेक करें।"
            ],
            follow_up="तीस दिन बाद वापस आएं।",
        ),
    },

    "cough": {
        "title": "Cough and cold consultation",
        "language": "mr-IN",
        "transcript": (
            "Cetirizine 10 mg ची एक गोळी रात्री "
            "जेवणानंतर पाच दिवस घ्या. "
            "पुरेशी विश्रांती घ्या आणि कोमट पाणी प्या. "
            "पाच दिवसांनी पुन्हा भेट द्या."
        ),
        "prescription": Prescription(
            medicines=[
                Medicine(
                    id="demo-cough-1",
                    name="Cetirizine",
                    strength="10 mg",
                    dose="1",
                    dose_unit="tablet",
                    route="Oral",
                    frequency="Once daily",
                    timings=["Night"],
                    food_timing="After food",
                    days=5,
                )
            ],
            advice=[
                "पुरेशी विश्रांती घ्या आणि कोमट पाणी प्या."
            ],
            follow_up="पाच दिवसांनी पुन्हा भेट द्या.",
        ),
    },
}


def get_demo_cases() -> list[dict]:
    return [
        {
            "id": case_id,
            "title": case["title"],
            "language": case["language"],
            "transcript": case["transcript"],
        }
        for case_id, case in DEMO_CASES.items()
    ]


def extract_demo_prescription(
    transcript: str,
) -> Prescription | None:

    for case in DEMO_CASES.values():
        if transcript.strip() == case["transcript"].strip():
            return case["prescription"].model_copy(
                deep=True
            )

    return None