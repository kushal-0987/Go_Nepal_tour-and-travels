"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { TripDTO } from "@/backend/lib/types";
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

    // Find next unused photo from UNIQUE_PHOTO_POOL
    let assigned: string | undefined;
    while (poolCursor < UNIQUE_PHOTO_POOL.length) {
      const nextImg = UNIQUE_PHOTO_POOL[poolCursor++];
      if (!used.has(nextImg)) {
        assigned = nextImg;
        break;
      }
    }
    const finalImg =
      assigned ||
      UNIQUE_PHOTO_POOL[poolCursor % UNIQUE_PHOTO_POOL.length];
    used.add(finalImg);
    map.set(trip.slug, finalImg);
  }
  return map;
}

interface TierSectionProps {
  id: string;
  label: string;
  trips: TripDTO[];
  imageMap: Map<string, string>;
  initialCount?: number;
}

function TierSection({
  id,
  label,
  trips,
  imageMap,
  initialCount = 6,
}: TierSectionProps) {
  const [expanded, setExpanded] = useState(false);
  if (trips.length === 0) return null;

  const visible = expanded ? trips : trips.slice(0, initialCount);
  const remaining = trips.length - initialCount;

  return (
    <section id={id} className="space-y-6">
      <div className="flex items-baseline justify-between gap-4 border-b border-slate-200/80 pb-2.5">
        <h2 className="text-sm font-extrabold uppercase tracking-[0.14em] text-[#0f1c2e]">
          {label}
          <span className="ml-2 text-xs font-bold text-[#d97724]">
            ({trips.length})
          </span>
        </h2>
      </div>

      <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((trip) => (
          <PublicTrekGridCard
            key={trip.slug}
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
            className="inline-flex items-center gap-2 rounded-full border border-[#0f766e]/35 bg-white hover:bg-[#0f766e] text-[#0f766e] hover:text-white px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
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
}: {
  trips: TripDTO[];
}) {
  // Filter to strictly unique images across every single trip on /destinations
  const imageMap = useMemo(() => assignUniqueImages(trips), [trips]);

  // Separate trekking packages cleanly into Popular, Moderate, and Challenging
  const { popularTrips, moderateTrips, challengingTrips } = useMemo(() => {
    const popular: TripDTO[] = [];
    const moderate: TripDTO[] = [];
    const challenging: TripDTO[] = [];

    for (const t of trips) {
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
  }, [trips]);

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-12 space-y-16">
      {/* 1. Popular */}
      <TierSection
        id="popular-treks"
        label="Popular"
        trips={popularTrips}
        imageMap={imageMap}
        initialCount={6}
      />

      {/* 2. Moderate */}
      <TierSection
        id="moderate-treks"
        label="Moderate"
        trips={moderateTrips}
        imageMap={imageMap}
        initialCount={6}
      />

      {/* 3. Challenging */}
      <TierSection
        id="challenging-treks"
        label="Challenging"
        trips={challengingTrips}
        imageMap={imageMap}
        initialCount={6}
      />

      {/* Want to Explore Nepal Tour Packages? */}
      <section className="border-t border-slate-200/80 pt-12 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#d97724]">
            Cultural, Heritage &amp; Pilgrimage
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0f1c2e]">
            Want to explore Nepal Tour packages?
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Discover Kailash Mansarovar Yatra (KKR, KHK, LKH, LKJ), Pokhara &amp; Sarangkot, Bardiya Tiger Safari, Kathmandu UNESCO tours, and helicopter day trips.
          </p>
        </div>
        <Link
          href="/destinations/category/tours"
          className="inline-flex items-center gap-2 rounded-full bg-[#0f766e] hover:bg-[#115e59] px-7 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white transition-colors whitespace-nowrap"
        >
          Explore Nepal Tours &rarr;
        </Link>
      </section>

      {/* Compare Treks Section */}
      <section className="border-t border-slate-200/80 pt-12 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
            Decide With Confidence
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0f1c2e]">
            Compare Treks Side-by-Side
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Not sure between Everest Base Camp, Annapurna Base Camp, Manaslu, or Langtang? Compare duration, max elevation, difficulty, permits, and cost side-by-side.
          </p>
        </div>
        <Link
          href="/compare"
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#0f1c2e] text-[#0f1c2e] hover:bg-[#0f1c2e] hover:text-white px-7 py-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          &#8644; Compare Treks &rarr;
        </Link>
      </section>
    </div>
  );
}
