"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type {
  DestinationRegionDTO,
  TripCategoryDTO,
  TripDTO,
} from "@/backend/lib/types";
import PublicTrekGridCard from "@/frontend/components/public/PublicTrekGridCard";

// Curated unique image pool to guarantee zero duplicate photos across cards on /destinations
const UNIQUE_PHOTO_POOL = [
  "/assets/everest_ebc.jpg",
  "/assets/annapurna_abc.jpg",
  "/assets/manaslu.jpg",
  "/assets/langtang.jpg",
  "/assets/trek-annapurna.jpg",
  "/assets/trek-langtang.jpg",
  "/assets/trek-manaslu.jpg",
  "/assets/luxury-everest.jpg",
  "/assets/luxury-mustang.jpg",
  "/assets/manaslu-private.jpg",
  "/assets/mustang-vip.jpg",
  "/assets/annapurna-luxury-resort.jpg",
  "/assets/annapurna-luxury-lodge.jpg",
  "/assets/lodge-annapurna.jpg",
  "/assets/heli-everest.jpg",
  "/assets/hero-slide-1.jpg",
  "/assets/hero-slide-2.jpg",
  "/assets/hero-slide-3.jpg",
  "/assets/lukla-airport.jpg",
  "/assets/pokhara-phewa-upright.jpg",
  "/assets/tour-heritage-lakes.jpg",
  "/assets/tour-bardiya-safari.jpg",
  "/assets/tour-ebc-heli.jpg",
  "/assets/tour-ktm-heritage-day.jpg",
  "/assets/tour-ktm-valley-heritage.jpg",
  "/assets/everest_ebc_hero.jpg",
  "/assets/annapurna_abc_hero.jpg",
  "/assets/luxury-manaslu.jpg",
  "/assets/nepal-culture.jpg",
  "/assets/kathmandu_culture.jpg",
  "/assets/stupa-boudhanath.jpg",
  "/images/trips/gokyo.jpg",
  "/images/trips/kanchenjunga.jpg",
  "/images/trips/gosainkunda.jpg",
  "/images/trips/peak.jpg",
  "/images/trips/tibet.jpg",
  "/images/trips/bhutan.jpg",
  "/images/trips/everest.jpg",
  "/images/trips/annapurna.jpg",
  "/images/trips/manaslu.jpg",
  "/images/trips/langtang.jpg",
  "/images/trips/mustang.jpg",
  "/images/trips/hero-ama-dablam.jpg",
  "/images/trips/foothills.jpg",
  "/images/trips/safari.jpg",
  "/images/trips/helicopter.jpg",
  "/images/trips/kathmandu.jpg",
];

function assignUniqueImages(trips: TripDTO[]): Map<string, string> {
  const used = new Set<string>();
  const map = new Map<string, string>();
  let poolCursor = 0;

  for (const trip of trips) {
    const candidate = trip.image?.trim();
    if (candidate && !used.has(candidate)) {
      used.add(candidate);
      map.set(trip.slug, candidate);
      continue;
    }

    let assigned: string | undefined;
    while (poolCursor < UNIQUE_PHOTO_POOL.length) {
      const nextImg = UNIQUE_PHOTO_POOL[poolCursor++];
      if (!used.has(nextImg)) {
        assigned = nextImg;
        break;
      }
    }
    const finalImg =
      assigned || UNIQUE_PHOTO_POOL[poolCursor % UNIQUE_PHOTO_POOL.length];
    used.add(finalImg);
    map.set(trip.slug, finalImg);
  }
  return map;
}

const TREK_CATS = new Set(["trekking", "short-trek", "peak-climbing", "expeditions"]);

function isTrekkingPackage(t: TripDTO): boolean {
  if (t.categories.some((c) => TREK_CATS.has(c.toLowerCase()))) return true;
  if (/\btrek\b|\bexpedition\b|\bpeak climbing\b/i.test(t.name)) return true;
  return false;
}

