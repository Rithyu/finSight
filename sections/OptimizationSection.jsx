import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, Legend, ZAxis,
} from "recharts";
import { optimizePortfolio } from "../api/client";
import useScrollStore from "../store/useScrollStore";
import useReveal from "../hooks/useReveal";
import StatTile from "../components/StatTile";

const TICKERS = ["AAPL", "MSFT", "NVDA", "TSLA", "BTC-USD"];

export default function OptimizationSection() {
  const ref = useRef();
  useReveal(ref);
  const setSceneData = useScrollStore((s) => s.setSceneData);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const data = await optimizePortfolio(TICKERS, 365, 1500);
      if (cancelled) return;
      setReport(data);
      setSceneData("optimization", data);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [setSceneData]);

  const frontierPoints = report
    ? report.efficient_frontier.map((p) => ({ x: p.volatility * 100, y: p.return * 100 }))
    : [];

  const weightBars = report
    ? TICKERS.map((t) => ({
        ticker: t,
        "Max Sharpe": (report.max_sharpe.weights[t] * 100) || 0,
        "Min Volatility": (report.min_volatility.weights[t] * 100) || 0,
        "Equal Weight": (report.equal_weight.weights[t] * 100) || 0,
      }))
    : [];

  return (
    <section id="optimization" className="section">
      <div className="section-inner interactive" ref={ref}>
        <div className="section-label">Feature · Portfolio Optimization</div>
        <h2 className="section-title">Find the best allocation across risk and return</h2>
        <p className="section-sub">
          {TICKERS.join(", ")} — 1,500 simulated portfolios (Monte Carlo) plus SciPy-optimized
          maximum Sharpe and minimum volatility allocations.
        </p>

        {loading || !report ? (
          <p className="muted loading-dots">Running optimization</p>
        ) : (
          <>
            <div className="grid-3">
              <StatTile label="Max Sharpe portfolio" value={`Sharpe ${report.max_sharpe.sharpe_ratio.toFixed(2)}`} delta={`Return ${(report.max_sharpe.expected_return * 100).toFixed(1)}% · Vol ${(report.max_sharpe.volatility * 100).toFixed(1)}%`} />
              <StatTile label="Min volatility portfolio" value={`Vol ${(report.min_volatility.volatility * 100).toFixed(1)}%`} delta={`Return ${(report.min_volatility.expected_return * 100).toFixed(1)}% · Sharpe ${report.min_volatility.sharpe_ratio.toFixed(2)}`} />
              <StatTile label="Equal weight portfolio" value={`Sharpe ${report.equal_weight.sharpe_ratio.toFixed(2)}`} delta={`Return ${(report.equal_weight.expected_return * 100).toFixed(1)}% · Vol ${(report.equal_weight.volatility * 100).toFixed(1)}%`} />
            </div>

            <div className="glass-panel panel">
              <strong>Efficient frontier</strong>
              <div className="legend-row" style={{ margin: "8px 0" }}>
                <span><span className="legend-dot" style={{ background: "var(--series-1)" }} />Simulated portfolios</span>
                <span><span className="legend-dot" style={{ background: "var(--status-good)" }} />Max Sharpe</span>
                <span><span className="legend-dot" style={{ background: "var(--series-8)" }} />Min Volatility</span>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <ScatterChart>
                  <CartesianGrid stroke="var(--gridline)" />
                  <XAxis type="number" dataKey="x" name="Volatility" unit="%" tick={{ fontSize: 11, fill: "var(--text-muted)" }} label={{ value: "Volatility (%)", position: "insideBottom", offset: -5, fill: "var(--text-muted)", fontSize: 12 }} />
                  <YAxis type="number" dataKey="y" name="Return" unit="%" tick={{ fontSize: 11, fill: "var(--text-muted)" }} label={{ value: "Return (%)", angle: -90, position: "insideLeft", fill: "var(--text-muted)", fontSize: 12 }} />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} />
                  <Scatter data={frontierPoints} fill="var(--series-1)" opacity={0.5} />
                  <Scatter
                    data={[{ x: report.max_sharpe.volatility * 100, y: report.max_sharpe.expected_return * 100 }]}
                    fill="var(--status-good)" shape="star"
                  />
                  <Scatter
                    data={[{ x: report.min_volatility.volatility * 100, y: report.min_volatility.expected_return * 100 }]}
                    fill="var(--series-8)" shape="star"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-panel panel">
              <strong>Recommended allocation by strategy</strong>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={weightBars}>
                  <CartesianGrid stroke="var(--gridline)" vertical={false} />
                  <XAxis dataKey="ticker" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} formatter={(v) => `${v.toFixed(1)}%`} />
                  <Legend />
                  <Bar dataKey="Max Sharpe" fill="var(--series-1)" />
                  <Bar dataKey="Min Volatility" fill="var(--series-8)" />
                  <Bar dataKey="Equal Weight" fill="var(--text-muted)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
