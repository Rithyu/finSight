"""Entry point for Feature 1: collect market data for the full asset universe.

Usage:
    python -m src.data_collection.run_collection
"""
import logging

from config.settings import ASSET_UNIVERSE
from database.db_connection import init_db
from src.data_collection.register_assets import register_assets
from src.data_collection.fetch_market_data import collect

logger = logging.getLogger(__name__)


def main() -> None:
    init_db()
    register_assets()
    results = collect(list(ASSET_UNIVERSE.keys()))

    succeeded = {t: n for t, n in results.items() if n > 0}
    failed = [t for t, n in results.items() if n == 0]

    print(f"\nCollected data for {len(succeeded)}/{len(results)} tickers.")
    for ticker, rows in succeeded.items():
        print(f"  {ticker:10s} {rows} rows")
    if failed:
        print(f"Failed: {failed}")


if __name__ == "__main__":
    main()
