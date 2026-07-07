export default function StatTile({ label, value, delta, deltaDirection }) {
  return (
    <div className="glass-panel stat-tile">
      <div className="label">{label}</div>
      <div className="value tabular">{value}</div>
      {delta != null && (
        <div className={`delta tabular ${deltaDirection === "up" ? "up" : deltaDirection === "down" ? "down" : ""}`}>
          {delta}
        </div>
      )}
    </div>
  );
}
