from typing import Literal

from pydantic import BaseModel, Field


class SynthesisRequest(BaseModel):

    text: str = Field(
        min_length=1,
        max_length=2500,
    )

    language: Literal[
        "hi-IN",
        "mr-IN",
        "en-IN",
    ] = "en-IN"