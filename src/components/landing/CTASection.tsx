"use client";
import Link from "next/link";
import { motion } from "motion/react";

export function CTASection() {
  return (
    <section className="relative py-40 px-6 bg-[#030712] overflow-hidden">
      {/* Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(76,126,255,0.08) 0%, rgba(81,45,168,0.05) 50%, transparent 80%)",
        }}
      />

      {/* Animated rings */}
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2 rounded-full border border-blue-500/10"
          style={{ width: i * 300, height: i * 300, marginLeft: -(i * 150), marginTop: -(i * 150) }}
          animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.1, 0.3] }}
          transition={{ duration: 4, delay: i * 0.8, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-blue-400/60 text-xs font-mono uppercase tracking-[0.4em] mb-6">
            Ready to Expand?
          </p>

          <h2
            className="text-5xl md:text-8xl font-black uppercase mb-6 tracking-tight"
            style={{
              background: "linear-gradient(135deg, #ffffff 0%, #9ac5ff 50%, #4c7eff 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Your Domain
            <br />
            Awaits
          </h2>

          <p className="text-white/40 text-lg mb-12 max-w-md mx-auto">
            No downloads. No app store. Just open your browser,
            strike a pose, and enter another dimension.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/experience">
              <motion.button
                whileHover={{
                  scale: 1.06,
                  boxShadow: "0 0 60px rgba(76,126,255,0.5), 0 0 120px rgba(76,126,255,0.2)",
                }}
                whileTap={{ scale: 0.97 }}
                className="relative px-10 py-5 rounded-2xl font-black text-white uppercase tracking-wider text-base overflow-hidden group"
                style={{
                  background: "linear-gradient(135deg, #4c7eff, #152d73, #512da8)",
                  border: "1px solid rgba(76,126,255,0.4)",
                }}
              >
                <span className="relative z-10 flex items-center gap-3">
                  <span className="text-2xl">⬡</span>
                  Begin Domain Expansion
                </span>
                <motion.div
                  className="absolute inset-0 bg-white/10"
                  initial={{ x: "-100%", skewX: "-20deg" }}
                  whileHover={{ x: "200%" }}
                  transition={{ duration: 0.5 }}
                />
              </motion.button>
            </Link>
          </div>

          {/* Tech badges */}
          <div className="flex flex-wrap justify-center gap-3 mt-12 opacity-40">
            {["MediaPipe", "Three.js", "WebGL", "React", "No Upload Required"].map((tech) => (
              <span
                key={tech}
                className="text-xs font-mono text-white border border-white/10 rounded-full px-3 py-1"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
