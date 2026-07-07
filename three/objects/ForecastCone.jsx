import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";

// Real history as a solid line, real forecast + confidence band widening forward.
export default function ForecastCone({ history = [], forecast = [] }) {
  const group = useRef();
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.03;
  });

  const { historyLine, forecastLine, upperLine, lowerLine } = useMemo(() => {
    if (history.length === 0) return { historyLine: [], forecastLine: [], upperLine: [], lowerLine: [] };
    const allPrices = [...history.map((h) => h.price), ...forecast.map((f) => f.predicted_price)];
    const min = Math.min(...allPrices);
    const max = Math.max(...allPrices);
    const range = Math.max(max - min, 1e-6);
    const totalLen = history.length + forecast.length;
    const scaleX = 14 / totalLen;

    const hist = history.map((h, i) => [i * scaleX - 7, ((h.price - min) / range) * 4, 0]);
    const offset = history.length;
    const fc = forecast.map((f, i) => [(offset + i) * scaleX - 7, ((f.predicted_price - min) / range) * 4, 0]);
    const upper = forecast.map((f, i) => [(offset + i) * scaleX - 7, ((f.confidence_upper - min) / range) * 4, 0]);
    const lower = forecast.map((f, i) => [(offset + i) * scaleX - 7, ((f.confidence_lower - min) / range) * 4, 0]);

    return { historyLine: hist, forecastLine: fc, upperLine: upper, lowerLine: lower };
  }, [history, forecast]);

  return (
    <group ref={group} position={[0, -2, 0]}>
      {historyLine.length > 1 && <Line points={historyLine} color="#3987e5" lineWidth={2} />}
      {forecastLine.length > 1 && <Line points={forecastLine} color="#c98500" lineWidth={2} dashed dashSize={0.15} gapSize={0.08} />}
      {upperLine.length > 1 && <Line points={upperLine} color="#898781" lineWidth={1} transparent opacity={0.5} />}
      {lowerLine.length > 1 && <Line points={lowerLine} color="#898781" lineWidth={1} transparent opacity={0.5} />}
    </group>
  );
}
