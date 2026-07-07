import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { getRiskPortfolio } from "../api/client";
import useScrollStore from "../store/useScrollStore";
import useReveal from "../hooks/useReveal";

const HOLDINGS = [
  { ticker: "AAPL", weight: 0.25 }, { ticker: "MSFT", weight: 0.25 },
  { ticker: "NVDA", weight: 0.2 }, { ticker: "TSLA", weight: 0.15 },
  { ticker: "BTC-USD", weight: 0.15 },
];

const SCORE_CLASS = { Low: "up", Medium: "", High: "down" };
const SCORE_COLOR = { Low: "var(--status-good)", Medium: "var(--status-warning)", High: "var(--status-critical)" };

export default function RiskSection() {
  const ref = useRef();
  useReveal(ref);
  const setSceneData = useScrollStore((s) => s.setSceneData);
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await getRiskPortfolio(HOLDINGS, "^GSPC", 365);
      if (cancelled) return;
      setData(result);
      const worst = result.asset_risk_profiles.find((p) => p.risk_score === "High") || result.asset_risk_profiles[0];
      setSceneData("risk", { profile: worst });
    })();
    return () => { cancelled = true; };
  }, [setSceneData]);

  const varChart = data
    ? data.asset_risk_profiles.map((p) => ({
        ticker: p.ticker,
        "VaR 95%": p.value_at_risk_95 * 100,
        "CVaR 95%": p.conditional_var_95 * 100,
        "Max Drawdown": Math.abs(p.max_drawdown) * 100,
      }))
    : [];

  return (
    <section id="risk" className="section">
      <div className="section-inner interactive" ref={ref}>
        <div className="section-label">Feature · Risk Analytics</div>
        <h2 className="section-title">Understand risk before it becomes a loss</h2>

        {!data ? (
          <p className="muted loading-dots">Computing risk profiles</p>
        ) : (
          <>
            <div className="grid-3">
              {data.asset_risk_profiles.map((p) => (
                <div key={p.ticker} className="glass-panel panel">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{p.ticker}</strong>
                    <span className="status-badge" style={{ color: SCORE_COLOR[p.risk_score], borderColor: SCORE_COLOR[p.risk_score] }}>
                      {p.risk_score} risk
                    </span>
                  </div>
                  <p className="secondary tabular" style={{ fontSize: 13 }}>
                    Volatility {(p.annualized_volatility * 100).toFixed(1)}% · Beta {p.beta.toFixed(2)}<br />
                    VaR(95%) {(p.value_at_risk_95 * 100).toFixed(1)}% · Max DD {(p.max_drawdown * 100).toFixed(1)}%
                  </p>
                </div>
              ))}
            </div>

            {data.sector_concentration.warning && (
              <div className="glass-panel panel disclaimer">{data.sector_concentration.warning}</div>
            )}
            {data.asset_concentration.warning && (
              <div className="glass-panel panel disclaimer">{data.asset_concentration.warning}</div>
            )}

            <div className="glass-panel panel">
              <strong>Value at Risk, Conditional VaR & Max Drawdown by asset</strong>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={varChart}>
                  <CartesianGrid stroke="var(--gridline)" vertical={false} />
                  <XAxis dataKey="ticker" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} tickFormatter={(v) => `${v.toFixed(0)}%`} />
                  <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} formatter={(v) => `${v.toFixed(1)}%`} />
                  <Legend />
                  <Bar dataKey="VaR 95%" fill="var(--series-1)" />
                  <Bar dataKey="CVaR 95%" fill="var(--series-8)" />
                  <Bar dataKey="Max Drawdown" fill="var(--status-critical)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
