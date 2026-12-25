"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, MapPin, Mountain, Sparkles } from "lucide-react";
import type {
  PopularDiscoveryPayload,
  PopularItemDTO,
} from "@/backend/lib/popular";

type ExperienceFilter = "all" | "tour" | "trek" | "pilgrimage" | "safari";
type DurationFilter = "all" | "1d" | "2_3d" | "4_7d" | "8plus";
type DifficultyFilter = "all" | "easy" | "moderate" | "challenging";
type StartFilter = "all" | "kathmandu" | "pokhara" | "other";
type SeasonFilter = "all" | "spring" | "summer" | "autumn" | "winter";

const SEASON_MONTHS: Record<Exclude<SeasonFilter, "all">, number[]> = {
  spring: [3, 4, 5],
  summer: [6, 7, 8],
  autumn: [9, 10, 11],
  winter: [12, 1, 2],
};

function matchesFilters(
  item: PopularItemDTO,
  exp: ExperienceFilter,
  dur: DurationFilter,
  diff: DifficultyFilter,
  start: StartFilter,
  season: SeasonFilter,
): boolean {
  if (exp === "tour" && item.packageType !== "Tours") return false;
  if (exp === "trek" && item.packageType !== "Treks" && item.group !== "popular_trek") return false;
  if (exp === "pilgrimage" && item.packageType !== "Pilgrimage") return false;
  if (exp === "safari" && item.packageType !== "Wildlife") return false;

  if (dur === "1d" && item.days !== 1) return false;
  if (dur === "2_3d" && (item.days < 2 || item.days > 3)) return false;
  if (dur === "4_7d" && (item.days < 4 || item.days > 7)) return false;
  if (dur === "8plus" && item.days < 8) return false;

  const dLower = (item.difficulty || "").toLowerCase();
  if (diff === "easy" && !dLower.includes("easy")) return false;
  if (diff === "moderate" && !dLower.includes("moderate")) return false;
  if (
    diff === "challenging" &&
    !dLower.includes("challenging") &&
    !dLower.includes("strenuous") &&
    !dLower.includes("extreme")
  ) {
    return false;
  }

  const sLower = (item.startPoint || "").toLowerCase();
  if (start === "kathmandu" && !sLower.includes("kathmandu")) return false;
  if (start === "pokhara" && !sLower.includes("pokhara")) return false;
  if (start === "other" && (sLower.includes("kathmandu") || sLower.includes("pokhara"))) {
    return false;
  }

  if (season !== "all") {
    const targetMonths = SEASON_MONTHS[season];
    const hasMatch =
      item.seasonMonths.length === 0 ||
      item.seasonMonths.some((m) => targetMonths.includes(m));
    if (!hasMatch) return false;
  }

  return true;
}

