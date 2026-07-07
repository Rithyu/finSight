import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, AreaChart, Area, BarChart, Bar, Legend,
} from "recharts";
import { analyzePortfolio } from "../api/client";
import useScrollStore from "../store/useScrollStore";
import useReveal from "../hooks/useReveal";
import StatTile from "../components/StatTile";

const DEFAULT_HOLDINGS = [
  { ticker: "AAPL", weight: 25 },
  { ticker: "MSFT", weight: 25 },
  { ticker: "NVDA", weight: 20 },
  { ticker: "TSLA", weight: 15 },
  { ticker: "BTC-USD", weight: 15 },
];

const COLORS = ["#3987e5", "#199e70", "#c98500", "#9085e9", "#e66767", "#d95926"];

export default function PortfolioSection() {
  const ref = useRef();
  useReveal(ref);
  const setSceneData = useScrollStore((s) => s.setSceneData);

  const [weights, setWeights] = useState(DEFAULT_HOLDINGS);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handle = setTimeout(async () => {
      setLoading(true);
      const holdings = weights.map((w) => ({ ticker: w.ticker, weight: w.weight / 100 }));
      const data = await analyzePortfolio(holdings, "^GSPC", 365);
      setResult(data);
      setSceneData("portfolio", { weights: data.weights });
      setLoading(false);
    }, 400);
    return () => clearTimeout(handle);
  }, [weights, setSceneData]);

  const updateWeight = (ticker, value) => {
    setWeights((prev) => prev.map((w) => (w.ticker === ticker ? { ...w, weight: Number(value) } : w)));
  };

  const chartData = result
    ? result.value_series.map((v, i) => ({
        date: v.date,
        portfolio: v.value,
        benchmark: result.benchmark_series[i]?.value,
      }))
    : [];

  const pieData = weights.map((w) => ({ name: w.ticker, value: w.weight }));

  return (
    <section id="portfolio" className="section">
      <div className="section-inner interactive" ref={ref}>
        <div className="section-label">Feature · Portfolio Dashboard</div>
        <h2 className="section-title">Build a custom portfolio and track it live</h2>

        <div className="glass-panel panel">
          {weights.map((w, i) => (
            <div key={w.ticker} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <span style={{ width: 90 }}>{w.ticker}</span>
              <input
                type="range" min="1" max="80" value={w.weight}
                onChange={(e) => updateWeight(w.ticker, e.target.value)}
                style={{ flex: 1 }}
              />
              <span className="tabular" style={{ width: 48, color: COLORS[i % COLORS.length] }}>{w.weight}%</span>
            </div>
          ))}
        </div>

        {loading || !result ? (
          <p className="muted loading-dots">Recalculating portfolio</p>
        ) : (
          <>
            <div className="grid-4">
              <StatTile label="Annualized return" value={`${(result.portfolio_return * 100).toFixed(1)}%`} deltaDirection={result.portfolio_return >= 0 ? "up" : "down"} />
              <StatTile label="Volatility" value={`${(result.portfolio_volatility * 100).toFixed(1)}%`} />
              <StatTile label="Sharpe ratio" value={result.sharpe_ratio.toFixed(2)} />
              <StatTile label="Max drawdown" value={`${(result.max_drawdown * 100).toFixed(1)}%`} />
            </div>

            {result.sector_concentration.warning && (
              <div className="glass-panel panel disclaimer">{result.sector_concentration.warning}</div>
            )}

            <div className="grid-2">
              <div className="glass-panel panel">
                <strong>Allocation</strong>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="legend-row">
                  {pieData.map((p, i) => (
                    <span key={p.name}><span className="legend-dot" style={{ background: COLORS[i % COLORS.length] }} />{p.name}</span>
                  ))}
                </div>
              </div>

              <div className="glass-panel panel">
                <strong>Risk contribution by asset</strong>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={result.risk_contribution} layout="vertical">
                    <XAxis type="number" tick={{ fontSize: 11, fill: "var(--text-muted)" }} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                    <YAxis type="category" dataKey="ticker" tick={{ fontSize: 11, fill: "var(--text-muted)" }} width={70} />
                    <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} formatter={(v) => `${(v * 100).toFixed(1)}%`} />
                    <Bar dataKey="risk_contribution_pct" fill="var(--series-6)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel panel">
              <div className="legend-row" style={{ marginBottom: 8 }}>
                <span><span className="legend-dot" style={{ background: "var(--series-1)" }} />Portfolio (base 100)</span>
                <span><span className="legend-dot" style={{ background: "var(--text-muted)" }} />S&P 500 (base 100)</span>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData}>
                  <CartesianGrid stroke="var(--gridline)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--text-muted)" }} minTickGap={40} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} domain={["auto", "auto"]} />
                  <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} />
                  <Line type="monotone" dataKey="portfolio" stroke="var(--series-1)" dot={false} strokeWidth={2} />
                  <Line type="monotone" dataKey="benchmark" stroke="var(--text-muted)" dot={false} strokeWidth={1.5} strokeDasharray="4 3" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <p className="secondary">
              Best asset: <strong className="up">{result.best_asset.ticker}</strong> ({(result.best_asset.cumulative_return * 100).toFixed(1)}%) ·
              {" "}Worst asset: <strong className="down">{result.worst_asset.ticker}</strong> ({(result.worst_asset.cumulative_return * 100).toFixed(1)}%)
            </p>
          </>
        )}
      </div>
    </section>
  );
}
