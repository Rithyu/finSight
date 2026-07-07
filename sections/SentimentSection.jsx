import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell,
} from "recharts";
import { getAssets, getSentiment } from "../api/client";
import useScrollStore from "../store/useScrollStore";
import useReveal from "../hooks/useReveal";

const LABEL_COLOR = { positive: "var(--status-good)", negative: "var(--status-critical)", neutral: "var(--text-muted)" };

export default function SentimentSection() {
  const ref = useRef();
  useReveal(ref);
  const setSceneData = useScrollStore((s) => s.setSceneData);
  const [assets, setAssets] = useState([]);
  const [ticker, setTicker] = useState("AAPL");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getAssets().then(setAssets); }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      const result = await getSentiment(ticker, 20);
      if (cancelled) return;
      setData(result);
      setSceneData("sentiment", { articles: result.articles });
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [ticker, setSceneData]);

  const pieData = data
    ? [
        { name: "Positive", value: data.summary.positive, color: "var(--status-good)" },
        { name: "Negative", value: data.summary.negative, color: "var(--status-critical)" },
        { name: "Neutral", value: data.summary.neutral, color: "var(--text-muted)" },
      ]
    : [];

  return (
    <section id="sentiment" className="section">
      <div className="section-inner interactive" ref={ref}>
        <div className="section-label">Feature · News Sentiment Analysis</div>
        <h2 className="section-title">Is the price moving because of the news?</h2>

        <div>
          <select value={ticker} onChange={(e) => setTicker(e.target.value)}>
            {assets.map((a) => (
              <option key={a.ticker} value={a.ticker}>{a.ticker} — {a.asset_name}</option>
            ))}
          </select>
        </div>

        {loading || !data ? (
          <p className="muted loading-dots">Fetching live headlines</p>
        ) : (
          <div className="grid-2">
            <div className="glass-panel panel">
              <strong>Recent headlines</strong>
              <div style={{ marginTop: 10, maxHeight: 340, overflowY: "auto" }}>
                {data.articles.length === 0 && <p className="muted">No recent headlines found.</p>}
                {data.articles.map((a, i) => (
                  <div key={i} style={{ borderBottom: "1px solid var(--border)", padding: "8px 0" }}>
                    <div style={{ fontSize: 13 }}>{a.headline}</div>
                    <div style={{ fontSize: 11, marginTop: 4 }}>
                      <span style={{ color: LABEL_COLOR[a.sentiment_label] }}>● {a.sentiment_label}</span>
                      <span className="muted"> · {a.source || "Unknown"} · {a.published_date || "—"}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel panel">
              <strong>Sentiment mix ({data.articles.length} articles)</strong>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                    {pieData.map((p, i) => <Cell key={i} fill={p.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} />
                </PieChart>
              </ResponsiveContainer>

              <strong>Daily average sentiment</strong>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={data.daily_sentiment_trend}>
                  <CartesianGrid stroke="var(--gridline)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
                  <YAxis domain={[-1, 1]} tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
                  <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)" }} />
                  <Line type="monotone" dataKey="avg_sentiment" stroke="var(--series-1)" dot={{ r: 3 }} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
