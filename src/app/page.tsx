import { Hero } from "@/components/landing/Hero";
import { DomainCards } from "@/components/landing/DomainCards";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { CTASection } from "@/components/landing/CTASection";
import { ScrollReveal } from "@/components/landing/ScrollReveal";

export default function LandingPage() {
  return (
    <main className="min-h-screen noise" style={{ background: "var(--bg-void)" }}>
      {/* ── Navigation ── */}
      <nav
        className="nav-glass fixed top-0 left-0 right-0 z-50 px-6 py-4"
        style={{ viewTransitionName: "navbar" }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5 group">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
              style={{ background: "linear-gradient(135deg, var(--blue-500), var(--purple-700))" }}
            >
              ⬡
            </div>
            <span
              className="font-black uppercase tracking-wider"
              style={{ fontSize: "var(--text-sm)", color: "oklch(90% 0.03 265)" }}
            >
              Domain Expansion
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="#domains"
              className="hidden md:block transition-colors duration-200 hover:text-white"
              style={{ fontSize: "var(--text-sm)", color: "oklch(60% 0.04 265)" }}
            >
              Domains
            </a>
            <a
              href="#how"
              className="hidden md:block transition-colors duration-200 hover:text-white"
              style={{ fontSize: "var(--text-sm)", color: "oklch(60% 0.04 265)" }}
            >
              How It Works
            </a>
            <a href="/experience" className="btn-primary" style={{ padding: "0.5rem 1.25rem" }}>
              Launch AR
            </a>
          </div>
        </div>
      </nav>

      {/* ── Sections ── */}
      <Hero />

      <ScrollReveal>
        <DomainCards />
      </ScrollReveal>

      <ScrollReveal>
        <HowItWorks />
      </ScrollReveal>

      <ScrollReveal>
        <CTASection />
      </ScrollReveal>

      {/* ── Footer ── */}
      <footer
        className="px-6 py-10"
        style={{ borderTop: "1px solid oklch(100% 0 0 / 0.05)", background: "var(--bg-void)" }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span>⬡</span>
            <span className="font-mono" style={{ fontSize: "var(--text-xs)", color: "oklch(40% 0.03 265)" }}>
              Domain Expansion AR
            </span>
          </div>
          <p className="font-mono" style={{ fontSize: "var(--text-xs)", color: "oklch(35% 0.03 265)" }}>
            MediaPipe · Three.js · Next.js 15 · React Three Fiber
          </p>
          <p className="font-mono" style={{ fontSize: "var(--text-xs)", color: "oklch(35% 0.03 265)" }}>
            🔒 No camera data leaves your browser
          </p>
        </div>
      </footer>
    </main>
  );
}
