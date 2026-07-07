from pydantic import BaseModel, Field


class Holding(BaseModel):
    ticker: str
    weight: float = Field(gt=0, le=1)


class PortfolioRequest(BaseModel):
    holdings: list[Holding]
    benchmark: str = "^GSPC"
    days: int = 365


class OptimizeRequest(BaseModel):
    tickers: list[str]
    days: int = 365
    n_portfolios: int = 3000


class RiskPortfolioRequest(BaseModel):
    holdings: list[Holding]
    benchmark: str = "^GSPC"
    days: int = 365
