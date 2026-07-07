import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

/** Scales a group in/out smoothly when `show` toggles, instead of hard mount/unmount pop. */
export default function FadeGroup({ show, children, ...props }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = show ? 1 : 0.0001;
    const s = ref.current.scale.x + (target - ref.current.scale.x) * Math.min(1, delta * 4);
    ref.current.scale.set(s, s, s);
  });
  return (
    <group ref={ref} scale={0.0001} {...props}>
      {children}
    </group>
  );
}
