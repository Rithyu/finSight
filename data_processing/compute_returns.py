"""Feature 2/3: clean historical_prices into daily_returns (returns + moving averages).

Reads every ticker's OHLCV history, computes daily return, cumulative return,
and 20/50/200-day moving averages on adjusted close, then upserts into
daily_returns. Safe to re-run — it recomputes and overwrites per ticker.
"""
import pandas as pd

from database.db_connection import get_connection


def load_prices(ticker: str) -> pd.DataFrame:
    with get_connection() as conn:
        df = pd.read_sql_query(
            "SELECT date, adjusted_close FROM historical_prices WHERE ticker = ? ORDER BY date",
            conn, params=(ticker,),
        )
    df["date"] = pd.to_datetime(df["date"])
    df = df.drop_duplicates(subset="date").set_index("date")
    return df


def compute_returns_for_ticker(ticker: str) -> pd.DataFrame:
    df = load_prices(ticker)
    if df.empty:
        return df

    df["daily_return"] = df["adjusted_close"].pct_change()
    df["cumulative_return"] = df["adjusted_close"] / df["adjusted_close"].iloc[0] - 1
    df["moving_average_20"] = df["adjusted_close"].rolling(20).mean()
    df["moving_average_50"] = df["adjusted_close"].rolling(50).mean()
    df["moving_average_200"] = df["adjusted_close"].rolling(200).mean()

    df = df.reset_index()
    df["ticker"] = ticker
    df["date"] = df["date"].dt.strftime("%Y-%m-%d")
    return df[["ticker", "date", "daily_return", "cumulative_return",
               "moving_average_20", "moving_average_50", "moving_average_200"]]


def store_returns(df: pd.DataFrame) -> None:
    if df.empty:
        return
    records = df.where(pd.notnull(df), None).to_dict(orient="records")
    with get_connection() as conn:
        conn.executemany(
            """
            INSERT INTO daily_returns
                (ticker, date, daily_return, cumulative_return,
                 moving_average_20, moving_average_50, moving_average_200)
            VALUES (:ticker, :date, :daily_return, :cumulative_return,
                    :moving_average_20, :moving_average_50, :moving_average_200)
            ON CONFLICT(ticker, date) DO UPDATE SET
                daily_return = excluded.daily_return,
                cumulative_return = excluded.cumulative_return,
                moving_average_20 = excluded.moving_average_20,
                moving_average_50 = excluded.moving_average_50,
                moving_average_200 = excluded.moving_average_200
            """,
            records,
        )


def get_all_tickers() -> list[str]:
    with get_connection() as conn:
        cur = conn.execute("SELECT ticker FROM assets")
        return [row[0] for row in cur.fetchall()]


def run_for_all_tickers() -> dict[str, int]:
    results = {}
    for ticker in get_all_tickers():
        df = compute_returns_for_ticker(ticker)
        store_returns(df)
        results[ticker] = len(df)
    return results


if __name__ == "__main__":
    results = run_for_all_tickers()
    for ticker, rows in results.items():
        print(f"{ticker:10s} {rows} rows")
