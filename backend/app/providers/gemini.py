from google import genai
from google.genai import types

import asyncio

from app.config import settings
from app.schemas.prescription import Prescription
from app.services.prompts import EXTRACTION_PROMPT


async def extract_prescription(
    transcript: str
) -> Prescription:

    if not settings.gemini_available:
        raise RuntimeError("Gemini API key is not configured.")

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY
    )

    response = await asyncio.wait_for(
    client.aio.models.generate_content(
        model=settings.GEMINI_MODEL,
        contents=transcript,
        config=types.GenerateContentConfig(
            system_instruction=EXTRACTION_PROMPT,
            response_mime_type="application/json",
            response_schema=Prescription,
            temperature=0.1
        )
    ),
    timeout=30.0
)

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return Prescription.model_validate_json(
        response.text
    )