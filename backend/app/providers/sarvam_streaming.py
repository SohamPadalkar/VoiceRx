import json

from contextlib import asynccontextmanager
from urllib.parse import urlencode

from websockets.asyncio.client import connect

from app.config import settings


@asynccontextmanager
async def open_sarvam_stream():

    if not settings.sarvam_available:
        raise RuntimeError(
            "Sarvam API key is not configured."
        )

    params = urlencode({
        "model": settings.SARVAM_STT_MODEL,
        "language_code": "auto",
        "mode": "codemix",
        "encoding": "linear16",
        "sample_rate": 16000,
        "endpointing": "vad",
        "stream_type": "balanced",
        "silence_duration_ms": 1000,
    })

    url = (
        "wss://api.sarvam.ai"
        "/speech-to-text-realtime/ws?"
        + params
    )

    async with connect(
        url,
        additional_headers={
            "api-subscription-key": settings.SARVAM_API_KEY
        },
        open_timeout=15,
        close_timeout=5,
        ping_interval=20,
        ping_timeout=20,
    ) as connection:

        yield connection


async def send_audio(connection, audio_base64: str):

    await connection.send(
        json.dumps({
            "event": "audio_input",
            "audio": audio_base64
        })
    )


async def end_stream(connection):

    await connection.send(
        json.dumps({
            "event": "end"
        })
    )