import asyncio
import logging
import time

from google import genai
from google.genai import types, errors

from app.config import settings
from app.schemas.prescription import Prescription
from app.services.prompts import EXTRACTION_PROMPT


logger = logging.getLogger(__name__)

PRIMARY_TIMEOUT = 15
FALLBACK_TIMEOUT = 15


async def generate_prescription(
    client,
    model: str,
    transcript: str,
    timeout: int,
) -> Prescription:

    started_at = time.monotonic()

    print(f"Calling Gemini model: {model}", flush=True)

    response = await asyncio.wait_for(
        client.models.generate_content(
            model=model,
            contents=transcript,
            config=types.GenerateContentConfig(
                system_instruction=EXTRACTION_PROMPT,
                response_mime_type="application/json",
                response_schema=Prescription,
                temperature=0.1,
            ),
        ),
        timeout=timeout,
    )

    if not response.text:
        raise RuntimeError(
            "Gemini returned an empty response."
        )

    prescription = Prescription.model_validate_json(
        response.text
    )

    elapsed = time.monotonic() - started_at

    print(
        f"Extraction successful using {model} "
        f"in {elapsed:.2f} seconds.",
        flush=True,
    )

    return prescription


async def extract_prescription(
    transcript: str,
) -> Prescription:

    if not settings.gemini_available:
        raise RuntimeError(
            "Gemini API key is not configured."
        )

    models = [
        (settings.GEMINI_MODEL, PRIMARY_TIMEOUT),
        (
            settings.GEMINI_FALLBACK_MODEL,
            FALLBACK_TIMEOUT,
        ),
    ]

    last_error = None

    async with genai.Client(
        api_key=settings.GEMINI_API_KEY
    ).aio as client:

        for model, timeout in models:

            try:

                return await generate_prescription(
                    client=client,
                    model=model,
                    transcript=transcript,
                    timeout=timeout,
                )

            except TimeoutError as exc:

                last_error = exc

                logger.warning(
                    "Model %s timed out after %s seconds.",
                    model,
                    timeout,
                )

            except errors.APIError as exc:

                last_error = exc

                if exc.code not in (
                    404, 408, 429, 500, 502, 503, 504
                ):
                    raise

                logger.warning(
                    "Model %s failed with status %s.",
                    model,
                    exc.code,
                )

    raise TimeoutError(
        "All configured Gemini models are unavailable."
    ) from last_error