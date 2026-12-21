"use client";

import { useState } from "react";
import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

const MONTHS: { key: "MAY" | "JUN" | "JUL" | "AUG" | "SEP"; label: string }[] = [
  { key: "MAY", label: "May 2027" },
  { key: "JUN", label: "June 2027" },
  { key: "JUL", label: "July 2027" },
  { key: "AUG", label: "August 2027" },
  { key: "SEP", label: "September 2027" },
];

function splitDateLabel(dateLabel: string): { day: string; rest: string } {
  const parts = dateLabel.trim().split(/\s+/);
  if (parts.length >= 2) {
    return { day: parts[0], rest: parts.slice(1).join(" ") };
  }
  return { day: dateLabel, rest: "" };
}

export default function DepartureCalendar({
  route,
  selectedDate,
  onSelectDate,
}: {
  route: KailashRouteRecord;
  selectedDate: string;
  onSelectDate: (dateLabel: string) => void;
}) {
  const availableMonths = MONTHS.filter((m) =>
    route.departures2027.some((b) => b.month === m.key)
  );
  const [activeMonth, setActiveMonth] = useState<"MAY" | "JUN" | "JUL" | "AUG" | "SEP">(
    availableMonths[0]?.key ?? "MAY"
  );

  const currentMonthMeta =
    availableMonths.find((m) => m.key === activeMonth) ?? availableMonths[0];
  const monthBatches = route.departures2027.filter(
    (b) => b.month === currentMonthMeta?.key
  );

  return (
    <section
      id="departures"
      className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-6"
    >
      {/* Section Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#d97724]">
            Route {route.code} &middot; Origin: {route.startLocation}
          </span>
          <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mt-0.5">
            2027 Fixed Departure Dates
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Select any arrival date below to load it directly into your booking card.
          </p>
        </div>
      </div>

      {/* Month Filter Tabs */}
      {availableMonths.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {availableMonths.map((m) => {
            const isActive = m.key === currentMonthMeta?.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setActiveMonth(m.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#0f766e] text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-[#e6f4f1] hover:text-[#0f766e]"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Month Header Row */}
      {currentMonthMeta && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base sm:text-lg font-extrabold text-[#0f1c2e]">
              {currentMonthMeta.label} Departures
            </h3>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0f766e"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {route.startLocation} &middot; {route.code}
            </span>
          </div>

          {/* 4-Column Reference Date Card Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {monthBatches.map((batch) => {
              const isSelected = selectedDate === batch.dateLabel;
              const { day, rest } = splitDateLabel(batch.dateLabel);

              return (
                <button
                  key={batch.id}
                  type="button"
                  onClick={() => onSelectDate(batch.dateLabel)}
                  className={`relative flex flex-col items-start rounded-2xl p-4 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#eef7f6] border-2 border-[#0f766e] shadow-sm"
                      : "bg-white border border-slate-200/90 hover:border-[#0f766e]/60 hover:shadow-xs"
                  }`}
                >
                  {/* Top Badge: Selected or Full Moon */}
                  <div className="min-h-[26px] mb-2">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f766e] px-3 py-1 text-[11px] font-bold text-white shadow-2xs">
                        <span>&#10003;</span> Selected
                      </span>
                    ) : batch.isFullMoonBatch ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f4f1] px-2.5 py-1 text-[11px] font-bold text-[#0f766e]">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                        </svg>
                        Full Moon
                      </span>
                    ) : null}
                  </div>

                  {/* Large Day Number + Month Year */}
                  <div className="flex items-baseline gap-1.5 mb-2.5">
                    <span className="font-serif text-3xl font-bold leading-none text-[#0f1c2e]">
                      {day}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-600">
                      {rest}
                    </span>
                  </div>

                  {/* Departure Type Row */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={isSelected || batch.isFullMoonBatch ? "#0f766e" : "#64748b"}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    <span>
                      {batch.isFullMoonBatch
                        ? "Special Departure"
                        : "Standard Departure"}
                    </span>
                  </div>

                  {/* Duration Row */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1.5">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#64748b"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <polyline points="12 7 12 12 15 14" />
                    </svg>
                    <span>{route.durationLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3-Column Trust Strip (Matching Reference Bottom Bar) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 rounded-2xl bg-white border border-slate-200/80 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80">
        <div className="flex items-center gap-3.5 px-5 py-4">
          <span className="h-10 w-10 rounded-xl bg-[#e6f4f1] text-[#0f766e] grid place-items-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </span>
          <div>
            <strong className="block text-sm font-extrabold text-[#0f1c2e]">
              {route.durationLabel} Adventure
            </strong>
            <span className="block text-xs text-slate-500">
              A complete pilgrimage experience
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3.5 px-5 py-4">
          <span className="h-10 w-10 rounded-xl bg-[#fff3e8] text-[#d97724] grid place-items-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
            </svg>
          </span>
          <div>
            <strong className="block text-sm font-extrabold text-[#0f1c2e]">
              Expert Guidance
            </strong>
            <span className="block text-xs text-slate-500">
              With experienced team
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3.5 px-5 py-4">
          <span className="h-10 w-10 rounded-xl bg-[#e6f4f1] text-[#0f766e] grid place-items-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
          <div>
            <strong className="block text-sm font-extrabold text-[#0f1c2e]">
              Safe &amp; Reliable
            </strong>
            <span className="block text-xs text-slate-500">
              Your safety, our priority
            </span>
          </div>
        </div>
      </div>

      {/* Private Departure Note */}
      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
        {route.privateDepartureNote}
      </p>
    </section>
  );
}