function PopularCard({ item }: { item: PopularItemDTO }) {
  const durationLabel =
    item.days === 1
      ? "1 Day"
      : item.durationNights && item.durationNights > 0
      ? `${item.durationNights}N / ${item.days}D`
      : `${item.days} Days`;

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
      <Link
        href={`/destinations/${item.slug}`}
        className="relative aspect-[16/10] block overflow-hidden bg-slate-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#0f524a] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            {item.packageType}
          </span>
          {item.provinceLabel && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#0f524a] shadow-xs">
              {item.provinceLabel}
            </span>
          )}
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        {item.highlightNote && (
          <p className="text-[11px] font-bold text-[#0f766e] leading-snug">
            {item.highlightNote}
          </p>
        )}
        <h3 className="mt-1.5 font-serif text-xl font-bold text-[#0f1c2e] leading-snug">
          <Link
            href={`/destinations/${item.slug}`}
            className="hover:text-[#0f766e] transition-colors"
          >
            {item.name}
          </Link>
        </h3>
        <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {item.tagline}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700">
          <span>{durationLabel}</span>
          {item.altitudeApplies && item.maxAltitude > 0 && (
            <span className="inline-flex items-center gap-1">
              <Mountain className="h-3.5 w-3.5 text-[#0f766e]" />
              {item.maxAltitude.toLocaleString("en-US")} m
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {item.startPoint}
          </span>
        </div>

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="text-sm font-bold text-[#0f1c2e]">
            {!item.priceConfirmed || item.price <= 0 ? (
              <span className="text-xs font-semibold text-slate-600">
                Request a quote
              </span>
            ) : item.priceUsd ? (
              <span>From ${item.priceUsd.toLocaleString("en-US")}</span>
            ) : (
              <span>NPR {item.price.toLocaleString("en-US")}</span>
            )}
          </div>
          <Link
            href={`/destinations/${item.slug}`}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0f524a] hover:bg-[#0b3e38] px-3.5 py-2 text-xs font-bold text-white transition-colors"
          >
            <span>Explore</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function PopularDiscoveryClient({
  data,
}: {
  data: PopularDiscoveryPayload;
}) {
  const [exp, setExp] = useState<ExperienceFilter>("all");
  const [dur, setDur] = useState<DurationFilter>("all");
  const [diff, setDiff] = useState<DifficultyFilter>("all");
  const [start, setStart] = useState<StartFilter>("all");
  const [season, setSeason] = useState<SeasonFilter>("all");

  const filteredTours = useMemo(
    () =>
      data.popularTours.filter((i) =>
        matchesFilters(i, exp, dur, diff, start, season),
      ),
    [data.popularTours, exp, dur, diff, start, season],
  );
  const filteredTreks = useMemo(
    () =>
      data.popularTreks.filter((i) =>
        matchesFilters(i, exp, dur, diff, start, season),
      ),
    [data.popularTreks, exp, dur, diff, start, season],
  );
  const filteredRegional = useMemo(
    () =>
      data.regionalFavourites.filter((i) =>
        matchesFilters(i, exp, dur, diff, start, season),
      ),
    [data.regionalFavourites, exp, dur, diff, start, season],
  );

  const hasActiveFilter =
    exp !== "all" || dur !== "all" || diff !== "all" || start !== "all" || season !== "all";

  function resetFilters() {
    setExp("all");
    setDur("all");
    setDiff("all");
    setStart("all");
    setSeason("all");
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-10 space-y-14">
      {/* Interactive Filter Toolbar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: "All Popular" },
                { id: "tour", label: "Popular Tours" },
                { id: "trek", label: "Popular Treks" },
                { id: "pilgrimage", label: "Pilgrimage" },
                { id: "safari", label: "Wildlife Safari" },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setExp(btn.id)}
                className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                  exp === btn.id
                    ? "bg-[#0f524a] border-[#0f524a] text-white"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-[#0f766e] hover:underline cursor-pointer"
            >
              Reset filters &times;
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Filter by duration"
            value={dur}
            onChange={(e) => setDur(e.target.value as DurationFilter)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
          >
            <option value="all">Duration: Any</option>
            <option value="1d">1 Day</option>
            <option value="2_3d">2–3 Days</option>
            <option value="4_7d">4–7 Days</option>
            <option value="8plus">8+ Days</option>
          </select>

          <select
            aria-label="Filter by difficulty"
            value={diff}
            onChange={(e) => setDiff(e.target.value as DifficultyFilter)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
          >
            <option value="all">Difficulty: Any</option>
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="challenging">Challenging / Strenuous</option>
          </select>

          <select
            aria-label="Filter by starting point"
            value={start}
            onChange={(e) => setStart(e.target.value as StartFilter)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
          >
            <option value="all">Starting Point: Any</option>
            <option value="kathmandu">Kathmandu</option>
            <option value="pokhara">Pokhara</option>
            <option value="other">Other Gateways</option>
          </select>

          <select
            aria-label="Filter by season"
            value={season}
            onChange={(e) => setSeason(e.target.value as SeasonFilter)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
          >
            <option value="all">Season: Any</option>
            <option value="spring">Spring (Mar–May)</option>
            <option value="summer">Summer (Jun–Aug)</option>
            <option value="autumn">Autumn (Sep–Nov)</option>
            <option value="winter">Winter (Dec–Feb)</option>
          </select>
        </div>
      </section>

      {/* 1. Popular Tours */}
      {filteredTours.length > 0 && (
        <section id="popular-tours" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200/80 pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#d97724]">
                <Sparkles className="h-3.5 w-3.5" />
                Nationally Most Visited
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#0f1c2e] mt-0.5">
                Popular Tours in Nepal
              </h2>
            </div>
            <Link
              href="/destinations/category/tours"
              className="text-xs font-bold text-[#0f766e] hover:underline"
            >
              View all tours &rarr;
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTours.map((item) => (
              <PopularCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* 2. Popular Treks */}
      {filteredTreks.length > 0 && (
        <section id="popular-treks" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200/80 pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
                <Mountain className="h-3.5 w-3.5" />
                Established TAAN &amp; NTB Routes
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#0f1c2e] mt-0.5">
                Popular Trekking Routes
              </h2>
            </div>
            <Link
              href="/destinations"
              className="text-xs font-bold text-[#0f766e] hover:underline"
            >
              View all treks &rarr;
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTreks.map((item) => (
              <PopularCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* 3. More Places to Explore / Regional Favourites */}
      {filteredRegional.length > 0 && (
        <section id="regional-favourites" className="space-y-6">
          <div className="border-b border-slate-200/80 pb-3">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
              Weekend Escapes &amp; Seasonal Gems
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
              More Places to Explore
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              Strong regional and seasonal favourites kept separate from Nepal&apos;s highest-volume national routes.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredRegional.map((item) => (
              <PopularCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {filteredTours.length === 0 &&
        filteredTreks.length === 0 &&
        filteredRegional.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
            <h3 className="font-serif text-xl font-bold text-[#0f1c2e]">
              No popular packages match those filters
            </h3>
            <p className="text-sm text-slate-600">
              Try resetting your duration, difficulty, or season filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full bg-[#0f524a] text-white px-5 py-2.5 text-xs font-bold cursor-pointer"
            >
              Show All Popular Packages
            </button>
          </div>
        )}

      {/* 4. Explore by Province Connector */}
      {data.provinces.length > 0 && (
        <section className="rounded-2xl border border-[#0f766e]/20 bg-[#f6fbfa] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
                <Compass className="h-3.5 w-3.5" />
                Complete Regional Catalogue
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
                Explore All 7 Provinces of Nepal
              </h2>
            </div>
            <Link
              href="/#explore-by-province"
              className="text-xs font-bold text-[#0f766e] hover:underline"
            >
              Province selector &rarr;
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
            {data.provinces.map((p) => (
              <Link
                key={p.slug}
                href={`/provinces/${p.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-[#0f766e] hover:shadow-xs transition-all"
              >
                <strong className="block text-xs font-extrabold text-[#0f1c2e]">
                  {p.shortLabel}
                </strong>
                <span className="text-[11px] text-slate-500">
                  {p.routeCount} route{p.routeCount === 1 ? "" : "s"}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Transparent Research Note */}
      <footer className="border-t border-slate-200 pt-6 text-[11px] text-slate-500 leading-relaxed space-y-1">
        <p className="font-semibold text-slate-700">
          Research Basis &amp; Transparency Note
        </p>
        <p>
          Featured ordering combines official destination evidence from the Ministry of Culture, Tourism and Civil Aviation (<em>Nepal Tourism Statistics 2025</em>), Nepal Tourism Board, TAAN established itineraries, Annapurna Conservation Area (FY 2025/26), Chitwan National Park (FY 2025/26), and Lumbini Development Trust (2025). This merchandising curation reflects regional visitation and established route appeal rather than a single nationwide package-sales ranking.
        </p>
      </footer>
    </div>
  );
}
