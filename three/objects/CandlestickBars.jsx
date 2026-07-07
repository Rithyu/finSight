import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

// Real OHLC bars for the hero section: one box per trading day.
export default function CandlestickBars({ prices = [] }) {
  const group = useRef();
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.05;
  });

  const bars = useMemo(() => {
    const recent = prices.slice(-40);
    if (recent.length === 0) return [];
    const closes = recent.map((p) => p.close);
    const maxClose = Math.max(...closes);
    const minClose = Math.min(...closes);
    const range = Math.max(maxClose - minClose, 1e-6);

    return recent.map((p, i) => {
      const up = p.close >= p.open;
      const height = Math.max(0.15, (Math.abs(p.close - p.open) / range) * 4);
      const baseY = ((Math.min(p.open, p.close) - minClose) / range) * 4;
      return {
        x: (i - recent.length / 2) * 0.35,
        y: baseY + height / 2,
        height,
        color: up ? "#0ca30c" : "#d03b3b",
      };
    });
  }, [prices]);

  return (
    <group ref={group} position={[0, -2, 0]}>
      {bars.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0]}>
          <boxGeometry args={[0.22, Math.max(b.height, 0.05), 0.22]} />
          <meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={0.3} />
        </mesh>
      ))}
    </group>
  );
}
