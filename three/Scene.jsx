import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";

import useScrollStore from "../store/useScrollStore";
import { cameraStateAt, lerpVec3 } from "./cameraPath";
import FadeGroup from "./FadeGroup";

import CandlestickBars from "./objects/CandlestickBars";
import PriceRibbon from "./objects/PriceRibbon";
import AllocationOrbit from "./objects/AllocationOrbit";
import FrontierCloud from "./objects/FrontierCloud";
import RiskRadar from "./objects/RiskRadar";
import SectorBars from "./objects/SectorBars";
import SentimentParticles from "./objects/SentimentParticles";
import ForecastCone from "./objects/ForecastCone";
import ReportGalaxy from "./objects/ReportGalaxy";

const SECTION_ORDER = [
  "hero", "stock", "portfolio", "optimization", "risk",
  "sector", "sentiment", "forecasting", "reports",
];

function CameraRig() {
  const progress = useScrollStore((s) => s.progress);
  const camPos = useRef([0, 1.5, 9]);
  const camLook = useRef([0, 0, 0]);

  useFrame(({ camera }) => {
    const target = cameraStateAt(progress);
    camPos.current = lerpVec3(camPos.current, target.pos, 0.06);
    camLook.current = lerpVec3(camLook.current, target.look, 0.06);
    camera.position.set(...camPos.current);
    camera.lookAt(new THREE.Vector3(...camLook.current));
  });
  return null;
}

function SceneContent() {
  const progress = useScrollStore((s) => s.progress);
  const sceneData = useScrollStore((s) => s.sceneData);
  const sectionIdx = Math.min(SECTION_ORDER.length - 1, Math.floor(progress * SECTION_ORDER.length));
  const active = SECTION_ORDER[sectionIdx];

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1.2} />
      <pointLight position={[-10, -5, -10]} intensity={0.4} color="#3987e5" />
      <Stars radius={60} depth={30} count={2000} factor={2.2} fade speed={0.5} />

      <FadeGroup show={active === "hero"}>
        <CandlestickBars prices={sceneData.hero?.prices || []} />
      </FadeGroup>

      <FadeGroup show={active === "stock"}>
        <PriceRibbon series={sceneData.stock?.series || []} />
      </FadeGroup>

      <FadeGroup show={active === "portfolio"}>
        <AllocationOrbit weights={sceneData.portfolio?.weights || {}} />
      </FadeGroup>

      <FadeGroup show={active === "optimization"}>
        <FrontierCloud
          points={sceneData.optimization?.efficient_frontier || []}
          maxSharpe={sceneData.optimization?.max_sharpe}
          minVol={sceneData.optimization?.min_volatility}
        />
      </FadeGroup>

      <FadeGroup show={active === "risk"}>
        <RiskRadar profile={sceneData.risk?.profile} />
      </FadeGroup>

      <FadeGroup show={active === "sector"}>
        <SectorBars assets={sceneData.sector?.assets || []} />
      </FadeGroup>

      <FadeGroup show={active === "sentiment"}>
        <SentimentParticles articles={sceneData.sentiment?.articles || []} />
      </FadeGroup>

      <FadeGroup show={active === "forecasting"}>
        <ForecastCone
          history={sceneData.forecasting?.history || []}
          forecast={sceneData.forecasting?.forecast || []}
        />
      </FadeGroup>

      <FadeGroup show={active === "reports"}>
        <ReportGalaxy />
      </FadeGroup>

      <CameraRig />
    </>
  );
}

export default function Scene3D() {
  return (
    <Canvas camera={{ position: [0, 1.5, 9], fov: 55 }} dpr={[1, 1.5]}>
      <color attach="background" args={["#0d0d0d"]} />
      <fog attach="fog" args={["#0d0d0d", 12, 30]} />
      <SceneContent />
    </Canvas>
  );
}
