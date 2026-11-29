import sqlite3

from contextlib import contextmanager
from pathlib import Path

DATABASE_DIR = Path(__file__).resolve().parents[1] / "data"
DATABASE_PATH = DATABASE_DIR / "voicerx.db"


@contextmanager
def get_connection():
    DATABASE_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    connection = sqlite3.connect(
        DATABASE_PATH,
        timeout=10,
    )

    connection.row_factory = sqlite3.Row

    try:
        yield connection
        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS prescriptions (
                prescription_id TEXT PRIMARY KEY,
                patient_json TEXT NOT NULL,
                prescription_json TEXT NOT NULL,
                confirmed_at TEXT NOT NULL,
                status TEXT NOT NULL
                    CHECK (status = 'confirmed')
            )
        """)