from pathlib import Path
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    APP_NAME: str = "VoiceRx"
    APP_VERSION: str = "0.1.0"

    DEMO_MODE: bool = True

    SARVAM_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    
    SARVAM_STT_MODEL: str = "saaras:v4"
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    GEMINI_FALLBACK_MODEL: str = "gemini-3.1-flash-lite"

    WHATSAPP_ACCESS_TOKEN: str = ""
    WHATSAPP_PHONE_NUMBER_ID: str = ""
    
    SESSION_DURATION_DAYS: int = 30
    SESSION_COOKIE_NAME: str = "voicerx_session"
    COOKIE_SECURE: bool = False

    model_config = SettingsConfigDict(
        env_file=ROOT_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )
    
    ALLOWED_ORIGINS: str = (
    "http://localhost:5173,"
    "http://127.0.0.1:5173"
    )

    @property
    def allowed_origins(self) -> set[str]:
        return {
            origin.strip()
            for origin in self.ALLOWED_ORIGINS.split(",")
            if origin.strip()
        }

    @property
    def sarvam_available(self) -> bool:
        return bool(self.SARVAM_API_KEY.strip())

    @property
    def gemini_available(self) -> bool:
        return bool(self.GEMINI_API_KEY.strip())

    @property
    def whatsapp_available(self) -> bool:
        return bool(
            self.WHATSAPP_ACCESS_TOKEN.strip()
            and self.WHATSAPP_PHONE_NUMBER_ID.strip()
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()