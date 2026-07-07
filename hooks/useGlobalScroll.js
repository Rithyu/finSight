import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import useScrollStore from "../store/useScrollStore";

gsap.registerPlugin(ScrollTrigger);

/** Drives the shared scroll-progress store (0-1 over the whole document),
 * which the 3D camera and scene reads to move through the story. */
export default function useGlobalScroll(containerRef) {
  const setProgress = useScrollStore((s) => s.setProgress);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.5,
      onUpdate: (self) => setProgress(self.progress),
    });

    return () => trigger.kill();
  }, [containerRef, setProgress]);
}
