"""Central configuration: asset universe, file paths, API keys.

Every module reads tickers and paths from here instead of hardcoding them,
so the asset universe can be changed in one place.
"""
from pathlib import Path
import os
from dotenv import load_dotenv

load_dotenv()

# --- Paths ---
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_RAW_DIR = BASE_DIR / "data" / "raw"
DATA_PROCESSED_DIR = BASE_DIR / "data" / "processed"
DATA_EXTERNAL_DIR = BASE_DIR / "data" / "external"
DATABASE_PATH = BASE_DIR / "database" / "finsight.db"
SCHEMA_PATH = BASE_DIR / "database" / "schema.sql"
REPORTS_OUTPUT_DIR = BASE_DIR / "reports_output"

for _dir in (DATA_RAW_DIR, DATA_PROCESSED_DIR, DATA_EXTERNAL_DIR, REPORTS_OUTPUT_DIR):
    _dir.mkdir(parents=True, exist_ok=True)

# --- API keys (only needed by later modules) ---
ALPHA_VANTAGE_API_KEY = os.getenv("ALPHA_VANTAGE_API_KEY", "")
FRED_API_KEY = os.getenv("FRED_API_KEY", "")
NEWS_API_KEY = os.getenv("NEWS_API_KEY", "")

# --- Default asset universe ---
# Each entry: ticker -> (asset_name, asset_type, sector)
STOCKS = {
    "AAPL": ("Apple Inc.", "stock", "Technology"),
    "MSFT": ("Microsoft Corporation", "stock", "Technology"),
    "TSLA": ("Tesla Inc.", "stock", "Consumer Discretionary"),
    "NVDA": ("NVIDIA Corporation", "stock", "Technology"),
    "AMZN": ("Amazon.com Inc.", "stock", "Consumer Discretionary"),
}

ETFS = {
    "SPY": ("SPDR S&P 500 ETF Trust", "etf", "Broad Market"),
    "QQQ": ("Invesco QQQ Trust", "etf", "Technology"),
    "VOO": ("Vanguard S&P 500 ETF", "etf", "Broad Market"),
}

INDICES = {
    "^GSPC": ("S&P 500", "index", "Broad Market"),
    "^IXIC": ("Nasdaq Composite", "index", "Technology"),
    "^NSEI": ("Nifty 50", "index", "Broad Market"),
    "^BSESN": ("Sensex", "index", "Broad Market"),
}

CRYPTO = {
    "BTC-USD": ("Bitcoin", "crypto", "Cryptocurrency"),
    "ETH-USD": ("Ethereum", "crypto", "Cryptocurrency"),
}

ASSET_UNIVERSE = {**STOCKS, **ETFS, **INDICES, **CRYPTO}

# --- Default collection window ---
DEFAULT_PERIOD = "5y"      # how much history to pull on first run
DEFAULT_INTERVAL = "1d"    # daily bars
