import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Clock, Globe, MapPin, Mountain } from "lucide-react";
import "@/frontend/styles/go-nepal.css";
import { getDestinationTaxonomy, getPublishedTrips } from "@/backend/lib/data";
import {
  getCollectionPageData,
  getNavCollections,
  type CollectionTripCardDTO,
} from "@/backend/lib/collections";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import DestinationsCatalogClient from "@/frontend/components/public/DestinationsCatalogClient";

export const metadata: Metadata = {
  title: "Destinations | Nepal, India, Tibet, Kailash & Bhutan | Go Nepal",
  description:
    "Explore verified tours and trekking destinations across Nepal, India, Tibet Autonomous Region, Mount Kailash, and Bhutan.",
};

function MiniTripCard({
  trip,
  fallbackHref,
}: {
  trip: {
    id: string;
    slug: string;
    name: string;
    area: string;
    image: string;
    days: number;
    maxAltitude: number;
    altitudeApplies?: boolean;
    isPublished?: boolean;
    priceUsd?: number | null;
    priceConfirmed?: boolean;
  };
  fallbackHref: string;
}) {
  const isPublished = trip.isPublished !== false;
  const href = isPublished ? `/destinations/${trip.slug}` : fallbackHref;
  const showPrice =
    isPublished &&
    trip.priceConfirmed !== false &&
    typeof trip.priceUsd === "number" &&
    trip.priceUsd > 0;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all hover:border-[#0f766e]/40 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={trip.image}
          alt={trip.name}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        {!isPublished && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
            Proposed
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#0f766e]">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{trip.area}</span>
        </div>
        <h3 className="mt-1 font-serif text-base font-bold leading-snug text-[#0f1c2e] group-hover:text-[#0f766e] transition-colors line-clamp-2">
          {trip.name}
        </h3>
        <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-slate-100 text-[11.5px] font-semibold text-slate-600">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#0f766e]" />
              {trip.days} {trip.days === 1 ? "Day" : "Days"}
            </span>
            {trip.altitudeApplies !== false && trip.maxAltitude > 0 && (
              <span className="inline-flex items-center gap-1">
                <Mountain className="h-3 w-3 text-[#0f766e]" />
                {trip.maxAltitude.toLocaleString("en-US")} m
              </span>
            )}
          </div>
          <span className="text-[#0f5c52] font-bold">
            {showPrice ? `$${trip.priceUsd!.toLocaleString("en-US")}` : "Explore →"}
          </span>
        </div>
      </div>
    </Link>
  );
}

function collectionItems(
  col: { publishedTrips: CollectionTripCardDTO[]; draftTrips: CollectionTripCardDTO[] } | null,
  limit = 4,
): CollectionTripCardDTO[] {
  if (!col) return [];
  return [...col.publishedTrips, ...col.draftTrips].slice(0, limit);
}

const SUB_LABELS: Record<string, string> = {
  nepal: "Tours & Treks",
  india: "Cultural & Pilgrimage Tours",
  tibet: "Cultural & Himalayan Tours",
  kailash: "Pilgrimage Tours",
};

async function DestinationsOverview() {
  const [taxonomy, trips, navCollections, nepalCol, indiaCol, tibetCol, kailashCol] =
    await Promise.all([
      getDestinationTaxonomy(),
      getPublishedTrips(),
      getNavCollections(),
      getCollectionPageData("nepal"),
      getCollectionPageData("india"),
      getCollectionPageData("tibet"),
      getCollectionPageData("kailash"),
    ]);

  const nepalPopular = collectionItems(nepalCol, 4);
  const indiaPopular = collectionItems(indiaCol, 4);
  const tibetPopular = collectionItems(tibetCol, 4);
  const kailashPopular = collectionItems(kailashCol, 4);
  const bhutanTrips = trips.filter((t) => t.country.toLowerCase() === "bhutan");

  return (
    <div className="space-y-12 pb-6">
      {/* TOP: 4 Major Destinations (matches navbar mega-menu) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-10 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">
                Explore by Country &amp; Collection
              </span>
              <span className="hidden sm:inline-block h-px w-20 bg-[#0f5c52]/25" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0f1c2e]">
              Destinations Across the Himalayas &amp; Beyond
            </h1>
          </div>
          <Link
            href="#all-packages-catalog"
            className="text-xs font-bold text-[#0f5c52] hover:underline"
          >
            Browse all packages ↓
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {navCollections.map((col) => (
            <div
              key={col.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all hover:border-[#0f5c52]/35 hover:shadow-md"
            >
              <Link
                href={`/tours/${col.slug}`}
                className="block aspect-[16/10] overflow-hidden bg-slate-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={col.navImage}
                  alt={col.title}
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4 sm:p-5 gap-1.5">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/tours/${col.slug}`}
                    className="font-serif text-2xl font-bold text-[#0b3b34] hover:text-[#0f766e] leading-none"
                  >
                    {col.shortLabel.toUpperCase()}
                  </Link>
                  {col.slug === "nepal" && (
                    <span className="rounded-full bg-[#d9f0e8] px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-[#0f5c52]">
                      01 DESTINATION
                    </span>
                  )}
                </div>
                <p className="font-serif text-sm font-bold text-[#0f1c2e]">
                  {SUB_LABELS[col.slug] ?? col.title}
                </p>
                <p className="line-clamp-2 text-xs text-slate-600 leading-relaxed">
                  {col.description}
                </p>
                <Link
                  href={`/tours/${col.slug}`}
                  className="mt-auto pt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0f5c52] hover:underline"
                >
                  Explore {col.shortLabel} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Destinations in Nepal */}
      {nepalPopular.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">
                7 Official Provinces &bull; Treks, Tours &amp; Safaris
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                Popular Destinations in Nepal
              </h2>
            </div>
            <Link
              href="/tours/nepal"
              className="text-xs font-bold text-[#0f5c52] hover:underline"
            >
              View all Nepal Tours →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {nepalPopular.map((t) => (
              <MiniTripCard key={t.id} trip={t} fallbackHref="/tours/nepal" />
            ))}
          </div>
        </section>
      )}

      {/* Popular Destinations in India */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">
              Delhi &bull; Haryana &bull; Rajasthan &bull; Uttar Pradesh
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
              Popular Destinations in India
            </h2>
          </div>
          <Link
            href="/tours/india"
            className="text-xs font-bold text-[#0f5c52] hover:underline"
          >
            View all India Tours →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {indiaPopular.map((t) => (
            <MiniTripCard key={t.id} trip={t} fallbackHref="/tours/india" />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200/70 bg-[#e8f3ef]/70 px-4 py-3 text-xs text-slate-700">
          <Globe className="h-4 w-4 text-[#0f5c52] shrink-0" />
          <span className="font-semibold text-[#0f1c2e]">
            Also available on custom enquiry:
          </span>
          {[
            "Char Dham Yatra (Uttarakhand)",
            "Agra & Taj Mahal",
            "Prayagraj Sangam",
            "Sarnath",
          ].map((label) => (
            <Link
              key={label}
              href="/tours/india#enquiry-cta"
              className="rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 font-semibold text-[#0f5c52] hover:bg-[#0f5c52] hover:text-white transition-colors"
            >
              {label}
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Destinations in Tibet */}
      {tibetPopular.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">
                Tibet Autonomous Region &bull; China
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                Popular Destinations in Tibet
              </h2>
            </div>
            <Link
              href="/tours/tibet"
              className="text-xs font-bold text-[#0f5c52] hover:underline"
            >
              View all Tibet Tours →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tibetPopular.map((t) => (
              <MiniTripCard key={t.id} trip={t} fallbackHref="/tours/tibet" />
            ))}
          </div>
        </section>
      )}

      {/* Popular Destinations in Kailash */}
      {kailashPopular.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">
                Ngari Prefecture &bull; Tibet, China
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                Popular Destinations in Kailash
              </h2>
            </div>
            <Link
              href="/tours/kailash"
              className="text-xs font-bold text-[#0f5c52] hover:underline"
            >
              View all Kailash Tours →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {kailashPopular.map((t) => (
              <MiniTripCard key={t.id} trip={t} fallbackHref="/tours/kailash" />
            ))}
          </div>
        </section>
      )}

      {/* Popular Destinations in Bhutan */}
      {bhutanTrips.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">
                Kingdom of Bhutan &bull; Paro &amp; Thimphu
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                Popular Destinations in Bhutan
              </h2>
            </div>
            <Link
              href="/destinations/country/bhutan"
              className="text-xs font-bold text-[#0f5c52] hover:underline"
            >
              View all Bhutan Tours →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bhutanTrips.map((t) => (
              <MiniTripCard
                key={t.id}
                trip={{
                  id: t.id,
                  slug: t.slug,
                  name: t.name,
                  area: t.area,
                  image: t.image,
                  days: t.days,
                  maxAltitude: t.maxAltitude,
                  priceUsd: t.priceUsd,
                  isPublished: true,
                  priceConfirmed: true,
                }}
                fallbackHref="/destinations/country/bhutan"
              />
            ))}
          </div>
        </section>
      )}

      {/* Existing Full Interactive Catalog */}
      <div id="all-packages-catalog" className="scroll-mt-24 border-t border-slate-200 pt-6">
        <DestinationsCatalogClient
          trips={trips}
          regions={taxonomy.regions}
          categories={taxonomy.categories}
        />
      </div>
    </div>
  );
}

export default function DestinationsPage() {
  return (
    <PublicSubpageShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1280px] px-4 py-16 text-center text-sm text-slate-500">
            Loading destinations...
          </div>
        }
      >
        <DestinationsOverview />
      </Suspense>
    </PublicSubpageShell>
  );
}
