"""Feature 3/4: trend analysis + financial KPIs computed from historical_prices.

All formulas match the capstone spec:
  daily return, cumulative return, annualized return/volatility, Sharpe ratio,
  max drawdown, beta, correlation matrix, best/worst month, YoY performance.
"""
import numpy as np
import pandas as pd

from database.db_connection import get_connection

TRADING_DAYS = 252
RISK_FREE_RATE = 0.02  # annualized, used as the Sharpe ratio baseline


def load_price_series(ticker: str, days: int | None = None) -> pd.DataFrame:
    with get_connection() as conn:
        df = pd.read_sql_query(
            "SELECT date, open, high, low, close, adjusted_close, volume "
            "FROM historical_prices WHERE ticker = ? ORDER BY date",
            conn, params=(ticker,),
        )
    df["date"] = pd.to_datetime(df["date"])
    df = df.drop_duplicates(subset="date").set_index("date")
    if days:
        df = df.tail(days)
    return df


def load_returns(ticker: str, days: int | None = None) -> pd.Series:
    prices = load_price_series(ticker, days=days + 1 if days else None)
    returns = prices["adjusted_close"].pct_change().dropna()
    if days:
        returns = returns.tail(days)
    return returns


def annualized_return(returns: pd.Series) -> float:
    if returns.empty:
        return 0.0
    return float(returns.mean() * TRADING_DAYS)


def annualized_volatility(returns: pd.Series) -> float:
    if returns.empty:
        return 0.0
    return float(returns.std(ddof=1) * np.sqrt(TRADING_DAYS))


def sharpe_ratio(returns: pd.Series, risk_free_rate: float = RISK_FREE_RATE) -> float:
    vol = annualized_volatility(returns)
    if vol == 0:
        return 0.0
    return float((annualized_return(returns) - risk_free_rate) / vol)


def max_drawdown(prices: pd.Series) -> float:
    if prices.empty:
        return 0.0
    running_max = prices.cummax()
    drawdown = prices / running_max - 1
    return float(drawdown.min())


def beta(asset_returns: pd.Series, benchmark_returns: pd.Series) -> float:
    aligned = pd.concat([asset_returns, benchmark_returns], axis=1, join="inner").dropna()
    if len(aligned) < 2:
        return 0.0
    asset_col, bench_col = aligned.iloc[:, 0], aligned.iloc[:, 1]
    variance = bench_col.var(ddof=1)
    if variance == 0:
        return 0.0
    covariance = asset_col.cov(bench_col)
    return float(covariance / variance)


def correlation_matrix(tickers: list[str], days: int | None = None) -> pd.DataFrame:
    series = {t: load_returns(t, days=days) for t in tickers}
    combined = pd.DataFrame(series)
    return combined.corr()


def best_worst_month(ticker: str, days: int | None = None) -> dict:
    prices = load_price_series(ticker, days=days)
    monthly = prices["adjusted_close"].resample("ME").last()
    monthly_returns = monthly.pct_change().dropna()
    if monthly_returns.empty:
        return {"best_month": None, "best_return": 0.0, "worst_month": None, "worst_return": 0.0}
    best_idx, worst_idx = monthly_returns.idxmax(), monthly_returns.idxmin()
    return {
        "best_month": best_idx.strftime("%Y-%m"),
        "best_return": float(monthly_returns.loc[best_idx]),
        "worst_month": worst_idx.strftime("%Y-%m"),
        "worst_return": float(monthly_returns.loc[worst_idx]),
    }


def moving_average_series(ticker: str, days: int | None = None) -> pd.DataFrame:
    with get_connection() as conn:
        df = pd.read_sql_query(
            "SELECT hp.date, hp.adjusted_close AS close, "
            "dr.moving_average_20, dr.moving_average_50, dr.moving_average_200, "
            "hp.volume "
            "FROM historical_prices hp "
            "JOIN daily_returns dr ON dr.ticker = hp.ticker AND dr.date = hp.date "
            "WHERE hp.ticker = ? ORDER BY hp.date",
            conn, params=(ticker,),
        )
    if days:
        df = df.tail(days)
    return df


def asset_summary(ticker: str, benchmark: str = "^GSPC", days: int = 365) -> dict:
    prices = load_price_series(ticker, days=days)
    returns = load_returns(ticker, days=days)
    bench_returns = load_returns(benchmark, days=days) if benchmark != ticker else returns

    summary = {
        "ticker": ticker,
        "period_days": days,
        "latest_close": float(prices["adjusted_close"].iloc[-1]) if not prices.empty else None,
        "period_high": float(prices["high"].max()) if not prices.empty else None,
        "period_low": float(prices["low"].min()) if not prices.empty else None,
        "daily_return_latest": float(returns.iloc[-1]) if not returns.empty else 0.0,
        "cumulative_return": float(prices["adjusted_close"].iloc[-1] / prices["adjusted_close"].iloc[0] - 1)
            if len(prices) > 1 else 0.0,
        "annualized_return": annualized_return(returns),
        "annualized_volatility": annualized_volatility(returns),
        "sharpe_ratio": sharpe_ratio(returns),
        "max_drawdown": max_drawdown(prices["adjusted_close"]),
        "beta_vs_benchmark": beta(returns, bench_returns),
        "benchmark": benchmark,
        "avg_volume": float(prices["volume"].mean()) if not prices.empty else 0.0,
    }
    summary.update(best_worst_month(ticker, days=days))
    return summary
