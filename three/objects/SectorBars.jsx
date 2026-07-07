import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

const COLORS = ["#3987e5", "#199e70", "#c98500", "#9085e9", "#e66767", "#d95926", "#d55181"];

// Real per-ticker annualized return, compared side by side as bars.
export default function SectorBars({ assets = [] }) {
  const group = useRef();
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.06;
  });

  const bars = useMemo(() => {
    if (assets.length === 0) return [];
    const returns = assets.map((a) => a.annualized_return);
    const maxAbs = Math.max(...returns.map((r) => Math.abs(r)), 0.01);
    return assets.map((a, i) => ({
      x: (i - assets.length / 2) * 1.1,
      height: (a.annualized_return / maxAbs) * 3,
      color: COLORS[i % COLORS.length],
      ticker: a.ticker,
    }));
  }, [assets]);

  return (
    <group ref={group} position={[0, 0, 0]}>
      {bars.map((b, i) => (
        <mesh key={i} position={[b.x, b.height / 2, 0]}>
          <boxGeometry args={[0.6, Math.max(Math.abs(b.height), 0.05), 0.6]} />
          <meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={0.3} />
        </mesh>
      ))}
    </group>
  );
}
