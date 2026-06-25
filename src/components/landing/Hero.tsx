"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { ParticleBackground } from "./ParticleBackground";

export function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#030712]">
      {/* Animated background */}
      <ParticleBackground />

      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 60%, rgba(76,126,255,0.08) 0%, transparent 70%)",
          zIndex: 1,
        }}
      />

      {/* Top gradient */}
      <div
        className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: "linear-gradient(to bottom, rgba(3,7,18,0.8), transparent)",
          zIndex: 1,
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-5xl mx-auto">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8 inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 backdrop-blur-sm"
        >
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          <span className="text-white/60 text-xs font-mono uppercase tracking-widest">
            Real-time Browser AR
          </span>
        </motion.div>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-6xl md:text-8xl lg:text-9xl font-black uppercase tracking-tight leading-none mb-6"
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #9ac5ff 40%, #4c7eff 70%, #512da8 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Unleash Your
          <br />
          <span style={{ letterSpacing: "-0.02em" }}>Domain</span>
          <br />
          Expansion
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-white/50 text-lg md:text-xl font-light mb-12 max-w-md leading-relaxed"
        >
          Perform a gesture.
          <br />
          Enter another world.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link href="/experience">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(76,126,255,0.4)" }}
              whileTap={{ scale: 0.97 }}
              className="relative px-8 py-4 rounded-xl font-bold text-white uppercase tracking-wider text-sm overflow-hidden group"
              style={{
                background: "linear-gradient(135deg, #4c7eff, #152d73)",
                border: "1px solid rgba(76,126,255,0.5)",
              }}
            >
              <span className="relative z-10">⬡ Start Experience</span>
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          </Link>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              document.getElementById("domains")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-8 py-4 rounded-xl font-bold text-white/70 uppercase tracking-wider text-sm border border-white/15 hover:border-white/30 hover:text-white transition-all backdrop-blur-sm"
          >
            View Domains
          </motion.button>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-12 left-0 right-0 flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="flex flex-col items-center gap-2 text-white/20"
          >
            <span className="text-xs font-mono tracking-widest uppercase">Scroll</span>
            <svg width="16" height="24" viewBox="0 0 16 24" fill="none">
              <rect x="6" y="1" width="4" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 14 L8 22 M5 19 L8 22 L11 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
