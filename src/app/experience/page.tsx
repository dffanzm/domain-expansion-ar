"use client";
import dynamic from "next/dynamic";

// Must be in a 'use client' component to use ssr: false
const DomainController = dynamic(
  () =>
    import("@/components/experience/DomainController").then(
      (m) => m.DomainController
    ),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-pulse">⬡</div>
          <p className="text-white/40 font-mono text-sm uppercase tracking-widest">
            Loading AR Experience...
          </p>
        </div>
      </div>
    ),
  }
);

export default function ExperiencePage() {
  return (
    <main className="fixed inset-0 overflow-hidden bg-black">
      <DomainController />
    </main>
  );
}
