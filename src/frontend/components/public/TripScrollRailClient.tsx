"use client";

import { useEffect, useState } from "react";
import type { SectionTabItem } from "@/frontend/components/public/TripSectionNavClient";

export default function TripScrollRailClient({
  tabs,
}: {
  tabs: SectionTabItem[];
}) {
  const [progress, setProgress] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (tabs.length === 0) return;

    const handleScroll = () => {
      const firstEl = document.getElementById(tabs[0].id);
      const lastEl = document.getElementById(tabs[tabs.length - 1].id);
      if (!firstEl || !lastEl) return;

      const triggerY = 200;
      let currentIdx = 0;
      for (let i = 0; i < tabs.length; i++) {
        const el = document.getElementById(tabs[i].id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          currentIdx = i;
        }
      }
      setActiveIdx(currentIdx);

      // Compute smooth overall fill percentage between first section top and last section bottom
      const startTop = firstEl.getBoundingClientRect().top + window.scrollY;
      const endBottom =
        lastEl.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * 0.45;
      const span = Math.max(1, endBottom - startTop);
      const raw = ((window.scrollY - startTop + 180) / span) * 100;
      setProgress(Math.max(0, Math.min(100, raw)));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [tabs]);

  if (tabs.length < 2) return null;

  return (
    <aside
      aria-label="Page section progress"
      className="hidden xl:flex fixed left-5 top-1/2 -translate-y-1/2 z-30 flex-col items-start pointer-events-none select-none"
    >
      <div className="relative flex flex-col justify-between gap-5 py-1 pointer-events-auto">
        {/* Background vertical track */}
        <div
          className="absolute left-[7px] top-2 bottom-2 w-[2px] rounded-full bg-slate-200/90"
          aria-hidden="true"
        />

        {/* Animated scroll-linked fill line */}
        <div
          className="absolute left-[7px] top-2 w-[2px] rounded-full bg-gradient-to-b from-[#0f766e] via-[#0f766e] to-[#d97724] transition-[height] duration-150 ease-out"
          style={{
            height: `calc(${progress}% - 16px)`,
            maxHeight: "calc(100% - 16px)",
          }}
          aria-hidden="true"
        />

        {/* Section Stop Nodes */}
        {tabs.map((tab, idx) => {
          const isActive = idx === activeIdx;
          const isPassed = idx < activeIdx;

          return (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              onClick={() => setActiveIdx(idx)}
              className="group relative flex items-center gap-2.5"
              aria-label={`Jump to ${tab.label}`}
            >
              {/* Stop Marker */}
              <span
                className={`relative z-10 flex items-center justify-center rounded-full transition-all duration-200 ${
                  isActive
                    ? "h-4 w-4 bg-[#d97724] ring-4 ring-[#d97724]/25 shadow-sm"
                    : isPassed
                    ? "h-4 w-4 bg-[#0f766e] scale-[0.72]"
                    : "h-4 w-4 bg-white border-2 border-slate-300 scale-[0.72] group-hover:border-[#0f766e] group-hover:scale-90"
                }`}
              />

              {/* Section Stop Label (always crisp on active, appears cleanly on hover) */}
              <span
                className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[10.5px] font-bold transition-all duration-200 ${
                  isActive
                    ? "opacity-100 translate-x-0 bg-white/95 text-[#0f1c2e] shadow-xs border border-slate-200/80"
                    : "opacity-0 -translate-x-1 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 bg-white/95 text-[#0f766e] shadow-xs border border-slate-200/80"
                }`}
              >
                {tab.label}
              </span>
            </a>
          );
        })}
      </div>
    </aside>
  );
}
