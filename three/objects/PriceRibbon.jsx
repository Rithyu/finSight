import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";

// Real close-price + moving-average series traced as 3D ribbons for Stock Analysis.
export default function PriceRibbon({ series = [] }) {
  const group = useRef();
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.04;
  });

  const { closeLine, ma20Line, ma50Line } = useMemo(() => {
    const recent = series.slice(-180);
    if (recent.length === 0) return { closeLine: [], ma20Line: [], ma50Line: [] };
    const closes = recent.map((p) => p.close);
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    const range = Math.max(max - min, 1e-6);
    const scaleX = 12 / recent.length;

    const toLine = (key) =>
      recent
        .filter((p) => p[key] != null)
        .map((p, i) => [
          i * scaleX - 6,
          ((p[key] - min) / range) * 4,
          0,
        ]);

    return {
      closeLine: recent.map((p, i) => [i * scaleX - 6, ((p.close - min) / range) * 4, 0]),
      ma20Line: toLine("moving_average_20"),
      ma50Line: toLine("moving_average_50"),
    };
  }, [series]);

  return (
    <group ref={group} position={[0, -2, 0]}>
      {closeLine.length > 1 && <Line points={closeLine} color="#3987e5" lineWidth={2} />}
      {ma20Line.length > 1 && <Line points={ma20Line} color="#c98500" lineWidth={1.5} />}
      {ma50Line.length > 1 && <Line points={ma50Line} color="#9085e9" lineWidth={1.5} />}
    </group>
  );
}
