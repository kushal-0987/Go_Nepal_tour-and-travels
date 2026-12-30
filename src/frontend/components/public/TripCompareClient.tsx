"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Gauge,
  MapPin,
  Mountain,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import type { ComparableTripDTO } from "@/backend/lib/types";

function resolveDisplayUsd(trip: { priceUsd?: number | null; price: number }): number {
  if (trip.priceUsd && trip.priceUsd > 0) return trip.priceUsd;
  if (trip.price <= 15000) return trip.price;
  return Math.round(trip.price / 135);
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatSeasons(months: number[]): string {
  if (!months || months.length === 0) return "Year-round";
  if (months.length >= 10) return "Year-round";
  return months
    .slice()
    .sort((a, b) => a - b)
    .map((m) => MONTH_NAMES[m - 1] ?? "")
    .filter(Boolean)
    .join(", ");
}

function difficultyLevel(diff: string): number {
  const d = diff.toLowerCase();
  if (d.includes("easy")) return 1;
  if (d.includes("moderate")) return 2;
  if (d.includes("challenging")) return 3;
  return 4;
}

const POPULAR_TOUR_MATCHUPS: {
  title: string;
  subtitle: string;
  slugs: string[];
}[] = [
  {
    title: "Kathmandu Heritage vs. Pokhara & Sarangkot",
    subtitle: "UNESCO valley temples vs. Phewa Lake & Annapurna sunrise",
    slugs: ["kathmandu-valley-heritage-tour", "pokhara-sarangkot-tour"],
  },
  {
    title: "Chitwan Jungle Safari vs. Bardiya Tiger Safari",
    subtitle: "Accessible Terai grasslands vs. wild western tiger reserve",
    slugs: ["chitwan-jungle-safari", "bardia-wildlife-safari"],
  },
  {
    title: "Lumbini Pilgrimage vs. Janakpur Mithila Tour",
    subtitle: "UNESCO birthplace of Buddha vs. Janaki Mandir heritage",
    slugs: ["lumbini-buddhist-circuit-tour", "janakpur-mithila-heritage-pilgrimage"],
  },
  {
    title: "Muktinath Overland vs. Nepal Heritage & Lakes",
    subtitle: "High Mustang pilgrimage vs. classic Kathmandu–Pokhara–Chitwan",
    slugs: ["muktinath-via-jomsom-overland-tour", "nepal-heritage-and-wildlife-tour"],
  },
];

const POPULAR_TREK_MATCHUPS: {
  title: string;
  subtitle: string;
  slugs: string[];
}[] = [
  {
    title: "Everest Base Camp vs. Annapurna Base Camp",
    subtitle: "Khumbu 5,545m flagship vs. Annapurna 4,130m amphitheater",
    slugs: ["everest-base-camp-trek", "annapurna-base-camp-trek"],
  },
  {
    title: "Everest Base Camp vs. Manaslu Circuit",
    subtitle: "Classic teahouse trail vs. remote Larkya La frontier",
    slugs: ["everest-base-camp-trek", "manaslu-circuit-trek"],
  },
  {
    title: "Annapurna Base Camp vs. Langtang Valley",
    subtitle: "Moderate sanctuary walk vs. close-to-Kathmandu valley",
    slugs: ["annapurna-base-camp-trek", "langtang-valley-trek"],
  },
  {
    title: "Island Peak vs. Mera Peak",
    subtitle: "Technical 6,189m ice wall vs. highest 6,476m trekking peak",
    slugs: ["island-peak-climbing", "mera-peak-climbing"],
  },
];

function isTourLike(trip: ComparableTripDTO): boolean {
  const n = trip.name.toLowerCase();
  return (
    !/\btrek\b|\bexpedition\b|\bpeak climbing\b/.test(n) &&
    (n.includes("tour") ||
      n.includes("safari") ||
      n.includes("pilgrimage") ||
      n.includes("heritage") ||
      n.includes("yatra") ||
      trip.maxAltitude < 3800)
  );
}

export default function TripCompareClient({
  trips,
  initialSlugs,
}: {
  trips: ComparableTripDTO[];
  initialSlugs: string[];
}) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    const valid = initialSlugs.filter((s) =>
      trips.some((t) => t.slug === s)
    );
    if (valid.length > 0) return valid.slice(0, 4);
    // Balanced default sample: 1 Popular Tour + 1 Popular Trek
    const fallback = [
      "pokhara-sarangkot-tour",
      "annapurna-base-camp-trek",
    ].filter((s) => trips.some((t) => t.slug === s));
    return fallback.length > 0
      ? fallback
      : trips.slice(0, 2).map((t) => t.slug);
  });

  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [onlyDifferences, setOnlyDifferences] = useState<boolean>(false);
  const [showAllCatalog, setShowAllCatalog] = useState<boolean>(false);
  const matrixScrollRef = useRef<HTMLDivElement>(null);

  const scrollMatrix = (dir: "left" | "right") => {
    const el = matrixScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === "right" ? 210 : -210, behavior: "smooth" });
  };

  const selectedTrips = useMemo(
    () =>
      selectedSlugs
        .map((s) => trips.find((t) => t.slug === s))
        .filter((t): t is ComparableTripDTO => Boolean(t)),
    [selectedSlugs, trips]
  );

  // Compute smart customer badges across selected trips
  const smartBadges = useMemo(() => {
    if (selectedTrips.length < 2) {
      return {
        bestValueSlug: "",
        highestSlug: "",
        shortestSlug: "",
      };
    }
    const withUsd = selectedTrips.map((t) => ({
      slug: t.slug,
      usdPerDay: resolveDisplayUsd(t) / Math.max(1, t.days),
      alt: t.maxAltitude,
      days: t.days,
    }));
    const bestValue = [...withUsd].sort((a, b) => a.usdPerDay - b.usdPerDay)[0];
    const highest = [...withUsd].sort((a, b) => b.alt - a.alt)[0];
    const shortest = [...withUsd].sort((a, b) => a.days - b.days)[0];
    return {
      bestValueSlug: bestValue?.slug ?? "",
      highestSlug: highest?.slug ?? "",
      shortestSlug: shortest?.slug ?? "",
    };
  }, [selectedTrips]);

  const maxSelectedAlt = Math.max(
    1,
    ...selectedTrips.map((t) => t.maxAltitude)
  );
  const maxSelectedDays = Math.max(1, ...selectedTrips.map((t) => t.days));

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trips.filter((t) => {
      const regOk =
        regionFilter === "all"
          ? true
          : regionFilter === "tours"
          ? isTourLike(t)
          : regionFilter === "treks"
          ? !isTourLike(t)
          : regionFilter === "other"
          ? !["everest", "annapurna", "langtang", "restricted"].includes(
              (t.region || "").toLowerCase()
            )
          : (t.region || "").toLowerCase() === regionFilter;
      if (!regOk) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.area.toLowerCase().includes(q) ||
        t.difficulty.toLowerCase().includes(q)
      );
    });
  }, [trips, regionFilter, searchQuery]);

  function toggleTrip(slug: string) {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), slug];
      }
      return [...prev, slug];
    });
  }

  function applyMatchup(slugs: string[]) {
    const valid = slugs.filter((s) => trips.some((t) => t.slug === s));
    if (valid.length > 0) {
      setSelectedSlugs(valid.slice(0, 4));
      window.requestAnimationFrame(() => {
        const el = document.getElementById("compare-matrix");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  }

  // Row visibility helper for "Show Only Differences"
  const seasonsAllSame =
    selectedTrips.length > 1 &&
    new Set(selectedTrips.map((t) => formatSeasons(t.seasonMonths))).size === 1;
  const difficultyAllSame =
    selectedTrips.length > 1 &&
    new Set(selectedTrips.map((t) => t.difficulty)).size === 1;
  const groupAllSame =
    selectedTrips.length > 1 &&
    new Set(selectedTrips.map((t) => t.groupMax)).size === 1;

  return (
    <div className="bg-[#f4f7f9] pb-16">
      {/* Hero Header — Signature Go Nepal Split Feather (White Left + Clear Photo Right) */}
      <section className="relative min-h-[340px] sm:min-h-[380px] flex items-center overflow-hidden bg-white border-b border-slate-200/80">
        {/* Right-anchored clear Himalayan landscape photo */}
        <div className="hidden sm:block absolute inset-y-0 right-0 w-[56%] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/trips/hero-ama-dablam.jpg"
            alt="Himalayan peaks in Nepal"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, #ffffff 0%, rgba(255,255,255,0.78) 6%, rgba(255,255,255,0.22) 14%, rgba(255,255,255,0) 22%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-6 py-10 sm:py-12">
          <div className="max-w-[540px] space-y-3.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f5f2] border border-[#0f766e]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#0f766e]">
              Side-by-Side Tours &amp; Treks Comparator
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight text-[#0f1c2e]">
              Compare Tours &amp; Treks Side-by-Side
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Compare up to 4 cultural tours, pilgrimages, wildlife safaris, and
              Himalayan trekking routes across duration, cost, elevation, pace,
              and best travel seasons.
            </p>

            {/* Mobile preview image */}
            <div className="sm:hidden overflow-hidden rounded-2xl border border-slate-200 aspect-[16/9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/trips/hero-ama-dablam.jpg"
                alt="Himalayan peaks in Nepal"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <label className="inline-flex items-center gap-2 rounded-full bg-[#f4f7f9] border border-slate-200 px-4 py-2 text-xs font-semibold text-[#0f1c2e] cursor-pointer select-none hover:border-[#0f766e]">
                <input
                  type="checkbox"
                  checked={onlyDifferences}
                  onChange={(e) => setOnlyDifferences(e.target.checked)}
                  className="accent-[#0f766e] h-4 w-4 rounded"
                />
                Highlight differences only
              </label>
              {selectedSlugs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedSlugs([])}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e] transition-colors cursor-pointer"
                >
                  Clear ({selectedSlugs.length}/4)
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Side-by-Side Matrix */}
      <section id="compare-matrix" className="scroll-mt-24 mx-auto max-w-[1320px] px-3 sm:px-6 pt-8">
        <div className="mb-4 px-1 text-center">
          <span className="inline-block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0f766e]">
            Live Package Matrix
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] leading-tight">
            Side-by-Side Comparison
          </h2>
        </div>
        <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
          <div className="text-xs font-bold text-[#0f1c2e]">
            Comparing{" "}
            <span className="text-[#0f766e]">{selectedTrips.length} of 4</span>{" "}
            packages
            {selectedTrips.length > 1 && (
              <span className="ml-1.5 font-normal text-slate-500 sm:hidden">
                • Tap arrows to swap →
              </span>
            )}
          </div>
          {selectedTrips.length > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollMatrix("left")}
                aria-label="Scroll comparison left"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0f1c2e] shadow-xs hover:border-[#0f766e] hover:text-[#0f766e] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollMatrix("right")}
                aria-label="Scroll comparison right"
                className="inline-flex items-center gap-1 rounded-full bg-[#0f766e] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:bg-[#115e59] cursor-pointer"
              >
                <span className="sm:hidden">Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div
          ref={matrixScrollRef}
          className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto scroll-smooth"
        >
          <table className="w-full min-w-[440px] sm:min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th className="sticky left-0 z-20 w-[86px] sm:w-[190px] bg-slate-50 p-2.5 sm:p-5 align-top border-r border-slate-200/80 shadow-[2px_0_6px_-2px_rgba(15,28,46,0.06)]">
                  <span className="block text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#0f766e]">
                    Specs
                  </span>
                  <strong className="block text-xs sm:text-base font-bold text-[#0f1c2e] mt-0.5">
                    {selectedTrips.length}/4
                  </strong>
                  <p className="hidden sm:block text-xs font-normal text-slate-500 mt-1.5 leading-relaxed">
                    Select any route below to add or swap columns.
                  </p>
                </th>

                {selectedTrips.map((trip) => {
                  const usd = resolveDisplayUsd(trip);
                  const perDay = Math.round(usd / Math.max(1, trip.days));
                  return (
                    <th
                      key={trip.slug}
                      className="p-2.5 sm:p-4 align-top border-l border-slate-200/80 min-w-[168px] sm:min-w-[215px]"
                    >
                      <div className="relative rounded-xl overflow-hidden h-24 sm:h-32 bg-slate-900 mb-2 sm:mb-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={trip.image || "/assets/everest_ebc.jpg"}
                          alt={trip.name}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => toggleTrip(trip.slug)}
                          aria-label={`Remove ${trip.name}`}
                          className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white/95 text-[#0f1c2e] font-bold text-xs grid place-items-center shadow hover:bg-rose-600 hover:text-white transition-colors"
                        >
                          ✕
                        </button>
                        {trip.badge && (
                          <span className="absolute bottom-2 left-2 rounded-full bg-[#0f766e] px-2.5 py-0.5 text-[10px] font-bold text-white">
                            {trip.badge}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1 mb-1.5">
                        {smartBadges.bestValueSlug === trip.slug && (
                          <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold">
                            Best Value (${perDay}/day)
                          </span>
                        )}
                        {smartBadges.highestSlug === trip.slug && (
                          <span className="rounded-full bg-teal-50 text-[#0f766e] border border-teal-200 px-2 py-0.5 text-[10px] font-bold">
                            Highest Peak
                          </span>
                        )}
                        {smartBadges.shortestSlug === trip.slug && (
                          <span className="rounded-full bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 text-[10px] font-bold">
                            Shortest
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/destinations/${trip.slug}`}
                        className="block text-sm font-extrabold text-[#0f1c2e] hover:text-[#0f766e] transition-colors leading-snug"
                      >
                        {trip.name}
                      </Link>
                      <span className="block text-[11px] font-medium text-slate-500 mt-0.5">
                        {trip.area}
                      </span>
                    </th>
                  );
                })}

                {Array.from({
                  length: Math.max(0, 4 - selectedTrips.length),
                }).map((_, idx) => (
                  <th
                    key={`empty-${idx}`}
                    className="p-4 align-middle border-l border-slate-200/80 min-w-[180px]"
                  >
                    <a
                      href="#compare-catalog"
                      className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed border-slate-200 text-center p-4 hover:border-[#0f766e] hover:bg-[#f2f8f7] transition-colors"
                    >
                      <span className="h-9 w-9 rounded-full bg-[#0f766e] text-white font-bold text-lg grid place-items-center mb-2">
                        +
                      </span>
                      <strong className="text-xs font-bold text-[#0f1c2e]">
                        Add Trip
                      </strong>
                      <span className="text-[11px] text-slate-500 mt-0.5">
                        Pick from catalog below
                      </span>
                    </a>
                  </th>
                ))}
              </tr>
            </thead>

            {selectedTrips.length > 0 && (
              <tbody className="divide-y divide-slate-200 text-xs">
                {/* Tariff */}
                <tr>
                  <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                    <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <DollarSign className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                      <span>Tariff</span>
                    </span>
                  </td>
                  {selectedTrips.map((t) => {
                    const usd = resolveDisplayUsd(t);
                    const perDay = Math.round(usd / Math.max(1, t.days));
                    return (
                      <td
                        key={t.slug}
                        className="p-4 border-l border-slate-200/80"
                      >
                        <strong className="text-lg font-extrabold text-[#0f1c2e]">
                          ${usd.toLocaleString("en-US")}
                        </strong>
                        <span className="text-slate-500 ml-1">per person</span>
                        <div className="text-[11px] text-[#0f766e] font-semibold mt-0.5">
                          ~${perDay} / day average
                        </div>
                      </td>
                    );
                  })}
                  {Array.from({
                    length: Math.max(0, 4 - selectedTrips.length),
                  }).map((_, i) => (
                    <td key={i} className="border-l border-slate-200/80" />
                  ))}
                </tr>

                {/* Duration */}
                <tr>
                  <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                    <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                      <span>Days</span>
                    </span>
                  </td>
                  {selectedTrips.map((t) => (
                    <td
                      key={t.slug}
                      className="p-4 border-l border-slate-200/80"
                    >
                      <strong className="text-sm font-bold text-[#0f1c2e]">
                        {t.days} {t.days === 1 ? "day" : "days"}
                      </strong>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0f766e]"
                          style={{
                            width: `${Math.round(
                              (t.days / maxSelectedDays) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </td>
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - selectedTrips.length),
                  }).map((_, i) => (
                    <td key={i} className="border-l border-slate-200/80" />
                  ))}
                </tr>

                {/* Max Altitude */}
                <tr>
                  <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                    <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <Mountain className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                      <span>Alt.</span>
                    </span>
                  </td>
                  {selectedTrips.map((t) => (
                    <td
                      key={t.slug}
                      className="p-4 border-l border-slate-200/80"
                    >
                      <strong className="text-sm font-bold text-[#0f1c2e]">
                        {t.maxAltitude.toLocaleString("en-US")} m
                      </strong>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0f766e]"
                          style={{
                            width: `${Math.round(
                              (t.maxAltitude / maxSelectedAlt) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </td>
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - selectedTrips.length),
                  }).map((_, i) => (
                    <td key={i} className="border-l border-slate-200/80" />
                  ))}
                </tr>

                {/* Acclimatization Pace */}
                <tr>
                  <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                    <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <TrendingUp className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                      <span>Pace</span>
                    </span>
                  </td>
                  {selectedTrips.map((t) => {
                    const gain = Math.max(0, t.maxAltitude - 1400);
                    const pace = Math.round(gain / Math.max(1, t.days));
                    return (
                      <td
                        key={t.slug}
                        className="p-4 border-l border-slate-200/80"
                      >
                        <strong className="text-sm font-bold text-[#0f1c2e]">
                          ~{pace} m / day
                        </strong>
                        <span className="block text-[11px] text-slate-500 mt-0.5">
                          {pace <= 280
                            ? "Gradual acclimatization"
                            : pace <= 420
                            ? "Steady alpine ascent"
                            : "Rapid / High-altitude push"}
                        </span>
                      </td>
                    );
                  })}
                  {Array.from({
                    length: Math.max(0, 4 - selectedTrips.length),
                  }).map((_, i) => (
                    <td key={i} className="border-l border-slate-200/80" />
                  ))}
                </tr>

                {/* Difficulty */}
                {(!onlyDifferences || !difficultyAllSame) && (
                  <tr>
                    <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                      <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <Gauge className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                        <span>Grade</span>
                      </span>
                    </td>
                    {selectedTrips.map((t) => {
                      const lvl = difficultyLevel(t.difficulty);
                      return (
                        <td
                          key={t.slug}
                          className="p-4 border-l border-slate-200/80"
                        >
                          <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-[#0f1c2e]">
                            {t.difficulty}
                          </span>
                          <div className="flex gap-1 mt-2">
                            {[1, 2, 3, 4].map((bar) => (
                              <span
                                key={bar}
                                className={`h-1.5 w-6 rounded-full ${
                                  bar <= lvl ? "bg-[#0f766e]" : "bg-slate-200"
                                }`}
                              />
                            ))}
                          </div>
                        </td>
                      );
                    })}
                    {Array.from({
                      length: Math.max(0, 4 - selectedTrips.length),
                    }).map((_, i) => (
                      <td key={i} className="border-l border-slate-200/80" />
                    ))}
                  </tr>
                )}

                {/* Route & Region */}
                <tr>
                  <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                    <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                      <span>Route</span>
                    </span>
                  </td>
                  {selectedTrips.map((t) => (
                    <td
                      key={t.slug}
                      className="p-4 border-l border-slate-200/80 text-slate-700 font-semibold"
                    >
                      {t.start} → {t.end}
                    </td>
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - selectedTrips.length),
                  }).map((_, i) => (
                    <td key={i} className="border-l border-slate-200/80" />
                  ))}
                </tr>

                {/* Best Seasons */}
                {(!onlyDifferences || !seasonsAllSame) && (
                  <tr>
                    <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                      <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                        <span>Season</span>
                      </span>
                    </td>
                    {selectedTrips.map((t) => (
                      <td
                        key={t.slug}
                        className="p-4 border-l border-slate-200/80 text-slate-700 font-semibold"
                      >
                        {formatSeasons(t.seasonMonths)}
                      </td>
                    ))}
                    {Array.from({
                      length: Math.max(0, 4 - selectedTrips.length),
                    }).map((_, i) => (
                      <td key={i} className="border-l border-slate-200/80" />
                    ))}
                  </tr>
                )}

                {/* Group Size */}
                {(!onlyDifferences || !groupAllSame) && (
                  <tr>
                    <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                      <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <Users className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                        <span>Group</span>
                      </span>
                    </td>
                    {selectedTrips.map((t) => (
                      <td
                        key={t.slug}
                        className="p-4 border-l border-slate-200/80 text-slate-700 font-semibold"
                      >
                        Up to {t.groupMax} travelers
                      </td>
                    ))}
                    {Array.from({
                      length: Math.max(0, 4 - selectedTrips.length),
                    }).map((_, i) => (
                      <td key={i} className="border-l border-slate-200/80" />
                    ))}
                  </tr>
                )}

                {/* Accommodation */}
                <tr>
                  <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                    <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <BedDouble className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                      <span>Stay</span>
                    </span>
                  </td>
                  {selectedTrips.map((t) => (
                    <td
                      key={t.slug}
                      className="p-4 border-l border-slate-200/80 text-slate-600 leading-relaxed"
                    >
                      {t.accommodationSummary ||
                        "Handpicked Kathmandu hotel & mountain teahouses/lodges."}
                    </td>
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - selectedTrips.length),
                  }).map((_, i) => (
                    <td key={i} className="border-l border-slate-200/80" />
                  ))}
                </tr>

                {/* Highlights */}
                <tr>
                  <td className="sticky left-0 z-10 bg-white border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide align-top shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                    <span className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
                      <span>Highlights</span>
                    </span>
                  </td>
                  {selectedTrips.map((t) => (
                    <td
                      key={t.slug}
                      className="p-4 border-l border-slate-200/80 align-top"
                    >
                      <ul className="space-y-1.5 text-slate-600">
                        {t.highlights.slice(0, 3).map((h) => (
                          <li key={h} className="flex items-start gap-1.5">
                            <span className="text-[#0f766e] font-bold">•</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - selectedTrips.length),
                  }).map((_, i) => (
                    <td key={i} className="border-l border-slate-200/80" />
                  ))}
                </tr>

                {/* Action */}
                <tr className="bg-slate-50/50">
                  <td className="sticky left-0 z-10 bg-slate-50 border-r border-slate-200/80 p-2.5 sm:p-4 font-bold text-slate-600 text-[10px] sm:text-[11px] uppercase tracking-wide shadow-[2px_0_6px_-2px_rgba(15,28,46,0.05)]">
                    Action
                  </td>
                  {selectedTrips.map((t) => (
                    <td
                      key={t.slug}
                      className="p-4 border-l border-slate-200/80"
                    >
                      <Link
                        href={`/destinations/${t.slug}`}
                        className="inline-flex items-center justify-center rounded-full bg-[#0f766e] hover:bg-[#115e59] px-4 py-2 text-xs font-bold text-white transition-colors"
                      >
                        View Itinerary &amp; Book →
                      </Link>
                    </td>
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - selectedTrips.length),
                  }).map((_, i) => (
                    <td key={i} className="border-l border-slate-200/80" />
                  ))}
                </tr>
              </tbody>
            )}
          </table>
        </div>
      </section>


      {/* Popular Comparisons: Tours FIRST, then Treks */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 pt-10 space-y-10">
        {/* 1. Popular Tour Comparisons */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
            <div>
              <span className="inline-block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0f766e]">
                Tours &amp; Pilgrimage Matchups
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] leading-tight">
                Popular Tour Comparisons
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Tap any pair to compare below <span className="md:hidden">• Swipe →</span>
            </p>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:gap-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:divide-x md:divide-slate-200/80 md:rounded-2xl md:bg-white md:shadow-sm md:overflow-hidden scrollbar-none">
            {POPULAR_TOUR_MATCHUPS.map((m) => {
              const leftTrip = trips.find((t) => t.slug === m.slugs[0]);
              const rightTrip = trips.find((t) => t.slug === m.slugs[1]);
              const isActive =
                selectedSlugs.length === m.slugs.length &&
                m.slugs.every((s) => selectedSlugs.includes(s));

              return (
                <button
                  key={m.title}
                  type="button"
                  onClick={() => applyMatchup(m.slugs)}
                  className={`group flex flex-col text-left p-4 sm:p-5 transition-colors cursor-pointer shrink-0 w-[82vw] max-w-[300px] snap-start rounded-2xl border border-slate-200 shadow-xs md:w-auto md:max-w-none md:rounded-none md:border-0 md:shadow-none ${
                    isActive
                      ? "bg-[#eef7f6]"
                      : "bg-white hover:bg-[#f7fbfa]"
                  }`}
                >
                  <div className="relative grid grid-cols-2 gap-1 h-[96px] w-full overflow-hidden rounded-xl mb-4 bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={leftTrip?.image || "/assets/tour-ktm-valley-heritage.jpg"}
                      alt={leftTrip?.name || "Tour 1"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={rightTrip?.image || "/assets/pokhara-phewa-upright.jpg"}
                      alt={rightTrip?.name || "Tour 2"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-[#0f1c2e] text-[10px] font-black tracking-wide text-[#5eead4] shadow-md ring-2 ring-white">
                      VS
                    </span>
                  </div>
                  <strong className="block text-[15px] font-bold text-[#0f1c2e] leading-snug group-hover:text-[#0f766e] transition-colors">
                    {m.title}
                  </strong>
                  <span className="block text-xs text-slate-500 mt-1">
                    {m.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Popular Trek Comparisons */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <span className="inline-block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0f766e]">
                Himalayan Trail Matchups
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] leading-tight">
                Popular Trek Comparisons
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Side-by-side elevation, duration, and difficulty comparison.
            </p>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:gap-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:divide-x md:divide-slate-200/80 md:rounded-2xl md:bg-white md:shadow-sm md:overflow-hidden scrollbar-none">
            {POPULAR_TREK_MATCHUPS.map((m) => {
              const leftTrip = trips.find((t) => t.slug === m.slugs[0]);
              const rightTrip = trips.find((t) => t.slug === m.slugs[1]);
              const isActive =
                selectedSlugs.length === m.slugs.length &&
                m.slugs.every((s) => selectedSlugs.includes(s));

              return (
                <button
                  key={m.title}
                  type="button"
                  onClick={() => applyMatchup(m.slugs)}
                  className={`group flex flex-col text-left p-4 sm:p-5 transition-colors cursor-pointer shrink-0 w-[82vw] max-w-[300px] snap-start rounded-2xl border border-slate-200 shadow-xs md:w-auto md:max-w-none md:rounded-none md:border-0 md:shadow-none ${
                    isActive
                      ? "bg-[#eef7f6]"
                      : "bg-white hover:bg-[#f7fbfa]"
                  }`}
                >
                  <div className="relative grid grid-cols-2 gap-1 h-[96px] w-full overflow-hidden rounded-xl mb-4 bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={leftTrip?.image || "/assets/everest_ebc.jpg"}
                      alt={leftTrip?.name || "Trek 1"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={rightTrip?.image || "/assets/annapurna_abc.jpg"}
                      alt={rightTrip?.name || "Trek 2"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-[#0f1c2e] text-[10px] font-black tracking-wide text-[#5eead4] shadow-md ring-2 ring-white">
                      VS
                    </span>
                  </div>
                  <strong className="block text-[15px] font-bold text-[#0f1c2e] leading-snug group-hover:text-[#0f766e] transition-colors">
                  {m.title}
                </strong>
                <span className="block text-xs text-slate-500 mt-1.5 leading-relaxed flex-1">
                  {m.subtitle}
                </span>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                  <span className={isActive ? "text-[#0f766e]" : "text-slate-400"}>
                    {isActive ? "Active Matchup" : "View Side-by-Side"}
                  </span>
                  <span className="text-[#0f766e] group-hover:translate-x-1 transition-transform">
                    &rarr;
                  </span>
                </div>
              </button>
            );
          })}
          </div>
        </div>

        <div className="text-center mt-2">
          <Link
            href="/destinations"
            className="text-xs font-bold text-[#0f766e] hover:underline"
          >
            Browse All Tours &amp; Treks &rarr;
          </Link>
        </div>
      </section>

      {/* Catalog Picker */}
      <section
        id="compare-catalog"
        className="mx-auto max-w-[1320px] px-6 pt-10"
      >
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-bold text-[#0f1c2e]">
                Add Tours or Treks to Compare
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pick up to 4 routes ({selectedSlugs.length}/4 currently
                selected)
              </p>
            </div>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tours or treks by name, region, or difficulty..."
              className="w-full sm:w-72 rounded-full border border-slate-200 px-4 py-2 text-xs text-[#0f1c2e] outline-none focus:border-[#0f766e]"
            />
          </div>

          <div className="flex flex-wrap gap-2 mb-5">
            {[
              { id: "all", label: "All Packages" },
              { id: "tours", label: "Tours & Safaris" },
              { id: "treks", label: "Treks & Climbs" },
              { id: "everest", label: "Everest Region" },
              { id: "annapurna", label: "Annapurna Region" },
              { id: "langtang", label: "Langtang Region" },
              { id: "restricted", label: "Manaslu & Restricted" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  regionFilter === tab.id
                    ? "bg-[#0f766e] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {(showAllCatalog ? filteredCatalog : filteredCatalog.slice(0, 9)).map((trip) => {
              const isSelected = selectedSlugs.includes(trip.slug);
              const usd = resolveDisplayUsd(trip);
              return (
                <div
                  key={trip.slug}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition-all ${
                    isSelected
                      ? "border-[#0f766e] bg-[#f2f8f7]"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={trip.image || "/assets/everest_ebc.jpg"}
                    alt={trip.name}
                    className="h-14 w-20 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <strong className="block text-xs font-bold text-[#0f1c2e] truncate">
                      {trip.name}
                    </strong>
                    <span className="block text-[11px] text-slate-500 mt-0.5">
                      {trip.days}d • {trip.maxAltitude.toLocaleString()}m •{" "}
                      <strong className="text-[#0f1c2e]">
                        ${usd.toLocaleString()}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleTrip(trip.slug)}
                      className={`mt-2 rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#0f766e] text-white"
                          : "border border-slate-200 bg-white text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e]"
                      }`}
                    >
                      {isSelected ? "✓ Selected" : "+ Compare"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredCatalog.length > 9 && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setShowAllCatalog((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-[#0f766e] bg-[#f2f8f7] px-6 py-2.5 text-xs font-bold text-[#0f766e] transition-colors hover:bg-[#0f766e] hover:text-white cursor-pointer"
              >
                {showAllCatalog
                  ? "Show Less"
                  : `See More Packages (${filteredCatalog.length - 9} more)`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Compact Explore Tours Strip */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 pt-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-[#eef7f6] border border-[#0f766e]/20 p-5 sm:p-6">
          <div>
            <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-[#0f766e]">
              Explore Tours &amp; Treks
            </span>
            <h3 className="mt-0.5 font-serif text-xl sm:text-2xl font-bold text-[#0f1c2e]">
              Ready to plan your Nepal, India, Tibet or Kailash trip?
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Browse curated destinations, province-wise tours, or compare hotels along your route.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/tours/nepal"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f766e] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#115e59] transition-colors"
            >
              Explore Tours <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/hotels"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0f766e]/30 bg-white px-5 py-2.5 text-xs font-bold text-[#0f766e] hover:bg-[#f2f8f7] transition-colors"
            >
              Browse Hotels
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
