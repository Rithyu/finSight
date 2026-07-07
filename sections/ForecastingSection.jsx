import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer, ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { getAssets, getForecast } from "../api/client";
import useScrollStore from "../store/useScrollStore";
import useReveal from "../hooks/useReveal";
import StatTile from "../components/StatTile";

export default function ForecastingSection() {
  const ref = useRef();
  useReveal(ref);
  const setSceneData = useScrollStore((s) => s.setSceneData);
  const [assets, setAssets] = useState([]);
  const [ticker, setTicker] = useState("AAPL");
  const [model, setModel] = useState("arima");
  const [horizon, setHorizon] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getAssets().then(setAssets); }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      const result = await getForecast(ticker, model, horizon);
      if (cancelled) return;
      setData(result);
      setSceneData("forecasting", { history: result.history, forecast: result.forecast });
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [ticker, model, horizon, setSceneData]);

  const chartData = data
    ? [
        ...data.history.map((h) => ({ date: h.date, actual: h.price })),
        ...data.forecast.map((f) => ({
          date: f.date, predicted: f.predicted_price,
          lower: f.confidence_lower, upper: f.confidence_upper,
        })),
      ]
    : [];

  return (
    <section id="forecasting" className="section">
      <div className="section-inner interactive" ref={ref}>
        <div className="section-label">Feature · Price Forecasting</div>
        <h2 className="section-title">Forecast, not prophecy</h2>
        <p className="disclaimer">
          Stock forecasting is inherently uncertain. These models are for educational
          analysis of trend patterns only, not a guaranteed prediction of future prices.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <select value={ticker} onChange={(e) => setTicker(e.target.value)}>
            {assets.map((a) => <option key={a.ticker} value={a.ticker}>{a.ticker}</option>)}
          </select>
          <select value={model} onChange={(e) => setModel(e.target.value)}>
            <option value="arima">ARIMA</option>
            <option value="ma">Moving Average baseline</option>
          </select>
          <select value={horizon} onChange={(e) => setHorizon(Number(e.target.value))}>
            <option value={7}>Next 7 days</option>
            <option value={30}>Next 30 days</option>
            <option value={90}>Next 90 days</option>
          </select>
        </div>

        {loading || !data ? (
          <p className="muted loading-dots">Fitting model</p>
        ) : (
          <>
            <div className="grid-3">
              <StatTile label="RMSE (backtest)" value={data.metrics.rmse.toFixed(2)} />
              <StatTile label="MAE (backtest)" value={data.metrics.mae.toFixed(2)} />
              <StatTile label="MAPE (backtest)" value={`${data.metrics.mape.toFixed(1)}%`} />
            </div>

            <div className="glass-panel panel">
              <div className="legend-row" style={{ marginBottom: 8 }}>
                <span><span className="legend-dot" style={{ background: "var(--series-1)" }} />Actual</span>
                <span><span className="legend-dot" style={{ background: "var(--series-3)" }} />Predicted</span>
                <span><span className="legend-dot" style={{ background: "var(--text-muted)" }} />Confidence band</span>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={chartData}>
                  <CartesianGrid stroke="var(--gridline)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--text-muted)" }} minTickGap={40} />
                  <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                  <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} />
                  <Line type="monotone" dataKey="actual" stroke="var(--series-1)" dot={false} strokeWidth={2} connectNulls={false} />
                  <Line type="monotone" dataKey="predicted" stroke="var(--series-3)" dot={false} strokeWidth={2} strokeDasharray="5 3" />
                  <Line type="monotone" dataKey="upper" stroke="var(--text-muted)" dot={false} strokeWidth={1} opacity={0.6} />
                  <Line type="monotone" dataKey="lower" stroke="var(--text-muted)" dot={false} strokeWidth={1} opacity={0.6} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
