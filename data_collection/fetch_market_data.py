"""Market data collection (Feature 1): stocks, ETFs, indices, and crypto.

yfinance serves all four asset types through the same OHLCV interface, so
one fetcher handles them all — the asset_type distinction lives in
config/settings.py and the `assets` table, not in separate fetch functions.
"""
import logging

import pandas as pd
import yfinance as yf

from config.settings import DATA_RAW_DIR, DEFAULT_PERIOD, DEFAULT_INTERVAL
from database.db_connection import get_connection

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)


def fetch_ticker_history(ticker: str, period: str = DEFAULT_PERIOD,
                          interval: str = DEFAULT_INTERVAL) -> pd.DataFrame:
    """Download historical OHLCV data for one ticker via yfinance."""
    raw = yf.Ticker(ticker).history(period=period, interval=interval, auto_adjust=False)
    if raw.empty:
        logger.warning("No data returned for %s", ticker)
        return raw

    raw = raw.reset_index()
    raw.rename(columns={
        "Date": "date", "Open": "open", "High": "high", "Low": "low",
        "Close": "close", "Adj Close": "adjusted_close", "Volume": "volume",
    }, inplace=True)
    raw["date"] = pd.to_datetime(raw["date"]).dt.strftime("%Y-%m-%d")
    raw["ticker"] = ticker

    keep = ["ticker", "date", "open", "high", "low", "close", "adjusted_close", "volume"]
    if "adjusted_close" not in raw.columns:
        raw["adjusted_close"] = raw["close"]
    return raw[keep]


def save_raw_csv(df: pd.DataFrame, ticker: str) -> None:
    safe_name = ticker.replace("^", "IDX_").replace("-", "_")
    path = DATA_RAW_DIR / f"{safe_name}.csv"
    df.to_csv(path, index=False)
    logger.info("Saved raw data for %s -> %s (%d rows)", ticker, path, len(df))


def store_prices(df: pd.DataFrame) -> None:
    if df.empty:
        return
    with get_connection() as conn:
        conn.executemany(
            """
            INSERT INTO historical_prices
                (ticker, date, open, high, low, close, adjusted_close, volume)
            VALUES (:ticker, :date, :open, :high, :low, :close, :adjusted_close, :volume)
            ON CONFLICT(ticker, date) DO UPDATE SET
                open = excluded.open, high = excluded.high, low = excluded.low,
                close = excluded.close, adjusted_close = excluded.adjusted_close,
                volume = excluded.volume
            """,
            df.to_dict(orient="records"),
        )


def collect(tickers: list[str], period: str = DEFAULT_PERIOD,
            interval: str = DEFAULT_INTERVAL) -> dict[str, int]:
    """Fetch, save raw CSV, and load into the database for each ticker.

    Returns a dict of ticker -> rows collected (0 for tickers that failed).
    """
    results: dict[str, int] = {}
    for ticker in tickers:
        try:
            df = fetch_ticker_history(ticker, period=period, interval=interval)
            save_raw_csv(df, ticker)
            store_prices(df)
            results[ticker] = len(df)
        except Exception as exc:
            logger.error("Failed to collect %s: %s", ticker, exc)
            results[ticker] = 0
    return results
