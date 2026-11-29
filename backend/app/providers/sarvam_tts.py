import base64

import httpx

from app.config import settings


SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech"


async def synthesize_speech(
    text: str,
    language: str,
) -> bytes:

    if not settings.sarvam_available:
        raise RuntimeError(
            "Sarvam API key is not configured."
        )

    payload = {
        "text": text,
        "language_code": language,
        "model": "bulbul:v3",
        "speaker": "priya",
        "pace": 0.9,
        "output_audio_codec": "mp3",
        "speech_sample_rate": 22050,
    }

    headers = {
        "api-subscription-key": settings.SARVAM_API_KEY,
        "Content-Type": "application/json",
    }

    async with httpx.AsyncClient(
        timeout=30.0
    ) as client:

        response = await client.post(
            SARVAM_TTS_URL,
            json=payload,
            headers=headers,
        )

        response.raise_for_status()

        data = response.json()

    audios = data.get("audios", [])

    if len(audios) != 1:
        raise RuntimeError(
            "Unexpected audio response from Sarvam."
        )

    audio_bytes = base64.b64decode(
        audios[0],
        validate=True,
    )

    if not audio_bytes:
        raise RuntimeError(
            "Sarvam returned empty audio."
        )

    return audio_bytes