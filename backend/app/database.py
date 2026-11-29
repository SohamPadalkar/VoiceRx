import sqlite3
from contextlib import contextmanager
from pathlib import Path

from app.config import settings

DATABASE_DIR = Path(__file__).resolve().parents[1] / "data"

DATABASE_PATH = DATABASE_DIR / (
    "voicerx-demo.db"
    if settings.DEMO_MODE
    else "voicerx.db"
)


@contextmanager
def get_connection():
    DATABASE_DIR.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(
        DATABASE_PATH,
        timeout=10,
    )

    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")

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

        # Existing prescription table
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

        # Authentication accounts
        connection.execute("""
            CREATE TABLE IF NOT EXISTS users (
                user_id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL
                    CHECK (role IN ('doctor', 'patient')),
                created_at TEXT NOT NULL,
                is_active INTEGER NOT NULL DEFAULT 1
                    CHECK (is_active IN (0, 1))
            )
        """)

        # Patient profiles
        connection.execute("""
            CREATE TABLE IF NOT EXISTS patients (
                patient_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL UNIQUE,
                full_name TEXT NOT NULL,
                phone TEXT NOT NULL,
                language TEXT NOT NULL DEFAULT 'en-IN'
                    CHECK (
                        language IN ('en-IN', 'hi-IN', 'mr-IN')
                    ),
                qr_token TEXT NOT NULL UNIQUE,
                created_at TEXT NOT NULL,

                FOREIGN KEY (user_id)
                    REFERENCES users(user_id)
            )
        """)

        # Doctor profiles
        connection.execute("""
            CREATE TABLE IF NOT EXISTS doctors (
                doctor_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL UNIQUE,
                full_name TEXT NOT NULL,
                phone TEXT NOT NULL,
                clinic_name TEXT NOT NULL,
                registration_number TEXT NOT NULL,
                created_at TEXT NOT NULL,

                FOREIGN KEY (user_id)
                    REFERENCES users(user_id)
            )
        """)

        # Persistent authentication sessions
        connection.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,

                FOREIGN KEY (user_id)
                    REFERENCES users(user_id)
                    ON DELETE CASCADE
            )
        """)

        # Link existing prescriptions to accounts
        columns = {
            row["name"]
            for row in connection.execute(
                "PRAGMA table_info(prescriptions)"
            ).fetchall()
        }

        if "patient_id" not in columns:
            connection.execute("""
                ALTER TABLE prescriptions
                ADD COLUMN patient_id TEXT
                    REFERENCES patients(patient_id)
            """)

        if "doctor_id" not in columns:
            connection.execute("""
                ALTER TABLE prescriptions
                ADD COLUMN doctor_id TEXT
                    REFERENCES doctors(doctor_id)
            """)
            
        if "narration_text" not in columns:
            connection.execute("""
                ALTER TABLE prescriptions
                ADD COLUMN narration_text TEXT
            """)

        # Indexes
        connection.execute("""
            CREATE INDEX IF NOT EXISTS
                idx_prescriptions_patient
            ON prescriptions(patient_id)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
                idx_prescriptions_doctor
            ON prescriptions(doctor_id)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
                idx_sessions_user
            ON sessions(user_id)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
                idx_sessions_expiry
            ON sessions(expires_at)
        """)