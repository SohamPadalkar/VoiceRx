import asyncio
import json

from websockets.asyncio.client import connect


async def main():

    url = "ws://127.0.0.1:8001/api/speech/stream"

    print("Connecting to VoiceRx backend...")

    async with connect(url, open_timeout=20) as websocket:

        print("Connected to VoiceRx!")

        response = await asyncio.wait_for(
            websocket.recv(),
            timeout=20
        )

        data = json.loads(response)

        print(
            json.dumps(
                data,
                indent=2,
                ensure_ascii=False
            )
        )

        if data.get("event") != "session.begin":
            raise RuntimeError("Session establishment failed.")

        print("VoiceRx -> Sarvam connection successful.")

        await websocket.send(
            json.dumps({
                "event": "end"
            })
        )

        print("End command sent.")

        try:

            async with asyncio.timeout(20):

                async for message in websocket:

                    print("Server event:", message)

        except TimeoutError:

            print("Timed out waiting for session closure.")
            raise

        print("Connection closed.")


if __name__ == "__main__":
    asyncio.run(main())