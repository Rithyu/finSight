# 12-Month Development Roadmap

**Update:** Months 3–9's core analytics (returns/MAs, KPIs, risk, portfolio
analytics + optimization, forecasting, sentiment) were built ahead of schedule
alongside a FastAPI backend and a React/Three.js scrollytelling frontend
(Month 10 scope), so the whole pipeline is demoable end-to-end today. Skipped
for now: Prophet/LSTM forecasting, FinBERT sentiment, and PDF report
rendering — ARIMA, VADER, and a text/JSON report cover the same features with
a much lighter dependency footprint. See the table below for the original
sequencing; treat "done" items as done regardless of month number.


Each month has one primary deliverable so progress stays demoable. Months are
sequential dependencies — analytics needs cleaned data, portfolio needs
analytics, etc.

| Month | Focus | Deliverable | Status |
|---|---|---|---|
| 1 | Research & planning | Proposal, dataset list, architecture diagram | ✅ done |
| 2 | Data collection | `src/data_collection/` — stocks/ETFs/crypto/index/macro fetchers | ✅ done |
| 3 | Cleaning & database | `src/data_processing/`, `daily_returns` table populated | ✅ done |
| 4 | EDA | Notebook: trend analysis, price/volume/return charts | ⬜ (covered live in the Stock Analysis frontend section instead) |
| 5 | KPIs & risk | `src/analytics/` (Sharpe, vol, beta, VaR), `src/risk/` risk score | ✅ done |
| 6 | Portfolio dashboard | `src/portfolio/` core metrics + dashboard page | ✅ done (React, not Streamlit) |
| 7 | Portfolio optimization | Monte Carlo, efficient frontier, max-Sharpe/min-vol | ✅ done |
| 8 | News sentiment | `src/sentiment/` (VADER on free Google News RSS) | ✅ done (VADER only, no FinBERT) |
| 9 | Forecasting | ARIMA, moving-average baseline + RMSE/MAE/MAPE | ✅ done (no Prophet/LSTM yet) |
| 10 | Full dashboard | 9-section 3D scrollytelling frontend, all sections live | ✅ done |
| 11 | Automated reports | Live insights summary + downloadable text report | ✅ done (no PDF rendering yet) |
| 12 | Docs & deployment | Deploy, final report, PPT, demo video, repo polish | ⬜ next |

## What's left for the full 12-month scope

1. **Prophet + LSTM forecasting** to sit alongside ARIMA in `src/forecasting/`
   and the Forecasting section's model dropdown.
2. **FinBERT sentiment** as an alternative to VADER for finer-grained scoring.
3. **PDF/HTML report rendering** (Jinja2 + WeasyPrint) — currently the Reports
   section generates the same insights as structured JSON/text, not a styled
   PDF.
4. **Macroeconomic indicators** (Feature 11: FRED data, inflation/rates vs.
   market returns) — not yet wired into either backend or frontend.
5. **Deployment**: Streamlit Cloud/Render/Vercel hosting, demo video, PPT.

## Definition of done for each module

- Runs end-to-end from the CLI with no manual steps beyond `.env` setup.
- Reads/writes only through `database/db_connection.py` — no ad-hoc file paths.
- Has at least one test in `tests/` that runs offline (mocked API / fixture data).
- Documented with a short module-level docstring, not inline comment noise.
