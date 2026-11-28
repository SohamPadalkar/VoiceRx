import asyncio
import json
import logging
import time

from google import genai
from google.genai import types, errors

from app.config import settings

from app.schemas.prescription import (
    Prescription,
    CorrectionResult,
)

from app.services.prompts import CORRECTION_PROMPT


logger = logging.getLogger(__name__)


async def correct_prescription(
    prescription: Prescription,
    command: str,
) -> CorrectionResult:

    if not settings.gemini_available:
        raise RuntimeError(
            "Gemini API key is not configured."
        )

    payload = json.dumps(
        {
            "prescription": prescription.model_dump(
                mode="json"
            ),
            "command": command,
        },
        ensure_ascii=False,
    )

    models = list(dict.fromkeys([
        settings.GEMINI_MODEL,
        settings.GEMINI_FALLBACK_MODEL,
    ]))

    last_error = None

    async with genai.Client(
        api_key=settings.GEMINI_API_KEY
    ).aio as client:

        for model in models:

            try:

                started_at = time.monotonic()

                print(
                    f"Processing correction using {model}",
                    flush=True,
                )

                response = await asyncio.wait_for(
                    client.models.generate_content(
                        model=model,
                        contents=payload,
                        config=types.GenerateContentConfig(
                            system_instruction=CORRECTION_PROMPT,
                            response_mime_type="application/json",
                            response_schema=CorrectionResult,
                            temperature=0.0,
                        ),
                    ),
                    timeout=15,
                )

                if not response.text:
                    raise RuntimeError(
                        "Empty correction response."
                    )

                result = CorrectionResult.model_validate_json(
                    response.text
                )

                if not result.applied or result.clarification:
                    result.prescription = prescription
                    result.applied = False

                elif result.prescription == prescription:
                    result.applied = False
                    result.summary = "No changes detected."

                elapsed = time.monotonic() - started_at

                print(
                    f"Correction completed in {elapsed:.2f}s",
                    flush=True,
                )

                return result

            except TimeoutError as exc:

                last_error = exc

                logger.warning(
                    "Correction model %s timed out.",
                    model,
                )

            except errors.APIError as exc:

                last_error = exc

                if exc.code not in (
                    404, 408, 429, 500, 502, 503, 504
                ):
                    raise

                logger.warning(
                    "Correction model %s failed: %s",
                    model,
                    exc.code,
                )

    raise TimeoutError(
        "Correction providers are unavailable."
    ) from last_error