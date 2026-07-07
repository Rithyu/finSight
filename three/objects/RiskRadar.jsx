import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

const SCORE_COLOR = { Low: "#0ca30c", Medium: "#fab219", High: "#d03b3b" };

// A core sphere sized by volatility, with three spikes for VaR/CVaR/drawdown.
export default function RiskRadar({ profile }) {
  const group = useRef();
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.1;
  });

  const metrics = useMemo(() => {
    if (!profile) return [];
    return [
      { label: "VaR 95", value: profile.value_at_risk_95, color: "#3987e5" },
      { label: "CVaR 95", value: profile.conditional_var_95, color: "#d95926" },
      { label: "Max DD", value: Math.abs(profile.max_drawdown), color: "#d03b3b" },
    ];
  }, [profile]);

  const coreColor = profile ? SCORE_COLOR[profile.risk_score] || "#3987e5" : "#3987e5";
  const coreSize = profile ? 0.6 + Math.min(profile.annualized_volatility, 1) * 0.8 : 0.6;

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[coreSize, 1]} />
        <meshStandardMaterial color={coreColor} emissive={coreColor} emissiveIntensity={0.35} wireframe />
      </mesh>
      {metrics.map((m, i) => {
        const angle = (i / metrics.length) * Math.PI * 2;
        const length = 1.5 + Math.min(m.value, 1) * 4;
        const x = Math.cos(angle) * (coreSize + length / 2);
        const z = Math.sin(angle) * (coreSize + length / 2);
        return (
          <mesh
            key={m.label}
            position={[x, 0, z]}
            rotation={[0, -angle + Math.PI / 2, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.04, 0.04, length, 8]} />
            <meshStandardMaterial color={m.color} emissive={m.color} emissiveIntensity={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}
