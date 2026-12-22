"use client";

import { useEffect, useState } from "react";
import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

export default function ItineraryTimeline({
  route,
}: {
  route: KailashRouteRecord;
}) {
  // Collapsed by default on mobile (<768px); Day 01 expanded on desktop
  const [openDays, setOpenDays] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<{
    src: string;
    caption: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      const first = route.itinerary[0]?.dayNumber;
      if (first) setOpenDays({ [first]: true });
    }
  }, [route.itinerary]);

  const allExpanded =
    route.itinerary.length > 0 &&
    route.itinerary.every((d) => Boolean(openDays[d.dayNumber]));

  function toggleAll() {
    if (allExpanded) {
      setOpenDays({});
    } else {
      const next: Record<string, boolean> = {};
      route.itinerary.forEach((d) => {
        next[d.dayNumber] = true;
      });
      setOpenDays(next);
    }
  }

  function toggleDay(dayNum: string) {
    setOpenDays((prev) => ({ ...prev, [dayNum]: !prev[dayNum] }));
  }

  return (
    <section
      id="itinerary"
      className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
            Route {route.code} &middot; {route.durationLabel}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
            Day-by-Day Itinerary
          </h2>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="rounded-full border border-[#0f766e]/30 bg-[#eaf4f2] hover:bg-[#0f766e] hover:text-white px-4 py-1.5 text-xs font-bold text-[#0f766e] transition-colors"
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>

      {/* Vertical Timeline */}
      <div className="relative pl-5 sm:pl-7 border-l-2 border-[#0f766e]/25 space-y-3.5">
        {route.itinerary.map((day) => {
          const isOpen = Boolean(openDays[day.dayNumber]);
          return (
            <div
              key={day.dayNumber}
              className="relative rounded-xl border border-slate-200/90 bg-[#f4f7f9]/70 overflow-hidden transition-colors"
            >
              {/* Timeline node dot */}
              <span
                aria-hidden="true"
                className={`absolute -left-[27px] sm:-left-[35px] top-5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-2xs ${
                  isOpen ? "bg-[#0f766e]" : "bg-slate-400"
                }`}
              />

              <button
                type="button"
                onClick={() => toggleDay(day.dayNumber)}
                aria-expanded={isOpen}
                className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-3 hover:bg-white/60 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-md bg-[#0f766e] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                      Day {day.dayNumber}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {day.startEndLocation}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#0f1c2e]">
                    {day.title}
                  </h3>

                  {/* Compact telemetry pills */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-600">
                    {day.maxAltitude && (
                      <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 font-semibold text-[#0f1c2e]">
                        Alt: {day.maxAltitude}
                      </span>
                    )}
                    {day.distance && (
                      <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5">
                        {day.distance}
                      </span>
                    )}
                    {day.duration && (
                      <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5">
                        {day.duration}
                      </span>
                    )}
                    <span className="rounded-full bg-[#eaf4f2] px-2.5 py-0.5 font-semibold text-[#0f766e]">
                      Stay: {day.accommodationLocation}
                    </span>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="mt-1 h-7 w-7 rounded-full bg-white border border-slate-200 text-[#0f1c2e] font-bold text-sm grid place-items-center shrink-0"
                >
                  <svg
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#0f766e]" : "text-slate-500"
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 border-t border-slate-200/70 bg-white space-y-3">
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-2">
                    {day.programme}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1">
                    {day.transportMode && (
                      <div className="rounded-lg bg-[#f4f7f9] px-3 py-2">
                        <span className="text-slate-500 font-semibold">
                          Transport:{" "}
                        </span>
                        <strong className="text-[#0f1c2e]">
                          {day.transportMode}
                        </strong>
                      </div>
                    )}
                    <div className="rounded-lg bg-[#f4f7f9] px-3 py-2">
                      <span className="text-slate-500 font-semibold">
                        Accommodation:{" "}
                      </span>
                      <strong className="text-[#0f1c2e]">
                        {day.accommodationLocation} &middot;{" "}
                        {day.accommodationDetail}
                      </strong>
                    </div>
                  </div>

                  {/* Admin-uploaded Day Photo with View Lightbox */}
                  {day.image && (
                    <div className="relative w-full max-w-[380px] overflow-hidden rounded-2xl border border-slate-200/80 shadow-xs mt-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={day.image}
                        alt={`Day ${day.dayNumber}: ${day.title}`}
                        className="h-[210px] w-full object-cover"
                        loading="lazy"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({
                            src: day.image!,
                            caption: `${route.code} — Day ${day.dayNumber}: ${day.title}`,
                          })
                        }
                        className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs hover:bg-[#0f766e] transition-colors cursor-pointer"
                      >
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M15 3h6v6" />
                          <path d="M9 21H3v-6" />
                          <path d="M21 3l-7 7" />
                          <path d="M3 21l7-7" />
                        </svg>
                        View
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-4xl w-full overflow-hidden rounded-2xl bg-[#0f1c2e] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close image preview"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/70 text-white hover:bg-[#0f766e] transition-colors cursor-pointer"
            >
              &#x2715;
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox.src}
              alt={lightbox.caption}
              className="max-h-[75vh] w-full object-contain bg-black"
            />
            <div className="px-5 py-3 text-xs sm:text-sm font-semibold text-white/90">
              {lightbox.caption}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-500 italic leading-relaxed">
        {route.itineraryFootnote}
      </p>
    </section>
  );
}
