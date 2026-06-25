"use client";
import { motion } from "motion/react";

const STEPS = [
  {
    number: "01",
    icon: "📷",
    title: "Allow Camera Access",
    description: "Grant webcam permission when prompted. Your video stays entirely in your browser — nothing is uploaded or stored.",
    color: "#4c7eff",
  },
  {
    number: "02",
    icon: "🧍",
    title: "Stand in View",
    description: "Position yourself so your full upper body is visible in the camera frame. Good lighting helps tracking accuracy.",
    color: "#7c3aed",
  },
  {
    number: "03",
    icon: "✋",
    title: "Perform a Gesture",
    description: "Strike one of the four domain gestures. The AI detects your pose and hands in real-time at 60 FPS.",
    color: "#512da8",
  },
  {
    number: "04",
    icon: "🌌",
    title: "Enter Your Domain",
    description: "Watch as your reality transforms. A cinematic 3D world expands around you in augmented reality.",
    color: "#b388ff",
  },
];

export function HowItWorks() {
  return (
    <section className="relative py-32 px-6 bg-[#030712] overflow-hidden">
      {/* Background line decoration */}
      <div className="absolute left-1/2 top-32 bottom-32 w-px bg-gradient-to-b from-transparent via-white/5 to-transparent pointer-events-none hidden lg:block" />

      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <p className="text-purple-400/60 text-xs font-mono uppercase tracking-[0.3em] mb-4">
            How It Works
          </p>
          <h2 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight">
            Four Steps to
            <br />
            Another World
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {STEPS.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="relative flex flex-col items-center text-center"
            >
              {/* Connector line */}
              {index < STEPS.length - 1 && (
                <div
                  className="hidden lg:block absolute top-10 left-[calc(50%+40px)] right-0 h-px"
                  style={{
                    background: `linear-gradient(to right, ${step.color}40, transparent)`,
                    zIndex: 0,
                  }}
                />
              )}

              {/* Step circle */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="relative w-20 h-20 rounded-2xl flex items-center justify-center text-3xl mb-6 z-10"
                style={{
                  background: `linear-gradient(135deg, ${step.color}20, ${step.color}05)`,
                  border: `1px solid ${step.color}30`,
                  boxShadow: `0 0 30px ${step.color}15`,
                }}
              >
                {step.icon}
                <div
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono"
                  style={{ background: step.color, color: "#000" }}
                >
                  {step.number.slice(1)}
                </div>
              </motion.div>

              <h3 className="text-white font-bold text-lg mb-3">{step.title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
