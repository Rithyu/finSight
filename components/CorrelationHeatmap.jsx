// Diverging blue (negative) <-> gray (0) <-> red (positive... here: high correlation)
// scale for a correlation matrix. Values are always shown as direct labels.
function cellColor(v) {
  const abs = Math.min(Math.abs(v), 1);
  if (v >= 0) {
    // 0 -> gray, 1 -> red
    const r = Math.round(240 + (208 - 240) * abs);
    const g = Math.round(239 + (59 - 239) * abs);
    const b = Math.round(236 + (59 - 236) * abs);
    return `rgb(${r},${g},${b})`;
  }
  const r = Math.round(240 + (42 - 240) * abs);
  const g = Math.round(239 + (120 - 239) * abs);
  const b = Math.round(236 + (214 - 236) * abs);
  return `rgb(${r},${g},${b})`;
}

import { Fragment } from "react";

export default function CorrelationHeatmap({ tickers, matrix }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `80px repeat(${tickers.length}, 64px)`,
          gap: 2,
          minWidth: 80 + tickers.length * 66,
        }}
      >
        <div />
        {tickers.map((t) => (
          <div key={t} style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "center", padding: 4 }}>{t}</div>
        ))}
        {tickers.map((rowT) => (
          <Fragment key={rowT}>
            <div style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center" }}>{rowT}</div>
            {tickers.map((colT) => {
              const v = matrix[rowT]?.[colT] ?? 0;
              return (
                <div
                  key={`${rowT}-${colT}`}
                  title={`${rowT} vs ${colT}: ${v.toFixed(2)}`}
                  style={{
                    background: cellColor(v),
                    color: "#0b0b0b",
                    fontSize: 11,
                    fontWeight: 600,
                    borderRadius: 4,
                    height: 36,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {v.toFixed(2)}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
