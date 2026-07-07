import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

const LABEL_COLOR = { positive: "#0ca30c", negative: "#d03b3b", neutral: "#898781" };

// Real article-level sentiment: one drifting particle per headline, colored by label.
export default function SentimentParticles({ articles = [] }) {
  const group = useRef();
  const seeds = useMemo(
    () => articles.map(() => ({
      radius: 1.5 + Math.random() * 3,
      angle: Math.random() * Math.PI * 2,
      yOff: (Math.random() - 0.5) * 3,
      speed: 0.1 + Math.random() * 0.2,
    })),
    [articles]
  );

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.children.forEach((mesh, i) => {
      const s = seeds[i];
      if (!s) return;
      s.angle += delta * s.speed;
      mesh.position.set(Math.cos(s.angle) * s.radius, s.yOff, Math.sin(s.angle) * s.radius);
    });
  });

  return (
    <group ref={group}>
      {articles.map((a, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshStandardMaterial
            color={LABEL_COLOR[a.sentiment_label] || "#898781"}
            emissive={LABEL_COLOR[a.sentiment_label] || "#898781"}
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}
