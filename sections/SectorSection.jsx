import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ScatterChart, Scatter, Legend,
} from "recharts";
import { getSectorComparison, getCorrelation } from "../api/client";
import useScrollStore from "../store/useScrollStore";
import useReveal from "../hooks/useReveal";
import CorrelationHeatmap from "../components/CorrelationHeatmap";

const TICKERS = ["AAPL", "MSFT", "NVDA", "TSLA", "AMZN", "BTC-USD"];

export default function SectorSection() {
  const ref = useRef();
  useReveal(ref);
  const setSceneData = useScrollStore((s) => s.setSceneData);
  const [assets, setAssets] = useState(null);
  const [corr, setCorr] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [sectorData, corrData] = await Promise.all([
        getSectorComparison(TICKERS, "^GSPC", 365),
        getCorrelation(TICKERS, 365),
      ]);
      if (cancelled) return;
      setAssets(sectorData);
      setCorr(corrData);
      setSceneData("sector", { assets: sectorData });
    })();
    return () => { cancelled = true; };
  }, [setSceneData]);

  const returnVol = assets
    ? assets.map((a) => ({ ticker: a.ticker, return: a.annualized_return * 100, volatility: a.annualized_volatility * 100, sharpe: a.sharpe_ratio }))
    : [];

  return (
    <section id="sector" className="section">
      <div className="section-inner interactive" ref={ref}>
        <div className="section-label">Feature · Sector & Asset Comparison</div>
        <h2 className="section-title">Compare assets side by side</h2>

        {!assets ? (
          <p className="muted loading-dots">Loading comparison</p>
        ) : (
          <>
            <div className="glass-panel panel">
              <strong>Annualized return vs volatility</strong>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={returnVol}>
                  <CartesianGrid stroke="var(--gridline)" vertical={false} />
                  <XAxis dataKey="ticker" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} tickFormatter={(v) => `${v.toFixed(0)}%`} />
                  <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} formatter={(v) => `${v.toFixed(1)}%`} />
                  <Legend />
                  <Bar dataKey="return" name="Annualized return" fill="var(--series-1)" />
                  <Bar dataKey="volatility" name="Annualized volatility" fill="var(--series-8)" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-panel panel">
              <strong>Risk-return scatter</strong>
              <ResponsiveContainer width="100%" height={260}>
                <ScatterChart>
                  <CartesianGrid stroke="var(--gridline)" />
                  <XAxis type="number" dataKey="volatility" name="Volatility" unit="%" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                  <YAxis type="number" dataKey="return" name="Return" unit="%" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} />
                  <Scatter data={returnVol} fill="var(--series-1)" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>

            {corr && (
              <div className="glass-panel panel">
                <strong>Correlation matrix</strong>
                <div style={{ marginTop: 10 }}>
                  <CorrelationHeatmap tickers={corr.tickers} matrix={corr.matrix} />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
