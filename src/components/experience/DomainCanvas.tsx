"use client";
import { Suspense, lazy } from "react";
import { Canvas } from "@react-three/fiber";
import { useDomainStore } from "@/store/domainStore";
import { motion, AnimatePresence } from "motion/react";

const InfiniteVoid = lazy(() => import("@/domains/InfiniteVoid"));
const MalevolentShrine = lazy(() => import("@/domains/MalevolentShrine"));
const UnlimitedBladeWorks = lazy(() => import("@/domains/UnlimitedBladeWorks"));
const ShadowGarden = lazy(() => import("@/domains/ShadowGarden"));

function DomainScene() {
  const activeDomain = useDomainStore((s) => s.activeDomain);

  return (
    <AnimatePresence mode="wait">
      {activeDomain === "infinite_void" && (
        <Suspense fallback={null}>
          <InfiniteVoid />
        </Suspense>
      )}
      {activeDomain === "malevolent_shrine" && (
        <Suspense fallback={null}>
          <MalevolentShrine />
        </Suspense>
      )}
      {activeDomain === "unlimited_blade_works" && (
        <Suspense fallback={null}>
          <UnlimitedBladeWorks />
        </Suspense>
      )}
      {activeDomain === "shadow_garden" && (
        <Suspense fallback={null}>
          <ShadowGarden />
        </Suspense>
      )}
    </AnimatePresence>
  );
}

export function DomainCanvas() {
  const activeDomain = useDomainStore((s) => s.activeDomain);

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 10 }}
    >
      <AnimatePresence>
        {activeDomain && (
          <motion.div
            key={activeDomain}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <Canvas
              camera={{ position: [0, 0, 8], fov: 75, near: 0.1, far: 1000 }}
              gl={{
                alpha: true,
                antialias: true,
                powerPreference: "high-performance",
                preserveDrawingBuffer: true,
              }}
              style={{ background: "transparent" }}
              dpr={[1, 1.5]}
            >
              <DomainScene />
            </Canvas>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
