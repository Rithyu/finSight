import { useRef } from "react";
import Scene3D from "./three/Scene";
import Navbar from "./components/Navbar";
import useGlobalScroll from "./hooks/useGlobalScroll";

import HeroSection from "./sections/HeroSection";
import StockAnalysisSection from "./sections/StockAnalysisSection";
import PortfolioSection from "./sections/PortfolioSection";
import OptimizationSection from "./sections/OptimizationSection";
import RiskSection from "./sections/RiskSection";
import SectorSection from "./sections/SectorSection";
import SentimentSection from "./sections/SentimentSection";
import ForecastingSection from "./sections/ForecastingSection";
import ReportSection from "./sections/ReportSection";

export default function App() {
  const containerRef = useRef();
  useGlobalScroll(containerRef);

  return (
    <div ref={containerRef}>
      <div className="canvas-fixed">
        <Scene3D />
      </div>
      <Navbar />
      <div className="scroll-content">
        <HeroSection />
        <StockAnalysisSection />
        <PortfolioSection />
        <OptimizationSection />
        <RiskSection />
        <SectorSection />
        <SentimentSection />
        <ForecastingSection />
        <ReportSection />
      </div>
    </div>
  );
}
