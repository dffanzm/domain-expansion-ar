"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DomainCanvas } from "./DomainCanvas";
import { UIOverlay } from "./UIOverlay";
import { usePose } from "@/hooks/usePose";
import { useDomainStore } from "@/store/domainStore";

type InitState = "connecting" | "ready" | "error";

const LOADING_MESSAGES: Record<InitState, string> = {
  connecting: "Connecting to Python Server...",
  ready: "Ready!",
  error: "Connection failed",
};

export function DomainController() {
  // Initialize WebSocket connection to Python backend
  usePose({ videoRef: { current: null }, enabled: true });

  const [initState, setInitState] = useState<InitState>("connecting");
  const serverImage = useDomainStore((s) => s.serverImage);

  // Transition to ready once we receive the first frame
  useEffect(() => {
    if (serverImage && initState === "connecting") {
      setInitState("ready");
    }
  }, [serverImage, initState]);

  // Keyboard shortcuts (1-4) for domain selection
  useEffect(() => {
    const domainIds = [
      "infinite_void",
      "malevolent_shrine",
      "unlimited_blade_works",
      "shadow_garden",
    ] as const;

    const handler = (e: KeyboardEvent) => {
      const idx = parseInt(e.key) - 1;
      if (idx >= 0 && idx < 4) {
        useDomainStore.getState().setActiveDomain(domainIds[idx]);
      }
      if (e.key === "Escape" || e.key === "0") {
        useDomainStore.getState().setActiveDomain(null);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const loadingPercent = initState === "connecting" ? 50 : 100;

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* Camera Layer (from Python Server) */}
      {serverImage ? (
        <img
          src={serverImage}
          alt="Server Feed"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-[#0a0f1e]" />
      )}

      {/* Three.js domain canvas (AR layer) */}
      <DomainCanvas />

      {/* UI HUD (top layer) */}
      <UIOverlay />

      {/* Loading Screen */}
      <AnimatePresence>
        {initState !== "ready" && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center"
            style={{ background: "linear-gradient(135deg, #030712 0%, #0a0f1e 100%)" }}
          >
            <div className="flex flex-col items-center gap-8 max-w-sm w-full px-8">
              {/* Spinning logo */}
              <div className="relative w-20 h-20">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border border-blue-500/30"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-2 rounded-full border border-purple-500/20"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl">⬡</span>
                </div>
              </div>

              {/* Title */}
              <div className="text-center">
                <h1 className="text-white text-xl font-black tracking-widest uppercase">
                  Domain Expansion AR
                </h1>
                <motion.p
                  key={initState}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 0.6, y: 0 }}
                  className="text-white/60 text-xs font-mono mt-2 tracking-wider"
                >
                  {LOADING_MESSAGES[initState]}
                </motion.p>
              </div>

              {/* Progress bar */}
              <div className="w-full">
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: "linear-gradient(to right, #4c7eff, #512da8)",
                    }}
                    animate={{ width: `${loadingPercent}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                </div>
                <p className="text-white/20 text-[10px] font-mono mt-2 text-center">
                  {loadingPercent}%
                </p>
              </div>

              {/* Steps */}
              <div className="flex flex-col gap-2 w-full">
                {[
                  { key: "connecting", label: "Connecting to Python", done: initState === "ready" },
                ].map((step) => (
                  <div key={step.key} className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] transition-all duration-500 ${
                      step.done
                        ? "border-green-400 bg-green-400/20 text-green-400"
                        : "border-white/20 text-white/20"
                    }`}>
                      {step.done ? "✓" : "○"}
                    </div>
                    <span className={`text-xs font-mono transition-colors duration-500 ${
                      step.done ? "text-white/60" : "text-white/20"
                    }`}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
