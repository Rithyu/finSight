import { create } from "zustand";

export const SECTION_IDS = [
  "hero",
  "stock",
  "portfolio",
  "optimization",
  "risk",
  "sector",
  "sentiment",
  "forecasting",
  "reports",
];

const useScrollStore = create((set) => ({
  progress: 0, // 0-1 across the entire page, drives the 3D camera
  activeSection: "hero",
  setProgress: (progress) => set({ progress }),
  setActiveSection: (activeSection) => set({ activeSection }),

  // Condensed real data pushed by each DOM section once fetched, consumed
  // by the 3D scene so the visuals are driven by the same numbers on screen.
  sceneData: {
    hero: null,
    stock: null,
    portfolio: null,
    optimization: null,
    risk: null,
    sector: null,
    sentiment: null,
    forecasting: null,
  },
  setSceneData: (key, data) =>
    set((state) => ({ sceneData: { ...state.sceneData, [key]: data } })),
}));

export default useScrollStore;
