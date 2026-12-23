"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface SectionTabItem {
  id: string;
  label: string;
}

export default function TripSectionNavClient({
  tabs,
  compareHref,
}: {
  tabs: SectionTabItem[];
  compareHref?: string;
}) {
  const [activeId, setActiveId] = useState<string>(tabs[0]?.id ?? "");
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (tabs.length === 0) return;

    const handleScroll = () => {
      // Offset below the main navbar (73px) + sticky section nav (64px) + cushion
      const triggerY = 175;
      let current = tabs[0].id;

      for (const tab of tabs) {
        const el = document.getElementById(tab.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = tab.id;
        }
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [tabs]);

  // Keep the active tab visible inside horizontal scroll bar on mobile/tablet
  useEffect(() => {
    if (!navRef.current || !activeId) return;
    const activeEl = navRef.current.querySelector<HTMLAnchorElement>(
      `a[data-tab-id="${activeId}"]`
    );
    if (activeEl) {
      const container = navRef.current;
      const left = activeEl.offsetLeft;
      const width = activeEl.offsetWidth;
      if (
        left < container.scrollLeft ||
        left + width > container.scrollLeft + container.clientWidth
      ) {
        container.scrollTo({
          left: Math.max(0, left - 24),
          behavior: "smooth",
        });
      }
    }
  }, [activeId]);

  return (
    <div className="sticky top-[68px] sm:top-[73px] z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs w-full overflow-hidden">
      <div className="mx-auto max-w-[1320px] px-3 sm:px-5">
        <nav
          ref={navRef}
          aria-label="Trip sections"
          className="flex items-center lg:justify-between gap-1.5 overflow-x-auto py-2.5 scrollbar-none"
        >
          <div className="flex items-center gap-1 shrink-0">
            {tabs.map((tab) => {
              const isActive = activeId === tab.id;
              return (
                <a
                  key={tab.id}
                  href={`#${tab.id}`}
                  data-tab-id={tab.id}
                  onClick={() => setActiveId(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11.5px] xl:text-[12.5px] font-bold transition-colors ${
                    isActive
                      ? "bg-[#0f766e] text-white shadow-xs"
                      : "text-slate-700 hover:bg-[#eaf4f2] hover:text-[#0f766e]"
                  }`}
                >
                  {tab.label}
                </a>
              );
            })}
          </div>
          {compareHref && (
            <Link
              href={compareHref}
              className="shrink-0 whitespace-nowrap rounded-lg border border-[#0f766e]/30 bg-[#eaf4f2] px-3 py-1.5 text-[11.5px] xl:text-[12.5px] font-bold text-[#0f766e] hover:bg-[#0f766e] hover:text-white transition-colors"
            >
              &#8644; Compare
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
