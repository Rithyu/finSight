import { useEffect, useRef, useState } from "react";
import { getAssets, getAnalytics, getPrices } from "../api/client";
import useScrollStore from "../store/useScrollStore";
import useReveal from "../hooks/useReveal";
import StatTile from "../components/StatTile";

const INDICES = ["^GSPC", "^IXIC", "^NSEI", "^BSESN"];
const INDEX_LABELS = { "^GSPC": "S&P 500", "^IXIC": "Nasdaq", "^NSEI": "Nifty 50", "^BSESN": "Sensex" };

export default function HeroSection() {
  const ref = useRef();
  useReveal(ref);
  const setSceneData = useScrollStore((s) => s.setSceneData);

  const [indices, setIndices] = useState([]);
  const [movers, setMovers] = useState({ gainers: [], losers: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const assets = await getAssets();
      const indexResults = await Promise.all(
        INDICES.map((t) => getAnalytics(t, t, 365).catch(() => null))
      );
      const allResults = await Promise.all(
        assets.map((a) => getAnalytics(a.ticker, "^GSPC", 90).catch(() => null))
      );
      if (cancelled) return;

      setIndices(indexResults.filter(Boolean));

      const valid = allResults.filter(Boolean).sort((a, b) => b.cumulative_return - a.cumulative_return);
      setMovers({ gainers: valid.slice(0, 3), losers: valid.slice(-3).reverse() });

      const heroPrices = await getPrices("^GSPC", 60).catch(() => []);
      setSceneData("hero", { prices: heroPrices });
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [setSceneData]);

  return (
    <section id="hero" className="section hero-wrap">
      <div className="section-inner interactive" ref={ref}>
        <div className="section-label">FinSight · Market Overview</div>
        <h1 className="section-title">
          Financial Market Intelligence<br />& Portfolio Analytics
        </h1>
        <p className="section-sub">
          A live, data-driven view of stocks, ETFs, crypto, and market indices —
          scroll to explore trend analysis, portfolio risk, optimization, sentiment,
          and forecasting, all computed from real historical market data.
          Educational analytics only, not financial advice.
        </p>

        {loading ? (
          <p className="muted loading-dots">Loading live market data</p>
        ) : (
          <>
            <div className="grid-4">
              {indices.map((idx) => (
                <StatTile
                  key={idx.ticker}
                  label={INDEX_LABELS[idx.ticker]}
                  value={`${(idx.cumulative_return * 100).toFixed(1)}%`}
                  delta={`1Y · Sharpe ${idx.sharpe_ratio.toFixed(2)}`}
                  deltaDirection={idx.cumulative_return >= 0 ? "up" : "down"}
                />
              ))}
            </div>

            <div className="grid-2">
              <div className="glass-panel panel">
                <strong>Top gainers (90d)</strong>
                <div style={{ marginTop: 10 }}>
                  {movers.gainers.map((g) => (
                    <div key={g.ticker} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
                      <span>{g.ticker}</span>
                      <span className="up tabular">+{(g.cumulative_return * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-panel panel">
                <strong>Top losers (90d)</strong>
                <div style={{ marginTop: 10 }}>
                  {movers.losers.map((g) => (
                    <div key={g.ticker} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
                      <span>{g.ticker}</span>
                      <span className="down tabular">{(g.cumulative_return * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
