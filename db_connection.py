"""SQLite connection helper. Every module goes through here — swapping to
Postgres later means changing this one file, not every caller.
"""
import sqlite3
from contextlib import contextmanager

from config.settings import DATABASE_PATH, SCHEMA_PATH


def init_db() -> None:
    """Create the database file and tables if they don't exist yet."""
    with get_connection() as conn:
        with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
            conn.executescript(f.read())


@contextmanager
def get_connection():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.execute("PRAGMA foreign_keys = ON;")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()
