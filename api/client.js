import axios from "axios";

const api = axios.create({ baseURL: "http://127.0.0.1:8000/api", timeout: 30000 });

export const getAssets = () => api.get("/assets").then((r) => r.data);

export const getPrices = (ticker, days = 365) =>
  api.get(`/prices/${encodeURIComponent(ticker)}`, { params: { days } }).then((r) => r.data);

export const getAnalytics = (ticker, benchmark = "^GSPC", days = 365) =>
  api.get(`/analytics/${encodeURIComponent(ticker)}`, { params: { benchmark, days } }).then((r) => r.data);

export const getMovingAverages = (ticker, days = 365) =>
  api.get(`/moving-averages/${encodeURIComponent(ticker)}`, { params: { days } }).then((r) => r.data);

export const getCorrelation = (tickers, days = 365) =>
  api.get("/correlation", { params: { tickers: tickers.join(","), days } }).then((r) => r.data);

export const analyzePortfolio = (holdings, benchmark = "^GSPC", days = 365) =>
  api.post("/portfolio/analyze", { holdings, benchmark, days }).then((r) => r.data);

export const optimizePortfolio = (tickers, days = 365, n_portfolios = 2000) =>
  api.post("/portfolio/optimize", { tickers, days, n_portfolios }).then((r) => r.data);

export const getRisk = (ticker, benchmark = "^GSPC", days = 365) =>
  api.get(`/risk/${encodeURIComponent(ticker)}`, { params: { benchmark, days } }).then((r) => r.data);

export const getRiskPortfolio = (holdings, benchmark = "^GSPC", days = 365) =>
  api.post("/risk/portfolio", { holdings, benchmark, days }).then((r) => r.data);

export const getSectorComparison = (tickers, benchmark = "^GSPC", days = 365) =>
  api.get("/sector-comparison", { params: { tickers: tickers.join(","), benchmark, days } }).then((r) => r.data);

export const getSentiment = (ticker, limit = 20) =>
  api.get(`/sentiment/${encodeURIComponent(ticker)}`, { params: { limit } }).then((r) => r.data);

export const getForecast = (ticker, model = "arima", horizon = 30) =>
  api.get(`/forecast/${encodeURIComponent(ticker)}`, { params: { model, horizon } }).then((r) => r.data);

export const getReportSummary = (holdings, benchmark = "^GSPC", days = 365) =>
  api.post("/report/summary", { holdings, benchmark, days }).then((r) => r.data);

export default api;
