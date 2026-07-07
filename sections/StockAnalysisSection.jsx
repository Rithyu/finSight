import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { getAssets, getMovingAverages, getAnalytics } from "../api/client";
import useScrollStore from "../store/useScrollStore";
import useReveal from "../hooks/useReveal";
import StatTile from "../components/StatTile";

export default function StockAnalysisSection() {
  const ref = useRef();
  useReveal(ref);
  const setSceneData = useScrollStore((s) => s.setSceneData);

  const [assets, setAssets] = useState([]);
  const [ticker, setTicker] = useState("AAPL");
  const [series, setSeries] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getAssets().then(setAssets); }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      const [ma, kpi] = await Promise.all([
        getMovingAverages(ticker, 365),
        getAnalytics(ticker, "^GSPC", 365),
      ]);
      if (cancelled) return;
      setSeries(ma);
      setSummary(kpi);
      setSceneData("stock", { series: ma });
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [ticker, setSceneData]);

  return (
    <section id="stock" className="section">
      <div className="section-inner interactive" ref={ref}>
        <div className="section-label">Feature · Stock Trend Analysis</div>
        <h2 className="section-title">Analyze any stock, ETF, index, or crypto asset</h2>

        <div>
          <select value={ticker} onChange={(e) => setTicker(e.target.value)}>
            {assets.map((a) => (
              <option key={a.ticker} value={a.ticker}>{a.ticker} — {a.asset_name}</option>
            ))}
          </select>
        </div>

        {loading || !summary ? (
          <p className="muted loading-dots">Loading</p>
        ) : (
          <>
            <div className="grid-4">
              <StatTile label="Latest close" value={`$${summary.latest_close.toFixed(2)}`} />
              <StatTile
                label="Cumulative return (1y)"
                value={`${(summary.cumulative_return * 100).toFixed(1)}%`}
                deltaDirection={summary.cumulative_return >= 0 ? "up" : "down"}
              />
              <StatTile label="Annualized volatility" value={`${(summary.annualized_volatility * 100).toFixed(1)}%`} />
              <StatTile label="Sharpe ratio" value={summary.sharpe_ratio.toFixed(2)} />
            </div>

            <div className="glass-panel panel">
              <div className="legend-row" style={{ marginBottom: 8 }}>
                <span><span className="legend-dot" style={{ background: "var(--series-1)" }} />Close</span>
                <span><span className="legend-dot" style={{ background: "var(--series-3)" }} />MA 20</span>
                <span><span className="legend-dot" style={{ background: "var(--series-5)" }} />MA 50</span>
                <span><span className="legend-dot" style={{ background: "var(--series-6)" }} />MA 200</span>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart data={series}>
                  <CartesianGrid stroke="var(--gridline)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--text-muted)" }} minTickGap={40} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} domain={["auto", "auto"]} />
                  <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} />
                  <Line type="monotone" dataKey="close" stroke="var(--series-1)" dot={false} strokeWidth={2} />
                  <Line type="monotone" dataKey="moving_average_20" stroke="var(--series-3)" dot={false} strokeWidth={1.5} />
                  <Line type="monotone" dataKey="moving_average_50" stroke="var(--series-5)" dot={false} strokeWidth={1.5} />
                  <Line type="monotone" dataKey="moving_average_200" stroke="var(--series-6)" dot={false} strokeWidth={1.5} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-panel panel">
              <strong>Volume</strong>
              <ResponsiveContainer width="100%" height={120}>
                <ComposedChart data={series}>
                  <XAxis dataKey="date" hide />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} />
                  <Bar dataKey="volume" fill="var(--series-2)" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <p className="secondary">
              Best month: <strong>{summary.best_month}</strong> ({(summary.best_return * 100).toFixed(1)}%) ·
              {" "}Worst month: <strong>{summary.worst_month}</strong> ({(summary.worst_return * 100).toFixed(1)}%) ·
              {" "}Beta vs S&P 500: <strong>{summary.beta_vs_benchmark.toFixed(2)}</strong>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
