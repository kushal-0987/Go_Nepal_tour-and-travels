"use client";

import { useState } from "react";
import type { TripItineraryDayDTO } from "@/backend/lib/types";

interface TripItineraryAccordionClientProps {
  daysCount: number;
  tripName: string;
  introSummary?: string | null;
  itinerary: TripItineraryDayDTO[];
  fallbackGallery?: string[];
}

export default function TripItineraryAccordionClient({
  daysCount,
  tripName,
  introSummary,
  itinerary,
  fallbackGallery = [],
}: TripItineraryAccordionClientProps) {
  const [expandedSet, setExpandedSet] = useState<Set<number>>(
    () => new Set(itinerary.length > 0 ? [0] : [])
  );
  const [lightbox, setLightbox] = useState<{
    src: string;
    caption: string;
  } | null>(null);

  const allExpanded =
    itinerary.length > 0 && expandedSet.size === itinerary.length;

  function toggleDay(idx: number) {
    setExpandedSet((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  }

  function handleExpandToggle() {
    if (allExpanded) {
      setExpandedSet(new Set());
    } else {
      setExpandedSet(new Set(itinerary.map((_, i) => i)));
    }
  }

  return (
    <div
      id="itinerary"
      className="scroll-mt-40 border-t border-slate-200/80 pt-9"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="font-sans text-xl sm:text-[26px] font-black uppercase tracking-tight text-[#0f1c2e]">
            Itinerary
          </h2>
          <span className="text-sm font-medium text-slate-500">
            {daysCount} {daysCount === 1 ? "Day" : "Days"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleExpandToggle}
          className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-bold text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e] transition-colors cursor-pointer"
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>

      {/* Intro Callout Box */}
      {introSummary && (
        <div className="mt-5 rounded-xl border border-slate-200/90 bg-[#f7f9fa] px-5 py-4 text-sm leading-relaxed text-slate-700">
          {introSummary}
        </div>
      )}

      {/* Divider-Separated Collapsible Day Rows (all days shown) */}
      <div className="mt-4 divide-y divide-slate-200/80">
        {itinerary.map((day, idx) => {
          const isOpen = expandedSet.has(idx);
          const dayImage =
            day.image ||
            (idx === 0 && fallbackGallery.length > 0
              ? fallbackGallery[0]
              : null);

          return (
            <div key={day.id ?? day.dayOrder ?? idx} className="py-1">
              <button
                type="button"
                onClick={() => toggleDay(idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 py-3 sm:py-4 text-left group cursor-pointer"
              >
                <div className="flex flex-wrap items-baseline gap-x-2.5 sm:gap-x-3.5 gap-y-0.5 min-w-0">
                  <span className="text-sm sm:text-lg font-extrabold text-[#d97724] shrink-0">
                    {day.day}
                  </span>
                  <span className="text-[15px] sm:text-xl font-bold text-[#0f1c2e] group-hover:text-[#0f766e] transition-colors break-words">
                    {day.title}
                  </span>
                </div>
                <svg
                  className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                    isOpen
                      ? "rotate-180 text-[#0f766e]"
                      : "text-slate-400 group-hover:text-[#0f766e]"
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {isOpen && (
                <div className="pb-6 pt-1 space-y-5">
                  {day.note && (
                    <p className="text-sm leading-relaxed text-slate-600 max-w-3xl">
                      {day.note}
                    </p>
                  )}

                  {/* Icon-Paired Metadata Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-4">
                    {/* Duration */}
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0f766e]/10 text-[#0f766e]">
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="12" r="9" />
                          <path d="M12 7v5l3 2" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-slate-500">
                          Duration
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[#0f1c2e]">
                          {day.durationHrs || "—"}
                        </div>
                      </div>
                    </div>

                    {/* Max Altitude */}
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0f766e]/10 text-[#0f766e]">
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-slate-500">
                          Max Altitude
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[#0f1c2e]">
                          {day.altitude > 0
                            ? `${day.altitude.toLocaleString()} m`
                            : "—"}
                        </div>
                      </div>
                    </div>

                    {/* Accommodation */}
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0f766e]/10 text-[#0f766e]">
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M2 18v-6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v6" />
                          <path d="M2 14h20" />
                          <path d="M6 10V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-slate-500">
                          Accommodation
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[#0f1c2e]">
                          {day.accommodation || "—"}
                        </div>
                      </div>
                    </div>

                    {/* Meals */}
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0f766e]/10 text-[#0f766e]">
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M4 3v7a3 3 0 0 0 6 0V3" />
                          <path d="M7 10v11" />
                          <path d="M16 3v18" />
                          <path d="M16 3c2.5 1 3 3.5 3 7h-3" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-slate-500">
                          Meals
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[#0f1c2e]">
                          {day.meals || "—"}
                        </div>
                      </div>
                    </div>

                    {/* Transport */}
                    <div className="flex items-start gap-3 col-span-2 sm:col-span-2">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0f766e]/10 text-[#0f766e]">
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M4 16V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10" />
                          <path d="M4 11h16" />
                          <circle cx="8" cy="17" r="2" />
                          <circle cx="16" cy="17" r="2" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-slate-500">
                          Transport
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[#0f1c2e]">
                          {day.transport || "—"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Optional Day Photo with View Lightbox Button */}
                  {dayImage && (
                    <div className="relative w-full max-w-[360px] overflow-hidden rounded-2xl border border-slate-200/80 shadow-xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={dayImage}
                        alt={`${day.day}: ${day.title}`}
                        className="h-[205px] w-full object-cover"
                        loading="lazy"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({
                            src: dayImage,
                            caption: `${tripName} — ${day.day}: ${day.title}`,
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
    </div>
  );
}
