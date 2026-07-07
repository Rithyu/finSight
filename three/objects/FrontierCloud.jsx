import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

// Real Monte Carlo efficient-frontier points: volatility -> x, return -> y.
export default function FrontierCloud({ points = [], maxSharpe, minVol }) {
  const group = useRef();
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.03;
  });

  const { positions, bestPos, minVolPos } = useMemo(() => {
    if (points.length === 0) return { positions: [], bestPos: null, minVolPos: null };
    const vols = points.map((p) => p.volatility);
    const rets = points.map((p) => p.return);
    const vMin = Math.min(...vols), vMax = Math.max(...vols);
    const rMin = Math.min(...rets), rMax = Math.max(...rets);
    const vRange = Math.max(vMax - vMin, 1e-6);
    const rRange = Math.max(rMax - rMin, 1e-6);

    const project = (v, r) => [
      ((v - vMin) / vRange) * 8 - 4,
      ((r - rMin) / rRange) * 5 - 2.5,
      (r - v) * 2,
    ];

    return {
      positions: points.map((p) => project(p.volatility, p.return)),
      bestPos: maxSharpe ? project(maxSharpe.volatility, maxSharpe.expected_return) : null,
      minVolPos: minVol ? project(minVol.volatility, minVol.expected_return) : null,
    };
  }, [points, maxSharpe, minVol]);

  return (
    <group ref={group}>
      {positions.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.045, 6, 6]} />
          <meshBasicMaterial color="#3987e5" transparent opacity={0.55} />
        </mesh>
      ))}
      {bestPos && (
        <mesh position={bestPos}>
          <sphereGeometry args={[0.18, 20, 20]} />
          <meshStandardMaterial color="#0ca30c" emissive="#0ca30c" emissiveIntensity={0.6} />
        </mesh>
      )}
      {minVolPos && (
        <mesh position={minVolPos}>
          <sphereGeometry args={[0.18, 20, 20]} />
          <meshStandardMaterial color="#d95926" emissive="#d95926" emissiveIntensity={0.6} />
        </mesh>
      )}
    </group>
  );
}
