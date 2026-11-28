import httpx

from app.config import settings


async def transcribe_audio(
    audio: bytes,
    filename: str,
    content_type: str
) -> dict:

    if not settings.sarvam_available:
        raise RuntimeError("Sarvam API key is not configured.")

    async with httpx.AsyncClient(timeout=60.0) as client:

        response = await client.post(
            "https://api.sarvam.ai/speech-to-text",
            headers={
                "api-subscription-key": settings.SARVAM_API_KEY
            },
            files={
                "file": (
                    filename,
                    audio,
                    content_type
                )
            },
            data={
                "model": settings.SARVAM_STT_MODEL,
                "language_code": "unknown",
                "mode": "codemix"
            }
        )

        response.raise_for_status()

        result = response.json()

        transcript = result.get("transcript", "").strip()

        if not transcript:
            raise RuntimeError("No speech was detected.")

        return {
            "transcript": transcript,
            "language_code": result.get("language_code"),
            "request_id": result.get("request_id")
        }