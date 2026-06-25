"use client";
import { useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useDomainStore } from "@/store/domainStore";
import { DOMAINS } from "@/types";
import { useAudio } from "@/hooks/useAudio";
import { useScreenshot } from "@/hooks/useScreenshot";
import type { DomainId } from "@/types";

export function UIOverlay() {
  const activeDomain = useDomainStore((s) => s.activeDomain);
  const fps = useDomainStore((s) => s.fps);
  const cameraStatus = useDomainStore((s) => s.cameraStatus);
  const gestureState = useDomainStore((s) => s.gestureState);
  const isMuted = useDomainStore((s) => s.isMuted);
  const setActiveDomain = useDomainStore((s) => s.setActiveDomain);

  const { toggleMute } = useAudio();
  const { capture } = useScreenshot();

  const activeDomainConfig = DOMAINS.find((d) => d.id === activeDomain);

  const handleKeyDomain = useCallback(
    (id: DomainId | null) => {
      setActiveDomain(id);
    },
    [setActiveDomain]
  );

  // VisionOS Spatial UI style base classes
  const glassPanelClass = "bg-white/[0.05] backdrop-blur-[40px] saturate-180 border border-white/[0.1] shadow-[0_8px_32px_rgba(0,0,0,0.1)] rounded-[24px] px-4 py-2.5 transition-all duration-300";

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 20 }}>
      {/* Top HUD */}
      <div className="absolute top-6 left-6 right-6 flex items-start justify-between pointer-events-none">
        {/* Left — Status */}
        <div className="flex flex-col gap-3">
          <div className={`flex items-center gap-3 ${glassPanelClass}`}>
            <div
              className={`w-2 h-2 rounded-full ${
                cameraStatus === "active"
                  ? "bg-[#4ade80] shadow-[0_0_10px_#4ade80] animate-pulse"
                  : cameraStatus === "error"
                  ? "bg-[#f87171] shadow-[0_0_10px_#f87171]"
                  : "bg-[#fbbf24] shadow-[0_0_10px_#fbbf24]"
              }`}
            />
            <span className="text-white/80 text-xs font-mono uppercase tracking-[0.1em]">
              {cameraStatus === "active" ? "CAM LIVE" : cameraStatus === "requesting" ? "REQUESTING" : cameraStatus === "error" ? "CAM ERROR" : "IDLE"}
            </span>
          </div>

          <div className={`flex items-center gap-3 ${glassPanelClass}`}>
            <span className="text-white/50 text-xs font-mono tracking-[0.05em]">FPS</span>
            <span
              className={`text-xs font-mono font-bold tracking-[0.05em] ${
                fps >= 50 ? "text-[#4ade80]" : fps >= 30 ? "text-[#fbbf24]" : "text-[#f87171]"
              }`}
              style={{ textShadow: fps >= 50 ? "0 0 10px rgba(74, 222, 128, 0.5)" : "none" }}
            >
              {fps}
            </span>
          </div>

          <AnimatePresence>
            {gestureState.detected && (
              <motion.div
                initial={{ opacity: 0, x: -20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -10, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className={`flex items-center gap-3 ${glassPanelClass}`}
                style={{ borderColor: "rgba(96, 165, 250, 0.3)", background: "rgba(96, 165, 250, 0.05)" }}
              >
                <div className="w-2 h-2 rounded-full bg-[#60a5fa] shadow-[0_0_15px_#60a5fa] animate-pulse" />
                <span className="text-[#60a5fa] text-xs font-mono uppercase tracking-[0.15em] drop-shadow-[0_0_8px_rgba(96,165,250,0.8)]">
                  GESTURE DETECTED
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right — Controls */}
        <div className="flex flex-col items-end gap-3 pointer-events-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleMute}
              className={`${glassPanelClass} hover:bg-white/[0.1] hover:scale-105 active:scale-95 text-white/80 hover:text-white cursor-pointer px-3`}
              aria-label="Toggle Mute"
            >
              {isMuted ? "🔇" : "🔊"}
            </button>
            <button
              onClick={capture}
              className={`${glassPanelClass} hover:bg-white/[0.1] hover:scale-105 active:scale-95 text-white/80 hover:text-white cursor-pointer text-xs font-mono uppercase tracking-[0.1em]`}
            >
              📸 Capture
            </button>
          </div>
          
          <AnimatePresence>
            {activeDomain && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => handleKeyDomain(null)}
                className="bg-black/60 backdrop-blur-[40px] border border-[#ef4444]/40 shadow-[0_8px_32px_rgba(239,68,68,0.15)] rounded-[24px] px-5 py-2.5 text-[#ef4444] hover:text-[#fca5a5] hover:bg-[#ef4444]/10 hover:border-[#ef4444]/60 transition-all text-xs font-mono uppercase tracking-[0.15em] cursor-pointer"
              >
                Exit Domain
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Domain Title Overlay (OLED optimized + Spatial depth) */}
      <AnimatePresence>
        {activeDomain && activeDomainConfig && (
          <motion.div
            key={activeDomain}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98, filter: "blur(10px)" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} // easeOutExpo
            className="absolute bottom-[15%] left-0 right-0 flex flex-col items-center"
          >
            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.2em" }}
              animate={{ opacity: 0.8, letterSpacing: "0.6em" }}
              transition={{ duration: 1.2, delay: 0.3 }}
              className="text-xs font-mono uppercase mb-3 drop-shadow-[0_0_12px_currentColor]"
              style={{ color: activeDomainConfig.colors.accent }}
            >
              DOMAIN EXPANSION
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, filter: "blur(8px)", y: 10 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-5xl md:text-7xl font-black uppercase tracking-[0.15em] text-transparent bg-clip-text text-center px-4"
              style={{
                backgroundImage: `linear-gradient(to bottom, #ffffff, ${activeDomainConfig.colors.primary})`,
                filter: `drop-shadow(0 0 40px ${activeDomainConfig.colors.primary}80) drop-shadow(0 0 80px ${activeDomainConfig.colors.accent}40)`,
              }}
            >
              {activeDomainConfig.name}
            </motion.h2>
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "100px" }}
              transition={{ duration: 1, delay: 0.8, ease: "easeInOut" }}
              className="h-[1px] mt-6 mb-4"
              style={{
                background: `linear-gradient(90deg, transparent, ${activeDomainConfig.colors.accent}, transparent)`
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard shortcuts hint (VisionOS spatial pill style) */}
      <AnimatePresence>
        {!activeDomain && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-8 left-0 right-0 flex justify-center pointer-events-none"
          >
            <div className="flex gap-1.5 p-1.5 bg-white/[0.03] backdrop-blur-[40px] saturate-200 border border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.2)] rounded-full">
              {DOMAINS.map((d, i) => (
                <button
                  key={d.id}
                  onClick={() => handleKeyDomain(d.id)}
                  className="pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-full hover:bg-white/[0.08] transition-all duration-300 group cursor-pointer"
                >
                  <span
                    className="flex items-center justify-center w-5 h-5 text-[10px] font-bold font-mono rounded-full border bg-[#121212] transition-colors group-hover:bg-white/[0.1]"
                    style={{ color: d.colors.accent, borderColor: `${d.colors.accent}40`, boxShadow: `0 0 10px ${d.colors.accent}20` }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-white/50 text-[10px] font-mono uppercase tracking-[0.1em] group-hover:text-white/90 transition-colors">
                    {d.name.split(" ")[0]}
                  </span>
                </button>
              ))}
              <div className="w-[1px] bg-white/10 my-2 mx-1" />
              <div className="flex items-center px-4">
                <span className="text-white/30 text-[10px] font-mono tracking-[0.1em] uppercase">or use gesture</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinematic OLED deep black vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.8) 100%)",
          mixBlendMode: "multiply"
        }}
      />
    </div>
  );
}
