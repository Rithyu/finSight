"""Feature 9: price forecasting — ARIMA and a moving-average baseline.

Forecasting is inherently uncertain. These models are for educational
analysis of trend/seasonality patterns, not a guaranteed prediction of
future prices.
"""
import warnings

import numpy as np
import pandas as pd
from statsmodels.tsa.arima.model import ARIMA

from src.analytics.kpis import load_price_series

warnings.filterwarnings("ignore")


def _error_metrics(actual: np.ndarray, predicted: np.ndarray) -> dict:
    actual, predicted = np.asarray(actual), np.asarray(predicted)
    rmse = float(np.sqrt(np.mean((actual - predicted) ** 2)))
    mae = float(np.mean(np.abs(actual - predicted)))
    mape = float(np.mean(np.abs((actual - predicted) / actual)) * 100)
    return {"rmse": rmse, "mae": mae, "mape": mape}


def _future_business_dates(last_date: pd.Timestamp, horizon: int) -> list[pd.Timestamp]:
    return list(pd.bdate_range(start=last_date + pd.Timedelta(days=1), periods=horizon))


def _backtest_holdout(series: pd.Series, horizon: int) -> int:
    holdout = min(horizon, max(5, len(series) // 5))
    return holdout


def moving_average_forecast(ticker: str, horizon: int = 30, window: int = 20) -> dict:
    prices = load_price_series(ticker)["adjusted_close"].dropna()
    holdout = _backtest_holdout(prices, horizon)
    train, test = prices.iloc[:-holdout], prices.iloc[-holdout:]

    # walk-forward backtest: predict day t using the trailing window of actuals up to t-1
    backtest_preds = []
    full_index = prices.index
    for date in test.index:
        pos = full_index.get_loc(date)
        backtest_preds.append(prices.iloc[max(0, pos - window):pos].mean())
    metrics = _error_metrics(test.values, np.array(backtest_preds))

    last_window_mean = prices.iloc[-window:].mean()
    last_window_std = prices.iloc[-window:].std()
    future_dates = _future_business_dates(prices.index[-1], horizon)
    forecast = [
        {
            "date": d.strftime("%Y-%m-%d"),
            "predicted_price": float(last_window_mean),
            "confidence_lower": float(last_window_mean - 1.96 * last_window_std),
            "confidence_upper": float(last_window_mean + 1.96 * last_window_std),
        }
        for d in future_dates
    ]

    return {
        "ticker": ticker, "model": "MOVING_AVERAGE", "horizon": horizon,
        "history": [{"date": d.strftime("%Y-%m-%d"), "price": float(p)} for d, p in prices.tail(120).items()],
        "forecast": forecast, "metrics": metrics,
    }


def arima_forecast(ticker: str, horizon: int = 30, order: tuple = (5, 1, 0)) -> dict:
    prices = load_price_series(ticker)["adjusted_close"].dropna()
    holdout = _backtest_holdout(prices, horizon)
    train, test = prices.iloc[:-holdout], prices.iloc[-holdout:]

    backtest_model = ARIMA(train.values, order=order).fit()
    backtest_forecast = backtest_model.forecast(steps=holdout)
    metrics = _error_metrics(test.values, backtest_forecast)

    full_model = ARIMA(prices.values, order=order).fit()
    result = full_model.get_forecast(steps=horizon)
    predicted_mean = result.predicted_mean
    conf_int = result.conf_int(alpha=0.05)

    future_dates = _future_business_dates(prices.index[-1], horizon)
    forecast = [
        {
            "date": d.strftime("%Y-%m-%d"),
            "predicted_price": float(predicted_mean[i]),
            "confidence_lower": float(conf_int[i][0]),
            "confidence_upper": float(conf_int[i][1]),
        }
        for i, d in enumerate(future_dates)
    ]

    return {
        "ticker": ticker, "model": "ARIMA", "horizon": horizon,
        "history": [{"date": d.strftime("%Y-%m-%d"), "price": float(p)} for d, p in prices.tail(120).items()],
        "forecast": forecast, "metrics": metrics,
    }


def get_forecast(ticker: str, model: str = "arima", horizon: int = 30) -> dict:
    if model.lower() == "arima":
        return arima_forecast(ticker, horizon)
    return moving_average_forecast(ticker, horizon)
