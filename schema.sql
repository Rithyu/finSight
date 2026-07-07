-- FinSight database schema
-- Target: SQLite for the first working version.
-- Kept Postgres-portable: explicit types, no SQLite-only pragmas in the DDL,
-- AUTOINCREMENT swapped for SERIAL when migrating.

PRAGMA foreign_keys = ON;

-- 1. assets: master list of every ticker the system knows about
CREATE TABLE IF NOT EXISTS assets (
    asset_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker        TEXT NOT NULL UNIQUE,
    asset_name    TEXT,
    asset_type    TEXT NOT NULL CHECK (asset_type IN ('stock', 'etf', 'crypto', 'index')),
    sector        TEXT,
    country       TEXT,
    exchange      TEXT,
    currency      TEXT DEFAULT 'USD'
);

-- 2. historical_prices: raw OHLCV time series per ticker
CREATE TABLE IF NOT EXISTS historical_prices (
    price_id        INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker          TEXT NOT NULL REFERENCES assets(ticker),
    date            TEXT NOT NULL,           -- ISO 'YYYY-MM-DD'
    open            REAL,
    high            REAL,
    low             REAL,
    close           REAL,
    adjusted_close  REAL,
    volume          INTEGER,
    UNIQUE (ticker, date)
);

CREATE INDEX IF NOT EXISTS idx_prices_ticker_date ON historical_prices (ticker, date);

-- 3. daily_returns: derived metrics computed from historical_prices (Month 3)
CREATE TABLE IF NOT EXISTS daily_returns (
    return_id           INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker              TEXT NOT NULL REFERENCES assets(ticker),
    date                TEXT NOT NULL,
    daily_return        REAL,
    cumulative_return    REAL,
    moving_average_20   REAL,
    moving_average_50   REAL,
    moving_average_200  REAL,
    UNIQUE (ticker, date)
);

CREATE INDEX IF NOT EXISTS idx_returns_ticker_date ON daily_returns (ticker, date);

-- 4. portfolio: a saved user portfolio
CREATE TABLE IF NOT EXISTS portfolio (
    portfolio_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         TEXT NOT NULL DEFAULT 'default_user',
    portfolio_name  TEXT NOT NULL,
    created_date    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 5. portfolio_holdings: assets + weights inside a portfolio
CREATE TABLE IF NOT EXISTS portfolio_holdings (
    holding_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    portfolio_id    INTEGER NOT NULL REFERENCES portfolio(portfolio_id),
    ticker          TEXT NOT NULL REFERENCES assets(ticker),
    weight          REAL NOT NULL CHECK (weight >= 0 AND weight <= 1),
    quantity        REAL,
    purchase_price  REAL
);

-- 6. news_sentiment: per-article sentiment (Month 8)
CREATE TABLE IF NOT EXISTS news_sentiment (
    news_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker           TEXT REFERENCES assets(ticker),
    headline         TEXT NOT NULL,
    source           TEXT,
    published_date   TEXT,
    sentiment_score  REAL,
    sentiment_label  TEXT CHECK (sentiment_label IN ('positive', 'negative', 'neutral')),
    url              TEXT
);

-- 7. forecasts: model predictions (Month 9)
CREATE TABLE IF NOT EXISTS forecasts (
    forecast_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker            TEXT NOT NULL REFERENCES assets(ticker),
    model_name        TEXT NOT NULL CHECK (model_name IN ('ARIMA', 'PROPHET', 'LSTM', 'MOVING_AVERAGE')),
    forecast_date     TEXT NOT NULL,
    predicted_price   REAL,
    confidence_lower  REAL,
    confidence_upper  REAL
);

-- 8. reports: generated report metadata (Month 11)
CREATE TABLE IF NOT EXISTS reports (
    report_id        INTEGER PRIMARY KEY AUTOINCREMENT,
    portfolio_id     INTEGER REFERENCES portfolio(portfolio_id),
    report_month     TEXT NOT NULL,   -- 'YYYY-MM'
    generated_date   TEXT NOT NULL DEFAULT (datetime('now')),
    report_file_path TEXT NOT NULL
);
