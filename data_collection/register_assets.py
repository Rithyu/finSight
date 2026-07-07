"""Populate the `assets` table from the configured universe in config/settings.py."""
from database.db_connection import get_connection
from config.settings import ASSET_UNIVERSE


def register_assets() -> None:
    with get_connection() as conn:
        for ticker, (name, asset_type, sector) in ASSET_UNIVERSE.items():
            conn.execute(
                """
                INSERT INTO assets (ticker, asset_name, asset_type, sector, currency)
                VALUES (?, ?, ?, ?, 'USD')
                ON CONFLICT(ticker) DO UPDATE SET
                    asset_name = excluded.asset_name,
                    asset_type = excluded.asset_type,
                    sector = excluded.sector
                """,
                (ticker, name, asset_type, sector),
            )


if __name__ == "__main__":
    register_assets()
    print(f"Registered {len(ASSET_UNIVERSE)} assets.")
