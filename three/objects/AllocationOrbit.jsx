import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

const COLORS = ["#3987e5", "#199e70", "#c98500", "#9085e9", "#e66767", "#d95926"];

// Real portfolio weights: one orbiting sphere per holding, sized by weight.
export default function AllocationOrbit({ weights = {} }) {
  const group = useRef();
  const entries = useMemo(() => Object.entries(weights), [weights]);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.15;
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color="#ffffff" emissive="#3987e5" emissiveIntensity={0.4} />
      </mesh>
      {entries.map(([ticker, weight], i) => {
        const angle = (i / Math.max(entries.length, 1)) * Math.PI * 2;
        const radius = 3;
        const size = Math.max(0.15, weight * 1.6);
        return (
          <mesh key={ticker} position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}>
            <sphereGeometry args={[size, 24, 24]} />
            <meshStandardMaterial
              color={COLORS[i % COLORS.length]}
              emissive={COLORS[i % COLORS.length]}
              emissiveIntensity={0.25}
            />
          </mesh>
        );
      })}
    </group>
  );
}
