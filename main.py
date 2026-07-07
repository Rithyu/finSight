"""FinSight REST API — thin FastAPI layer over src/* analytics modules.

Run with: uvicorn api.main:app --reload --port 8000
"""
from datetime import datetime

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database.db_connection import get_connection, init_db
from api.schemas import PortfolioRequest, OptimizeRequest, RiskPortfolioRequest

from src.analytics.kpis import asset_summary, moving_average_series, correlation_matrix, load_price_series
from src.risk.risk_metrics import asset_risk_profile, sector_concentration, asset_concentration
from src.portfolio.portfolio_analytics import analyze_portfolio
from src.portfolio.optimization import full_optimization_report
from src.forecasting.forecast import get_forecast
from src.sentiment.news_sentiment import get_ticker_sentiment

app = FastAPI(title="FinSight API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    init_db()


def _require_ticker(ticker: str) -> None:
    with get_connection() as conn:
        row = conn.execute("SELECT 1 FROM assets WHERE ticker = ?", (ticker,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail=f"Unknown ticker '{ticker}'")


@app.get("/api/health")
def health():
    return {"status": "ok", "time": datetime.utcnow().isoformat()}


@app.get("/api/assets")
def list_assets():
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT ticker, asset_name, asset_type, sector, currency FROM assets ORDER BY asset_type, ticker"
        ).fetchall()
    return [
        {"ticker": r[0], "asset_name": r[1], "asset_type": r[2], "sector": r[3], "currency": r[4]}
        for r in rows
    ]


@app.get("/api/prices/{ticker}")
def prices(ticker: str, days: int = 365):
    _require_ticker(ticker)
    df = load_price_series(ticker, days=days).reset_index()
    df["date"] = df["date"].dt.strftime("%Y-%m-%d")
    return df.to_dict(orient="records")


@app.get("/api/analytics/{ticker}")
def analytics(ticker: str, benchmark: str = "^GSPC", days: int = 365):
    _require_ticker(ticker)
    _require_ticker(benchmark)
    return asset_summary(ticker, benchmark=benchmark, days=days)


@app.get("/api/moving-averages/{ticker}")
def moving_averages(ticker: str, days: int = 365):
    _require_ticker(ticker)
    df = moving_average_series(ticker, days=days)
    return df.to_dict(orient="records")


@app.get("/api/correlation")
def correlation(tickers: str, days: int = 365):
    ticker_list = [t.strip() for t in tickers.split(",") if t.strip()]
    for t in ticker_list:
        _require_ticker(t)
    matrix = correlation_matrix(ticker_list, days=days).round(4)
    return {"tickers": ticker_list, "matrix": matrix.to_dict()}


@app.post("/api/portfolio/analyze")
def portfolio_analyze(req: PortfolioRequest):
    holdings = [h.model_dump() for h in req.holdings]
    for h in holdings:
        _require_ticker(h["ticker"])
    return analyze_portfolio(holdings, benchmark=req.benchmark, days=req.days)


@app.post("/api/portfolio/optimize")
def portfolio_optimize(req: OptimizeRequest):
    for t in req.tickers:
        _require_ticker(t)
    return full_optimization_report(req.tickers, days=req.days, n_portfolios=req.n_portfolios)


@app.get("/api/risk/{ticker}")
def risk(ticker: str, benchmark: str = "^GSPC", days: int = 365):
    _require_ticker(ticker)
    _require_ticker(benchmark)
    return asset_risk_profile(ticker, benchmark=benchmark, days=days)


@app.post("/api/risk/portfolio")
def risk_portfolio(req: RiskPortfolioRequest):
    holdings = [h.model_dump() for h in req.holdings]
    for h in holdings:
        _require_ticker(h["ticker"])
    profiles = [asset_risk_profile(h["ticker"], benchmark=req.benchmark, days=req.days) for h in holdings]
    return {
        "asset_risk_profiles": profiles,
        "sector_concentration": sector_concentration(holdings),
        "asset_concentration": asset_concentration(holdings),
    }


@app.get("/api/sector-comparison")
def sector_comparison(tickers: str, benchmark: str = "^GSPC", days: int = 365):
    ticker_list = [t.strip() for t in tickers.split(",") if t.strip()]
    for t in ticker_list:
        _require_ticker(t)
    return [asset_summary(t, benchmark=benchmark, days=days) for t in ticker_list]


@app.get("/api/sentiment/{ticker}")
def sentiment(ticker: str, limit: int = 20):
    _require_ticker(ticker)
    return get_ticker_sentiment(ticker, limit=limit)


@app.get("/api/forecast/{ticker}")
def forecast(ticker: str, model: str = "arima", horizon: int = 30):
    _require_ticker(ticker)
    if horizon not in (7, 30, 90):
        raise HTTPException(status_code=400, detail="horizon must be 7, 30, or 90")
    return get_forecast(ticker, model=model, horizon=horizon)


@app.post("/api/report/summary")
def report_summary(req: PortfolioRequest):
    holdings = [h.model_dump() for h in req.holdings]
    for h in holdings:
        _require_ticker(h["ticker"])

    portfolio = analyze_portfolio(holdings, benchmark=req.benchmark, days=req.days)
    risk_profiles = [asset_risk_profile(h["ticker"], benchmark=req.benchmark, days=req.days) for h in holdings]

    best = portfolio["best_asset"]
    worst = portfolio["worst_asset"]
    dominant_sector_warning = portfolio["sector_concentration"]["warning"]

    insights = [
        f"Over the last {req.days} days, the portfolio returned "
        f"{portfolio['portfolio_return'] * 100:.1f}% (annualized) with "
        f"{portfolio['portfolio_volatility'] * 100:.1f}% annualized volatility "
        f"and a Sharpe ratio of {portfolio['sharpe_ratio']:.2f}.",
        f"{best['ticker']} was the best-performing holding "
        f"({best['cumulative_return'] * 100:.1f}% cumulative return), while "
        f"{worst['ticker']} was the weakest ({worst['cumulative_return'] * 100:.1f}%).",
        f"Maximum drawdown over the period was {portfolio['max_drawdown'] * 100:.1f}%.",
    ]
    if dominant_sector_warning:
        insights.append(dominant_sector_warning)

    high_risk = [p["ticker"] for p in risk_profiles if p["risk_score"] == "High"]
    if high_risk:
        insights.append(f"High-risk holdings flagged: {', '.join(high_risk)}.")

    return {
        "generated_date": datetime.utcnow().strftime("%Y-%m-%d"),
        "portfolio": portfolio,
        "risk_profiles": risk_profiles,
        "insights": insights,
        "disclaimer": "Educational analysis only — not financial advice.",
    }
