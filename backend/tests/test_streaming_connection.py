import asyncio
import json

from app.providers.sarvam_streaming import (
    open_sarvam_stream,
    end_stream,
)


async def main():

    print("Connecting to Sarvam Realtime...")

    async with open_sarvam_stream() as connection:

        print("WebSocket connected successfully!")

        response = await asyncio.wait_for(
            connection.recv(),
            timeout=15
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
            raise RuntimeError(
                "Unexpected initial server response."
            )

        print("Sarvam session established.")

        await end_stream(connection)

        print("End signal sent.")


if __name__ == "__main__":
    asyncio.run(main())