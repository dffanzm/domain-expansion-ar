"use client";
import { motion } from "motion/react";
import { DOMAINS } from "@/types";

const GESTURE_ICONS: Record<string, string> = {
  infinite_void: "🙌",
  malevolent_shrine: "👏",
  unlimited_blade_works: "🤜🤛",
  shadow_garden: "👇",
};

export function DomainCards() {
  return (
    <section id="domains" className="relative py-32 px-6 bg-[#030712]">
      {/* Section glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(81,45,168,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <p className="text-blue-400/60 text-xs font-mono uppercase tracking-[0.3em] mb-4">
            Available Domains
          </p>
          <h2 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight">
            Choose Your Reality
          </h2>
          <p className="text-white/40 mt-4 text-lg">
            Each domain is triggered by a unique body gesture
          </p>
        </motion.div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {DOMAINS.map((domain, index) => (
            <motion.div
              key={domain.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.12 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group relative rounded-2xl overflow-hidden cursor-pointer"
              style={{
                border: `1px solid ${domain.colors.primary}25`,
                background: `linear-gradient(145deg, ${domain.colors.bg} 0%, ${domain.colors.secondary}80 100%)`,
              }}
            >
              {/* Hover glow border */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  boxShadow: `inset 0 0 30px ${domain.colors.primary}20, 0 0 40px ${domain.colors.primary}15`,
                  border: `1px solid ${domain.colors.primary}50`,
                }}
              />

              {/* Preview image */}
              <div className="relative aspect-square overflow-hidden">
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to bottom, transparent 50%, ${domain.colors.bg} 100%)`,
                    zIndex: 2,
                  }}
                />
                <div
                  className="w-full h-full flex items-center justify-center text-8xl"
                  style={{ background: domain.colors.bg }}
                >
                  {/* Placeholder visual when no image */}
                  <div className="relative">
                    <div
                      className="w-24 h-24 rounded-full opacity-30 blur-2xl absolute inset-0 scale-150"
                      style={{ background: domain.colors.primary }}
                    />
                    <span className="relative z-10 text-6xl">{GESTURE_ICONS[domain.id]}</span>
                  </div>
                </div>

                {/* Domain number */}
                <div className="absolute top-3 right-3 z-10">
                  <span
                    className="text-xs font-mono font-bold px-2 py-1 rounded-md"
                    style={{
                      color: domain.colors.accent,
                      background: `${domain.colors.bg}cc`,
                      border: `1px solid ${domain.colors.primary}30`,
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
              </div>

              {/* Card content */}
              <div className="p-5">
                <div className="mb-1">
                  <p
                    className="text-xs font-mono opacity-60 mb-1"
                    style={{ color: domain.colors.accent }}
                  >
                    {domain.subtitle}
                  </p>
                  <h3 className="text-xl font-black text-white uppercase tracking-wide">
                    {domain.name}
                  </h3>
                </div>

                <p className="text-white/40 text-sm leading-relaxed mt-2 mb-4">
                  {domain.description}
                </p>

                {/* Gesture trigger */}
                <div
                  className="flex items-center gap-2 p-3 rounded-xl"
                  style={{
                    background: `${domain.colors.primary}10`,
                    border: `1px solid ${domain.colors.primary}20`,
                  }}
                >
                  <span className="text-lg">{GESTURE_ICONS[domain.id]}</span>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: domain.colors.accent }}>
                      Trigger Gesture
                    </p>
                    <p className="text-white/60 text-xs mt-0.5">{domain.gesture}</p>
                  </div>
                </div>
              </div>

              {/* Bottom accent line */}
              <div
                className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `linear-gradient(to right, transparent, ${domain.colors.primary}, transparent)` }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
