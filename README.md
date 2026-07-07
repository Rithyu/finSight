# FinSight — Financial Market Intelligence and Portfolio Analytics System

A one-year capstone project that collects, cleans, analyzes, visualizes, and
interprets stock, ETF, crypto, and macroeconomic data, presented through a 3D
scrollytelling web experience. FinSight is an **educational analytics
platform**, not a source of financial advice — every output (forecasts, risk
scores, optimized weights) is a data-driven observation, not a recommendation
to buy or sell.

## Status

Data collection, cleaning, KPI/risk/portfolio analytics, portfolio
optimization, ARIMA/moving-average forecasting, and live news sentiment are
all implemented and exposed through a FastAPI backend. A React + Three.js
scrollytelling frontend consumes every endpoint with real computed data — no
mocked numbers anywhere. See [docs/roadmap.md](docs/roadmap.md) for what's
still on the original 12-month plan (Prophet/LSTM, FinBERT, PDF reports).

## Quick start

**Backend (Python API + data pipeline):**

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
copy .env.example .env

python -m src.data_collection.run_collection    # pull historical data
python -m src.data_processing.compute_returns   # compute returns + moving averages

uvicorn api.main:app --reload --port 8000       # start the API
```

**Frontend (3D scrollytelling dashboard):**

```bash
cd frontend
npm install
npm run dev                                     # http://localhost:5173
```

The frontend expects the API at `http://127.0.0.1:8000` (see
`frontend/src/api/client.js`).

## Documentation

- [docs/architecture.md](docs/architecture.md) — system architecture and data flow
- [docs/roadmap.md](docs/roadmap.md) — 12-month development plan and deliverables
- [database/schema.sql](database/schema.sql) — database schema (8 tables)
- `api/main.py` — REST API (FastAPI, auto docs at `/docs` when running)

## Project layout

```
config/               Central configuration (asset universe, paths, API keys)
data/raw/              Untouched data straight from source APIs (CSV, per ticker/day)
database/              SQLite schema + connection helpers
api/                   FastAPI app — REST endpoints over every analytics module
src/data_collection/   Feature 1 — pulls stocks/ETFs/crypto/indices data (yfinance)
src/data_processing/   Feature 2 — returns, cumulative returns, moving averages
src/analytics/         Feature 3/4 — trend analysis, financial KPIs (Sharpe, beta, etc.)
src/risk/              Feature 10 — VaR, CVaR, downside deviation, risk scoring
src/portfolio/         Feature 5/6 — portfolio dashboard metrics + Monte Carlo/SciPy optimization
src/forecasting/       Feature 9 — ARIMA + moving-average baseline forecasting
src/sentiment/         Feature 8 — live news sentiment (Google News RSS + VADER)
frontend/              React + react-three-fiber + GSAP ScrollTrigger 3D dashboard
notebooks/             EDA and modeling notebooks
tests/                 Unit tests for each module
```

## Tech stack

**Backend:** Python, pandas/NumPy, yfinance, SQLite (Postgres-compatible
schema), SciPy (optimization), statsmodels (ARIMA), VADER (sentiment),
FastAPI/Uvicorn.

**Frontend:** React, Vite, Three.js via `@react-three/fiber` + `@react-three/drei`,
GSAP ScrollTrigger (scroll-driven camera/scene), Recharts, Zustand.

Full backend list in [requirements.txt](requirements.txt); frontend in
[frontend/package.json](frontend/package.json).

## Disclaimer

All analytics, forecasts, and "recommendations" produced by this system are
for educational purposes only. Nothing here constitutes financial advice.
