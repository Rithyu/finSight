import { useRef, useState } from "react";
import { getReportSummary } from "../api/client";
import useReveal from "../hooks/useReveal";
import StatTile from "../components/StatTile";

const HOLDINGS = [
  { ticker: "AAPL", weight: 0.25 }, { ticker: "MSFT", weight: 0.25 },
  { ticker: "NVDA", weight: 0.2 }, { ticker: "TSLA", weight: 0.15 },
  { ticker: "BTC-USD", weight: 0.15 },
];

function downloadReport(report) {
  const lines = [
    `FinSight Automated Report — generated ${report.generated_date}`,
    "",
    "Key Insights:",
    ...report.insights.map((line) => `- ${line}`),
    "",
    `Portfolio return: ${(report.portfolio.portfolio_return * 100).toFixed(2)}%`,
    `Portfolio volatility: ${(report.portfolio.portfolio_volatility * 100).toFixed(2)}%`,
    `Sharpe ratio: ${report.portfolio.sharpe_ratio.toFixed(2)}`,
    `Max drawdown: ${(report.portfolio.max_drawdown * 100).toFixed(2)}%`,
    "",
    report.disclaimer,
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `finsight-report-${report.generated_date}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportSection() {
  const ref = useRef();
  useReveal(ref);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    const data = await getReportSummary(HOLDINGS, "^GSPC", 365);
    setReport(data);
    setLoading(false);
  };

  return (
    <section id="reports" className="section">
      <div className="section-inner interactive" ref={ref}>
        <div className="section-label">Feature · Automated Report</div>
        <h2 className="section-title">Generate an insights report on demand</h2>
        <p className="section-sub">
          Aggregates portfolio performance, risk, and concentration into a plain-language
          summary — computed live from the same analytics engine as every section above.
        </p>

        <div>
          <button className="btn" onClick={generate} disabled={loading}>
            {loading ? "Generating..." : "Generate report"}
          </button>
          {report && (
            <button className="btn secondary-btn" style={{ marginLeft: 10 }} onClick={() => downloadReport(report)}>
              Download .txt
            </button>
          )}
        </div>

        {report && (
          <>
            <div className="grid-4">
              <StatTile label="Portfolio return" value={`${(report.portfolio.portfolio_return * 100).toFixed(1)}%`} />
              <StatTile label="Volatility" value={`${(report.portfolio.portfolio_volatility * 100).toFixed(1)}%`} />
              <StatTile label="Sharpe ratio" value={report.portfolio.sharpe_ratio.toFixed(2)} />
              <StatTile label="Max drawdown" value={`${(report.portfolio.max_drawdown * 100).toFixed(1)}%`} />
            </div>

            <div className="glass-panel panel">
              <strong>Key observations</strong>
              <ul style={{ marginTop: 10, lineHeight: 1.7 }}>
                {report.insights.map((line, i) => <li key={i}>{line}</li>)}
              </ul>
              <p className="disclaimer">{report.disclaimer}</p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
