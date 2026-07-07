const LINKS = [
  ["hero", "Overview"],
  ["stock", "Stocks"],
  ["portfolio", "Portfolio"],
  ["optimization", "Optimize"],
  ["risk", "Risk"],
  ["sector", "Sectors"],
  ["sentiment", "Sentiment"],
  ["forecasting", "Forecast"],
  ["reports", "Reports"],
];

export default function Navbar() {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="navbar">
      <div className="brand">
        Fin<span>Sight</span>
      </div>
      <div className="nav-links">
        {LINKS.map(([id, label]) => (
          <a key={id} onClick={() => scrollTo(id)}>{label}</a>
        ))}
      </div>
    </div>
  );
}
