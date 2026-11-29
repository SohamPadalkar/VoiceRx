import asyncio
import base64
import json
import logging

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from starlette.concurrency import run_in_threadpool

from app.config import settings
from app.providers.sarvam_streaming import (
    open_sarvam_stream,
    send_audio,
    end_stream,
)


from app.repositories.auth import (
    get_session_user,
    get_auth_profile,
)

router = APIRouter(
    prefix="/api/speech",
    tags=["Streaming"]
)

logger = logging.getLogger(__name__)

MAX_CHUNK_SIZE = 64 * 1024


@router.websocket("/stream")
async def stream_speech(websocket: WebSocket):
    
    
    token = websocket.cookies.get(
        settings.SESSION_COOKIE_NAME
    )

    if not token:
        await websocket.close(code=1008)
        return

    user_id = await run_in_threadpool(
        get_session_user,
        token,
    )

    if not user_id:
        await websocket.close(code=1008)
        return

    auth = await run_in_threadpool(
        get_auth_profile,
        user_id,
    )

    if (
        auth is None
        or auth.user.role != "doctor"
        or auth.doctor is None
    ):
        await websocket.close(code=1008)
        return
    
    origin = websocket.headers.get("origin")

    if origin not in {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    }:
        await websocket.close(code=1008)
        return

    token = websocket.cookies.get(
        settings.SESSION_COOKIE_NAME
    )

    if not token:
        await websocket.close(code=1008)
        return

    user_id = await run_in_threadpool(
        get_session_user,
        token,
    )

    if not user_id:
        await websocket.close(code=1008)
        return

    auth = await run_in_threadpool(
        get_auth_profile,
        user_id,
    )

    if (
        auth is None
        or auth.user.role != "doctor"
        or auth.doctor is None
    ):
        await websocket.close(code=1008)
        return

    await websocket.accept()

    await websocket.accept()

    if settings.DEMO_MODE or not settings.sarvam_available:
        await websocket.send_json({
            "event": "error",
            "message": "Live speech recognition is unavailable."
        })

        await websocket.close(code=1013)
        return

    try:

        async with open_sarvam_stream() as sarvam:

            logger.info("Sarvam realtime connection opened.")

            initial_response = await asyncio.wait_for(
                sarvam.recv(),
                timeout=15
            )

            initial_data = json.loads(initial_response)

            if initial_data.get("event") != "session.begin":
                raise RuntimeError("Sarvam session failed to start.")

            await websocket.send_json(initial_data)

            async def receive_browser_audio():

                while True:

                    message = await websocket.receive()

                    if message["type"] == "websocket.disconnect":
                        return "disconnected"

                    audio = message.get("bytes")
                    text = message.get("text")

                    if audio is not None:

                        if not audio:
                            continue

                        if len(audio) > MAX_CHUNK_SIZE:
                            raise ValueError("Audio chunk too large.")

                        encoded_audio = base64.b64encode(
                            audio
                        ).decode("ascii")

                        await send_audio(
                            sarvam,
                            encoded_audio
                        )

                    elif text is not None:

                        command = json.loads(text)

                        if command.get("event") == "end":

                            await end_stream(sarvam)

                            return "ended"

            async def forward_sarvam_events():

                async for message in sarvam:

                    data = json.loads(message)

                    await websocket.send_json(data)

                    if data.get("event") == "session.end":
                        return

            browser_task = asyncio.create_task(
                receive_browser_audio()
            )

            sarvam_task = asyncio.create_task(
                forward_sarvam_events()
            )

            try:

                completed, _ = await asyncio.wait(
                    [browser_task, sarvam_task],
                    return_when=asyncio.FIRST_COMPLETED
                )

                if browser_task in completed:

                    result = browser_task.result()

                    if result == "ended":

                        # Allow Sarvam to return the final transcript.
                        await asyncio.wait_for(
                            sarvam_task,
                            timeout=15
                        )

                if sarvam_task in completed:
                    sarvam_task.result()

            finally:

                for task in [browser_task, sarvam_task]:

                    if not task.done():
                        task.cancel()

                await asyncio.gather(
                    browser_task,
                    sarvam_task,
                    return_exceptions=True
                )

    except WebSocketDisconnect:

        logger.info("Browser disconnected.")

    except Exception as exc:

        logger.error(
            "Streaming failed: %s",
            type(exc).__name__
        )

        try:

            await websocket.send_json({
                "event": "error",
                "message": "Speech streaming interrupted."
            })

        except Exception:
            pass

    finally:

        try:
            await websocket.close()
        except Exception:
            pass

        logger.info("Speech streaming session closed.")