interface TierSectionProps {
  id: string;
  label: string;
  trips: TripDTO[];
  imageMap: Map<string, string>;
  isMobile: boolean;
  desktopInitial?: number;
  mobileInitial?: number;
  highlight?: boolean;
  onClearFilter?: () => void;
}

function TierSection({
  id,
  label,
  trips,
  imageMap,
  isMobile,
  desktopInitial = 6,
  mobileInitial = 4,
  highlight = false,
  onClearFilter,
}: TierSectionProps) {
  const [expanded, setExpanded] = useState(false);
  if (trips.length === 0) return null;

  const initialCount = isMobile ? mobileInitial : desktopInitial;
  const visible = expanded ? trips : trips.slice(0, initialCount);
  const remaining = Math.max(0, trips.length - initialCount);

  return (
    <section
      id={id}
      className={`scroll-mt-24 space-y-5 sm:space-y-6${
        highlight
          ? " rounded-2xl border border-[#0f766e]/20 bg-[#f6fbfa] p-4 sm:p-6"
          : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-2.5">
        <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-[0.12em] text-[#0f1c2e]">
          {label}
          <span className="ml-2 text-xs font-bold text-[#d97724]">
            ({trips.length})
          </span>
        </h2>
        {onClearFilter && (
          <button
            type="button"
            onClick={onClearFilter}
            className="text-xs font-bold text-[#0f766e] hover:underline cursor-pointer"
          >
            Show All Treks &times;
          </button>
        )}
      </div>

      <div className="grid gap-x-6 gap-y-8 sm:gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((trip) => (
          <PublicTrekGridCard
            key={`${id}-${trip.slug}`}
            trip={trip}
            overrideImage={imageMap.get(trip.slug)}
          />
        ))}
      </div>

      {remaining > 0 && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-[#0f766e]/35 bg-white hover:bg-[#0f766e] text-[#0f766e] hover:text-white px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
          >
            {expanded ? "Show Less" : `See More ${label} (${remaining} more)`}
            <span>{expanded ? "↑" : "↓"}</span>
          </button>
        </div>
      )}
    </section>
  );
}

export default function DestinationsCatalogClient({
  trips,
  regions = [],
  categories = [],
}: {
  trips: TripDTO[];
  regions?: DestinationRegionDTO[];
  categories?: TripCategoryDTO[];
}) {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const resultsTopRef = useRef<HTMLDivElement | null>(null);

  // Detect mobile viewport cleanly for mobile-first "See More" counts (4 mobile / 6 desktop)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    const t = window.setTimeout(update, 0);
    mq.addEventListener("change", update);
    return () => {
      window.clearTimeout(t);
      mq.removeEventListener("change", update);
    };
  }, []);

  // Restore ?region=... or ?category=... on load/refresh without page jump
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const params = new URLSearchParams(window.location.search);
        const reg = params.get("region");
        const cat = params.get("category");
        if (reg && regions.some((r) => r.slug === reg)) {
          setSelectedRegion(reg);
        } else if (cat && categories.some((c) => c.slug === cat)) {
          setSelectedCategory(cat);
        }
      } catch {
        // ignore URL errors
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [regions, categories]);

  // All trekking packages (excluding pure city/cultural/wildlife tours)
  const trekkingTrips = useMemo(() => {
    const onlyTreks = trips.filter(isTrekkingPackage);
    return onlyTreks.length > 0 ? onlyTreks : trips;
  }, [trips]);

  // Strict unique photo assignment across cards
  const imageMap = useMemo(() => assignUniqueImages(trips), [trips]);

  // Visible category filter pills (only trekking-related categories on this page)
  const trekCategoryPills = useMemo(
    () =>
      categories.filter((c) =>
        TREK_CATS.has(c.slug.toLowerCase()),
      ),
    [categories],
  );

  // Active region or category filtered treks (shown FIRST when selected!)
  const activeRegionObj = useMemo(
    () =>
      selectedRegion
        ? regions.find((r) => r.slug === selectedRegion) ?? null
        : null,
    [selectedRegion, regions],
  );
  const activeCategoryObj = useMemo(
    () =>
      selectedCategory
        ? categories.find((c) => c.slug === selectedCategory) ?? null
        : null,
    [selectedCategory, categories],
  );

  const filteredTopTrips = useMemo(() => {
    if (selectedRegion) {
      return trips.filter(
        (t) => (t.region || "").toLowerCase() === selectedRegion.toLowerCase(),
      );
    }
    if (selectedCategory) {
      return trips.filter((t) =>
        t.categories.some(
          (c) => c.toLowerCase() === selectedCategory.toLowerCase(),
        ),
      );
    }
    return [];
  }, [trips, selectedRegion, selectedCategory]);

  // Group all trekking packages into Popular / Moderate / Challenging Treks in Nepal
  const { popularTrips, moderateTrips, challengingTrips } = useMemo(() => {
    const popular: TripDTO[] = [];
    const moderate: TripDTO[] = [];
    const challenging: TripDTO[] = [];

    for (const t of trekkingTrips) {
      const diff = (t.difficulty || "").toLowerCase();
      if (t.isFeatured && popular.length < 12) {
        popular.push(t);
      } else if (
        diff.includes("challenging") ||
        diff.includes("strenuous") ||
        diff.includes("extreme")
      ) {
        challenging.push(t);
      } else {
        moderate.push(t);
      }
    }

    return {
      popularTrips: popular,
      moderateTrips: moderate,
      challengingTrips: challenging,
    };
  }, [trekkingTrips]);

  function selectRegionInPlace(slug: string | null) {
    setSelectedRegion(slug);
    setSelectedCategory(null);
    try {
      const url = new URL(window.location.href);
      if (slug) {
        url.searchParams.set("region", slug);
      } else {
        url.searchParams.delete("region");
      }
      url.searchParams.delete("category");
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // ignore history errors
    }
    if (slug && resultsTopRef.current) {
      window.setTimeout(() => {
        resultsTopRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 40);
    }
  }

  function selectCategoryInPlace(slug: string | null) {
    setSelectedCategory(slug);
    setSelectedRegion(null);
    try {
      const url = new URL(window.location.href);
      if (slug) {
        url.searchParams.set("category", slug);
      } else {
        url.searchParams.delete("category");
      }
      url.searchParams.delete("region");
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // ignore history errors
    }
    if (slug && resultsTopRef.current) {
      window.setTimeout(() => {
        resultsTopRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 40);
    }
  }

  const clearAllFilters = () => {
    setSelectedRegion(null);
    setSelectedCategory(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("region");
      url.searchParams.delete("category");
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Hero + In-Place Region & Trek Category Filters (never leaves page) */}
      <section className="bg-white border-b border-slate-200/80 py-10 sm:py-14 px-4 sm:px-6">
        <div className="mx-auto max-w-[1320px] text-center space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.16em] text-[#d97724]">
            Himalayan Regions &amp; Expeditions
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#0f1c2e]">
            Explore Nepal Trekking Packages
          </h1>
          <p className="mx-auto max-w-2xl text-xs sm:text-sm text-slate-600 leading-relaxed">
            Every route is operated directly from our Kathmandu headquarters with
            licensed local Sherpa leaders, acclimatization rest days, and
            transparent pricing.
          </p>

          {/* In-Place Interactive Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 pt-3">
            <button
              type="button"
              onClick={clearAllFilters}
              className={`min-h-[38px] rounded-full border px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                !selectedRegion && !selectedCategory
                  ? "border-[#0f524a] bg-[#0f524a] text-white shadow-xs"
                  : "border-slate-200 bg-[#f4f7f9] text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e]"
              }`}
            >
              All Treks ({trekkingTrips.length})
            </button>

            {regions.map((region) => {
              const isActive = selectedRegion === region.slug;
              return (
                <button
                  key={region.slug}
                  type="button"
                  onClick={() =>
                    selectRegionInPlace(isActive ? null : region.slug)
                  }
                  className={`min-h-[38px] rounded-full border px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#0f524a] bg-[#0f524a] text-white shadow-xs"
                      : "border-slate-200 bg-[#f4f7f9] text-[#0f1c2e] hover:bg-[#0f766e] hover:text-white hover:border-[#0f766e]"
                  }`}
                >
                  {region.name}
                </button>
              );
            })}

            {trekCategoryPills.map((cat) => {
              const isActive = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() =>
                    selectCategoryInPlace(isActive ? null : cat.slug)
                  }
                  className={`min-h-[38px] rounded-full border px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#0f766e] bg-[#0f766e] text-white shadow-xs"
                      : "border-[#0f766e]/25 bg-[#eaf2f4] text-[#115e59] hover:bg-[#0f766e] hover:text-white"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div
        ref={resultsTopRef}
        className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 sm:py-12 space-y-12 sm:space-y-16 scroll-mt-20"
      >
        {/* Selected Region or Category Results Shown FIRST */}
        {(activeRegionObj || activeCategoryObj) && (
          <TierSection
            key={activeRegionObj?.slug || activeCategoryObj?.slug}
            id="filtered-region-treks"
            label={
              activeRegionObj
                ? `All Treks in ${activeRegionObj.name}`
                : `${activeCategoryObj?.name ?? "Filtered"} in Nepal`
            }
            trips={filteredTopTrips}
            imageMap={imageMap}
            isMobile={isMobile}
            desktopInitial={9}
            mobileInitial={4}
            highlight={true}
            onClearFilter={clearAllFilters}
          />
        )}

        {/* 1. Popular Treks in Nepal */}
        <TierSection
          id="popular-treks"
          label="Popular Treks in Nepal"
          trips={popularTrips}
          imageMap={imageMap}
          isMobile={isMobile}
          desktopInitial={6}
          mobileInitial={4}
        />

        {/* 2. Moderate Treks in Nepal */}
        <TierSection
          id="moderate-treks"
          label="Moderate Treks in Nepal"
          trips={moderateTrips}
          imageMap={imageMap}
          isMobile={isMobile}
          desktopInitial={6}
          mobileInitial={4}
        />

        {/* 3. Challenging Treks in Nepal */}
        <TierSection
          id="challenging-treks"
          label="Challenging Treks in Nepal"
          trips={challengingTrips}
          imageMap={imageMap}
          isMobile={isMobile}
          desktopInitial={6}
          mobileInitial={4}
        />

        {/* Want to Explore Nepal Tour Packages? */}
        <section className="border-t border-slate-200/80 pt-10 sm:pt-12 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#d97724]">
              Cultural, Heritage &amp; Pilgrimage
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#0f1c2e]">
              Want to explore Nepal Tour packages?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Discover province-wise tours, Pathibhara, Kalinchowk, Janakpur,
              Lumbini, Rara by Air, Bardiya &amp; Chitwan safaris, and
              helicopter day trips.
            </p>
          </div>
          <Link
            href="/destinations/category/tours"
            className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 rounded-full bg-[#0f766e] hover:bg-[#115e59] px-7 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white transition-colors whitespace-nowrap"
          >
            Explore Nepal Tours &rarr;
          </Link>
        </section>

        {/* Compare Treks Section */}
        <section className="border-t border-slate-200/80 pt-10 sm:pt-12 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
              Decide With Confidence
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#0f1c2e]">
              Compare Treks Side-by-Side
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Not sure between Everest Base Camp, Annapurna Base Camp, Manaslu,
              or Langtang? Compare duration, max elevation, difficulty, permits,
              and cost side-by-side.
            </p>
          </div>
          <Link
            href="/compare"
            className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0f1c2e] text-[#0f1c2e] hover:bg-[#0f1c2e] hover:text-white px-7 py-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-colors whitespace-nowrap"
          >
            &#8644; Compare Treks &rarr;
          </Link>
        </section>
      </div>
    </>
  );
}
