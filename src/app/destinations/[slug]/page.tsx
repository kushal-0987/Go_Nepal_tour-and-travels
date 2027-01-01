import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getRelatedTrips, getTripBySlug } from "@/backend/lib/data";
import { getAdminSession } from "@/backend/lib/auth/session";
import {
  getAdminPreviewTripProvinceExtras,
  getPublishedTripProvinceExtras,
  getTripBySlugForAdminPreview,
} from "@/backend/lib/provinces";
import { sanitizeRichHtml } from "@/backend/lib/html-sanitize";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  getSiteUrl,
} from "@/backend/lib/seo";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import PublicTrekGridCard, {
  resolveDisplayUsd,
} from "@/frontend/components/public/PublicTrekGridCard";
import TripBookingFormClient from "@/frontend/components/public/TripBookingFormClient";
import TripSectionNavClient from "@/frontend/components/public/TripSectionNavClient";
import TripFaqAccordionClient from "@/frontend/components/public/TripFaqAccordionClient";
import TripItineraryAccordionClient from "@/frontend/components/public/TripItineraryAccordionClient";
import TripScrollRailClient from "@/frontend/components/public/TripScrollRailClient";
import TripRouteStopsMapClient from "@/frontend/components/public/TripRouteStopsMapClient";
import DestinationLocationCard from "@/frontend/components/public/DestinationLocationCard";
import TripAccommodationOptions from "@/frontend/components/public/TripAccommodationOptions";
import { getTripAccommodationStops } from "@/backend/lib/hotels/queries";

export const instant = false;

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

function resolveHdTripHero(trip: {
  slug: string;
  region?: string | null;
  country?: string | null;
  image?: string | null;
  categories?: string[];
}): string {
  // Always honor destination-specific verified province or tour photography first
  if (
    trip.image &&
    (trip.image.startsWith("/images/provinces/") ||
      trip.image.startsWith("/images/tours/") ||
      trip.image.startsWith("/assets/")) &&
    !trip.image.includes("trip-detail-hero-bg")
  ) {
    return trip.image;
  }
  const s = trip.slug.toLowerCase();
  // Exact ultra-HD match by route slug first (all 1600px–2560px wide)
  if (s.includes("ama-dablam")) return "/images/trips/hero-ama-dablam.jpg";
  if (s.includes("helicopter")) return "/images/trips/helicopter.jpg";
  if (s.includes("everest-base-camp")) return "/assets/everest_ebc_hero.jpg";
  if (s.includes("gokyo") || s.includes("renjo-la") || s.includes("three-high-passes")) {
    return "/images/trips/gokyo.jpg";
  }
  if (s.includes("annapurna-base-camp")) return "/assets/annapurna_abc_hero.jpg";
  if (s.includes("annapurna-circuit") || s.includes("mardi") || s.includes("poon-hill")) {
    return "/assets/hero-slide-2.jpg";
  }
  if (s.includes("tilicho") || s.includes("gosainkunda")) {
    return "/images/trips/gosainkunda.jpg";
  }
  if (s.includes("mustang") || s.includes("jomsom") || s.includes("mesokanto")) {
    return "/images/trips/mustang.jpg";
  }
  if (s.includes("manaslu") || s.includes("tsum")) return "/assets/manaslu.jpg";
  if (s.includes("langtang") || s.includes("ganesh")) return "/assets/langtang.jpg";
  if (s.includes("kanchenjunga")) return "/images/trips/kanchenjunga.jpg";
  if (s.includes("safari") || s.includes("bardia") || s.includes("chitwan")) {
    return "/images/trips/safari.jpg";
  }
  if (s.includes("kathmandu") || s.includes("nagarkot")) {
    return "/images/trips/kathmandu.jpg";
  }
  if (s.includes("bhutan") || s.includes("druk")) return "/images/trips/bhutan.jpg";
  if (s.includes("tibet") || s.includes("lhasa") || s.includes("kailash")) {
    return "/images/trips/tibet.jpg";
  }
  if (s.includes("peak") || s.includes("climbing") || s.includes("himlung") || s.includes("baruntse")) {
    return "/images/trips/peak.jpg";
  }
  if (trip.image && !trip.image.includes("trip-detail-hero-bg")) return trip.image;
  return "/assets/hero-slide-1.jpg";
}

function renderModernNumbers(text: string) {
  return text.split(/(\d[\d,./]*)/g).map((part, idx) =>
    /^\d/.test(part) ? (
      <span
        key={idx}
        className="font-sans font-bold tracking-tight tabular-nums text-[0.88em]"
      >
        {part}
      </span>
    ) : (
      part
    )
  );
}

function formatSeasons(months: number[]): string {
  if (!months || months.length === 0 || months.length >= 10) {
    return "Year-round";
  }
  return months
    .slice()
    .sort((a, b) => a - b)
    .map((m) => MONTH_NAMES[m - 1] ?? "")
    .filter(Boolean)
    .join(", ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) return { title: "Package Not Found" };
  const title = trip.metaTitle || `${trip.name} (${trip.days} Days)`;
  const description =
    trip.metaDescription || trip.tagline || trip.overview.slice(0, 160);
  const canonical = `https://gonepaltravels.com/destinations/${trip.slug}`;
  const ogImg = trip.ogImage || trip.image;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      images: ogImg ? [{ url: ogImg, alt: trip.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImg ? [ogImg] : undefined,
    },
  };
}

export default async function TripDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  await connection();
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  const wantsAdminPreview = resolvedSearch?.preview === "1";
  const adminSession = wantsAdminPreview ? await getAdminSession() : null;
  const isAdminPreview = Boolean(adminSession && adminSession.mfaVerified);

  const trip =
    (await getTripBySlug(slug)) ??
    (isAdminPreview ? await getTripBySlugForAdminPreview(slug) : null);
  if (!trip) notFound();

  const extras = isAdminPreview
    ? await getAdminPreviewTripProvinceExtras(slug)
    : await getPublishedTripProvinceExtras(slug);

  const accommodationStops = await getTripAccommodationStops(slug);

  const showPrice =
    extras ? extras.priceConfirmed && trip.price > 0 : trip.price > 0;
  const showAltitude =
    extras ? extras.altitudeApplies && trip.maxAltitude > 0 : trip.maxAltitude > 0;
  const showDifficulty = extras ? extras.difficultyApproved : true;
  const durationLabel =
    trip.days === 1
      ? "1 Day"
      : extras?.durationNights && extras.durationNights > 0
      ? `${extras.durationNights}N / ${trip.days}D`
      : `${trip.days} ${trip.days === 1 ? "Day" : "Days"}`;

  const related = await getRelatedTrips(
    trip.slug,
    trip.region,
    trip.categories,
    3
  );
  const usdPrice = showPrice ? resolveDisplayUsd(trip) : 0;
  const seasonLabel = formatSeasons(trip.seasonMonths);
  const galleryImages =
    trip.gallery && trip.gallery.length > 0
      ? trip.gallery
      : [trip.image || "/images/provinces/image-pending-verification.svg"];

  const heroImageSrc =
    extras && !extras.imageVerified
      ? "/images/provinces/image-pending-verification.svg"
      : resolveHdTripHero(trip);

  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Destinations", path: "/destinations" },
    { name: trip.name, path: `/destinations/${trip.slug}` },
  ]);
  const tripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: trip.name,
    description: trip.overview || trip.tagline,
    url: `${siteUrl}/destinations/${trip.slug}`,
    image: `${siteUrl}${heroImageSrc}`,
    duration: `P${Math.max(1, trip.days)}D`,
    touristType: trip.categories,
    provider: {
      "@type": "TravelAgency",
      name: "GoNepal Tours and Travel Pvt. Ltd.",
      url: siteUrl,
    },
    ...(trip.itinerary.length > 0
      ? {
          itinerary: {
            "@type": "ItemList",
            numberOfItems: trip.itinerary.length,
            itemListElement: trip.itinerary.map((day, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: `${day.day}: ${day.title}`,
              ...(day.note ? { description: day.note } : {}),
            })),
          },
        }
      : {}),
    ...(showPrice && usdPrice > 0
      ? {
          offers: {
            "@type": "Offer",
            price: usdPrice,
            priceCurrency: "USD",
            url: `${siteUrl}/destinations/${trip.slug}#book`,
          },
        }
      : {}),
  };
  const faqJsonLd =
    trip.faqs.length > 0
      ? buildFaqJsonLd(
          trip.faqs.map((f) => ({ question: f.question, answer: f.answer }))
        )
      : null;

  return (
    <PublicSubpageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tripJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      {/* Admin-only Draft Preview Banner */}
      {extras && !extras.isPublished && isAdminPreview && (
        <div className="bg-amber-50 border-b border-amber-300 px-4 py-3 text-center text-xs sm:text-sm font-semibold text-amber-950">
          Admin Draft Preview — This package is{" "}
          <span className="uppercase">{extras.workflowStage}</span>
          {extras.sourceStatus ? ` (${extras.sourceStatus.replace(/_/g, " ")})` : ""}{" "}
          and is <strong>not visible to the public</strong>.
        </div>
      )}
      {/* 1. SEAMLESS FULL-WIDTH HERO: WHITE TEXT LEFT + FULL CLEAR SUBJECT RIGHT */}
      <section className="relative min-h-[420px] sm:min-h-[460px] flex items-center overflow-hidden bg-white border-b border-slate-200/80">
        {/* Right-anchored photo panel so the ENTIRE subject (even left-of-center temples/palaces) sits crystal-clear */}
        <div className="hidden sm:block absolute inset-y-0 right-0 w-[62%] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroImageSrc}
            alt={trip.name}
            className="h-full w-full object-cover object-center"
          />
          {/* Very narrow left-edge feather (0% -> 16%) blending smoothly into white text area */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, #ffffff 0%, rgba(255,255,255,0.72) 5%, rgba(255,255,255,0.22) 11%, rgba(255,255,255,0) 16%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-6 py-8 sm:py-12">
          <div className="max-w-[500px] min-w-0">
            {/* Breadcrumb with Home Icon */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 mb-5"
            >
              <Link
                href="/"
                className="inline-flex items-center hover:text-[#0f766e] transition-colors"
                aria-label="Home"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="text-[#0f1c2e]"
                >
                  <path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z" />
                </svg>
              </Link>
              <span className="text-slate-400">&rsaquo;</span>
              <Link
                href="/destinations"
                className="hover:text-[#0f766e] transition-colors"
              >
                Destinations
              </Link>
              {trip.region && (
                <>
                  <span className="text-slate-400">&rsaquo;</span>
                  <Link
                    href={`/destinations/region/${trip.region}`}
                    className="capitalize hover:text-[#0f766e] transition-colors"
                  >
                    {trip.region} Region
                  </Link>
                </>
              )}
              <span className="text-slate-400">&rsaquo;</span>
              <span className="font-bold text-[#0f1c2e]">{trip.name}</span>
            </nav>

            {/* Pill Badge + Province Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f4f1] px-3.5 py-1.5 text-xs font-bold text-[#0f766e]">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M3 20h18L14 6l-4 7-3-4-4 11z" />
                </svg>
                {extras?.packageType || trip.badge || "Most Popular Trek"}
              </span>
              {extras?.provinceBadges.map((pb) => (
                <Link
                  key={pb.slug}
                  href={`/provinces/${pb.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#0f524a]/25 bg-white px-3 py-1 text-[11px] font-bold text-[#0f524a] hover:bg-[#e6f4f1] transition-colors"
                >
                  <span>{pb.officialName}</span>
                  {pb.relationType !== "PRIMARY" && (
                    <span className="text-[10px] opacity-75">
                      · {pb.relationType === "CROSS_PROVINCE" ? "Cross-Prov." : "Stop"}
                    </span>
                  )}
                </Link>
              ))}
            </div>

            {/* Refined Bold Display Headline (avoids duplicate "– X Days") */}
            <h1 className="font-sans text-[1.9rem] sm:text-[3.15rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#0f1c2e] break-words">
              {renderModernNumbers(
                trip.name.replace(/\s*[–—-]\s*\d+\s*Days?\s*$/i, "")
              )}{" "}
              <span className="font-semibold text-slate-500">
                &ndash; {trip.days} {trip.days === 1 ? "Day" : "Days"}
              </span>
            </h1>

            {/* Short Horizontal Accent Rule (exact reference pattern) */}
            <div className="h-[2.5px] w-14 rounded-full bg-[#0f766e]/70 my-4" />

            {/* Concise Tagline */}
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-[460px]">
              {trip.tagline}
            </p>

            {/* 3 Inline Telemetry Items with Clean Neutral Monochrome Icons */}
            <div className="mt-7 flex flex-wrap items-center gap-6 sm:gap-8">
              {showAltitude && (
                <div className="flex items-center gap-3">
                  <span className="h-11 w-11 rounded-full bg-slate-100 border border-slate-200/90 text-[#0f1c2e] grid place-items-center shrink-0">
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <path d="M3 20h18L14 6l-4 7-3-4-4 11z" />
                    </svg>
                  </span>
                  <div>
                    <strong className="block text-sm font-extrabold text-[#0f1c2e]">
                      {trip.maxAltitude.toLocaleString("en-US")} m
                    </strong>
                    <span className="block text-[11px] font-medium text-slate-500">
                      Max Altitude
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <span className="h-11 w-11 rounded-full bg-slate-100 border border-slate-200/90 text-[#0f1c2e] grid place-items-center shrink-0">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                </span>
                <div>
                  <strong className="block text-sm font-extrabold text-[#0f1c2e]">
                    {durationLabel}
                  </strong>
                  <span className="block text-[11px] font-medium text-slate-500">
                    Duration
                  </span>
                </div>
              </div>

              {showDifficulty && (
                <div className="flex items-center gap-3">
                  <span className="h-11 w-11 rounded-full bg-slate-100 border border-slate-200/90 text-[#0f1c2e] grid place-items-center shrink-0">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                    >
                      <path d="M18 20V10M12 20V4M6 20v-6" />
                    </svg>
                  </span>
                  <div>
                    <strong className="block text-sm font-extrabold text-[#0f1c2e]">
                      {trip.difficulty}
                    </strong>
                    <span className="block text-[11px] font-medium text-slate-500">
                      Difficulty
                    </span>
                  </div>
                </div>
              )}

              {!showPrice && (
                <div className="flex items-center gap-3">
                  <div>
                    <strong className="block text-sm font-extrabold text-[#0f524a]">
                      Request a quote
                    </strong>
                    <span className="block text-[11px] font-medium text-slate-500">
                      Custom Tariff
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile uncut clear photo directly beneath headline specs */}
          <div className="sm:hidden mt-6 w-full overflow-hidden rounded-2xl border border-slate-200/80 aspect-[16/10] bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroImageSrc}
              alt={trip.name}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* 2. SCROLL-SPY STICKY SECTION NAV BAR (AUTO-HIGHLIGHTS ACTIVE SECTION) */}
      <TripSectionNavClient
        tabs={[
          { id: "overview", label: "Overview" },
          ...(extras && extras.routeStops.length > 0
            ? [{ id: "route-map", label: "Route Map" }]
            : []),
          { id: "facts", label: "Trip Facts" },
          ...(trip.highlights.length > 0
            ? [{ id: "highlights", label: "Highlights" }]
            : []),
          { id: "departures", label: "Fixed Departures" },
          ...(trip.itinerary.length > 0
            ? [{ id: "itinerary", label: "Itinerary" }]
            : []),
          { id: "costing", label: "Costing" },
          { id: "included", label: "Included" },
          { id: "expenses", label: "Additional Expenses" },
          { id: "gallery", label: "Gallery" },
          { id: "meeting", label: "Meeting Details" },
          ...(trip.faqs.length > 0 ? [{ id: "faqs", label: "FAQs" }] : []),
        ]}
        compareHref={`/compare?trips=${trip.slug}`}
      />

      {/* Left-Edge Vertical Scroll Progress Rail with Section Stopping Nodes */}
      <TripScrollRailClient
        tabs={[
          { id: "overview", label: "Overview" },
          ...(extras && extras.routeStops.length > 0
            ? [{ id: "route-map", label: "Route Map" }]
            : []),
          { id: "facts", label: "Trip Facts" },
          ...(trip.highlights.length > 0
            ? [{ id: "highlights", label: "Highlights" }]
            : []),
          { id: "departures", label: "Fixed Departures" },
          ...(trip.itinerary.length > 0
            ? [{ id: "itinerary", label: "Itinerary" }]
            : []),
          { id: "costing", label: "Costing" },
          { id: "included", label: "Included" },
          { id: "expenses", label: "Additional Expenses" },
          { id: "gallery", label: "Gallery" },
          { id: "meeting", label: "Meeting Details" },
          ...(trip.faqs.length > 0 ? [{ id: "faqs", label: "FAQs" }] : []),
        ]}
      />

      {/* 3. TWO-COLUMN MAIN CONTENT + BOOK THIS TRIP SIDEBAR */}
      <section className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 py-7 sm:py-10 grid gap-8 sm:gap-10 lg:grid-cols-[minmax(0,1fr)_430px] items-start overflow-x-clip">
        <div className="min-w-0 space-y-8 sm:space-y-10">
          {/* Overview */}
          <div id="overview" className="scroll-mt-40 space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-[#fff3e8] text-[#d97724] grid place-items-center shrink-0">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 20h18L14 6l-4 7-3-4-4 11z" />
                </svg>
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                Overview
              </h2>
            </div>

            <div
              className="region-seo-prose text-sm sm:text-[15px] text-slate-700 leading-relaxed break-words overflow-x-hidden"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichHtml(
                  trip.overview.includes("<")
                    ? trip.overview
                    : `<p>${trip.overview}</p>`
                ),
              }}
            />
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              Operated directly from our Kathmandu headquarters, this{" "}
              {trip.days}-day journey begins and concludes in {trip.start} (
              {trip.end}) with a {trip.difficulty.toLowerCase()} pace reaching up
              to {trip.maxAltitude.toLocaleString("en-US")} m. Our licensed local
              team coordinates permits, logistics, safety briefings, and daily
              pacing so you can focus fully on the landscapes and culture along
              the way.
            </p>
          </div>

          {/* Sibling Route Variants Selector */}
          {extras && extras.siblingVariants.length > 0 && (
            <section
              id="route-variants"
              className="rounded-2xl border border-[#0f766e]/20 bg-[#f6fbfa] p-5 sm:p-6 space-y-3"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0f766e]">
                  Other Verified Route Variants
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0f1c2e] mt-0.5">
                  Compare Similar Journeys
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {extras.siblingVariants.map((sib) => (
                  <Link
                    key={sib.id}
                    href={
                      sib.isPublished
                        ? `/destinations/${sib.slug}`
                        : `/destinations/${sib.slug}?preview=1`
                    }
                    className="rounded-xl border border-slate-200 bg-white p-4 hover:border-[#0f766e] transition-colors block"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <strong className="text-sm font-bold text-[#0f1c2e]">
                        {sib.name}
                      </strong>
                      <span className="shrink-0 rounded-full bg-[#e6f4f1] px-2.5 py-0.5 text-[10px] font-bold text-[#0f524a]">
                        {sib.durationNights && sib.durationNights > 0
                          ? `${sib.durationNights}N / ${sib.days}D`
                          : `${sib.days}D`}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-[#0f766e]">
                      {sib.packageType} · {sib.startPoint} → {sib.endPoint}
                    </p>
                    {sib.variantDifference && (
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                        {sib.variantDifference}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Where This Destination Is Located (Per-stop geography card) */}
          <DestinationLocationCard
            tripName={trip.name}
            fallbackCountry={trip.country}
            fallbackArea={trip.area}
            startPoint={trip.start}
            endPoint={trip.end}
            stops={extras?.routeStops ?? []}
          />

          {/* Ordered Route Stops & Coordinate Pin Map */}
          {extras && (extras.routeStops.length > 0 || extras.routeSummary) && (
            <TripRouteStopsMapClient
              stops={extras.routeStops}
              routeSummary={extras.routeSummary}
              tripName={trip.name}
            />
          )}

          {/* Trip Facts — Colorful Icons, Open Layout */}
          <div
            id="facts"
            className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="h-9 w-9 rounded-xl bg-sky-100 text-sky-600 grid place-items-center">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <line x1="8" y1="6" x2="21" y2="6" />
                    <line x1="8" y1="12" x2="21" y2="12" />
                    <line x1="8" y1="18" x2="21" y2="18" />
                    <circle cx="4" cy="6" r="1" />
                    <circle cx="4" cy="12" r="1" />
                    <circle cx="4" cy="18" r="1" />
                  </svg>
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                  Trip Facts
                </h2>
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-[#d97724]">
                Quick Info at a Glance
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3.5 sm:gap-x-6 gap-y-4 sm:gap-y-5">
              {[
                {
                  label: "Destination",
                  value: trip.country.toUpperCase(),
                  iconBg: "bg-emerald-100 text-emerald-600",
                  icon: (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                    </svg>
                  ),
                },
                {
                  label: "Region",
                  value: trip.region
                    ? `${trip.region.charAt(0).toUpperCase()}${trip.region.slice(1)}`
                    : trip.area,
                  iconBg: "bg-sky-100 text-sky-600",
                  icon: (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  ),
                },
                {
                  label: "Max Altitude",
                  value: `${trip.maxAltitude.toLocaleString("en-US")} m`,
                  iconBg: "bg-indigo-100 text-indigo-600",
                  icon: (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
                    </svg>
                  ),
                },
                {
                  label: "Trek Duration",
                  value: `${trip.days} ${trip.days === 1 ? "Day" : "Days"}`,
                  iconBg: "bg-amber-100 text-amber-600",
                  icon: (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                  ),
                },
                {
                  label: "Difficulty",
                  value: trip.difficulty,
                  iconBg: "bg-rose-100 text-rose-600",
                  icon: (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <path d="M12 20V10M18 20V4M6 20v-4" />
                    </svg>
                  ),
                },
                {
                  label: "Best Season",
                  value: seasonLabel,
                  iconBg: "bg-orange-100 text-orange-600",
                  icon: (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                    </svg>
                  ),
                },
              ].map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-start gap-2.5 sm:gap-3.5 py-2 border-b border-slate-200/70 min-w-0"
                >
                  <span
                    className={`h-8 w-8 sm:h-10 sm:w-10 rounded-xl grid place-items-center shrink-0 ${fact.iconBg}`}
                  >
                    {fact.icon}
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10.5px] sm:text-[11px] font-semibold text-slate-500">
                      {fact.label}
                    </span>
                    <strong className="block text-xs sm:text-sm font-extrabold text-[#0f1c2e] mt-0.5 break-words">
                      {fact.value}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Highlights Section — Faded Orange Bullets, Open Layout */}
          {trip.highlights.length > 0 && (
            <div
              id="highlights"
              className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                  Journey Highlights
                </h2>
                <span className="rounded-full bg-[#fff3e8] border border-[#f5c79e]/70 px-3 py-1 text-xs font-bold text-[#b45309]">
                  {trip.highlights.length} Key Experiences
                </span>
              </div>
              <ul className="space-y-3 pt-1">
                {trip.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed"
                  >
                    <span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#e08b3e]/80 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Fixed Departure Dates (directly ABOVE Itinerary) */}
          <div
            id="departures"
            className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
                  Scheduled Departures &middot; {trip.start}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
                  Fixed Departure Dates
                </h2>
              </div>
              <span className="rounded-full bg-[#fff3e8] border border-[#f5c79e]/80 px-3.5 py-1 text-xs font-bold text-[#b45309]">
                Best Season: {seasonLabel}
              </span>
            </div>

            {trip.departures.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {trip.departures.slice(0, 4).map((dep) => {
                  const startFormatted = new Date(
                    dep.startDate
                  ).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });
                  const endFormatted = dep.endDate
                    ? new Date(dep.endDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : null;
                  return (
                    <div
                      key={dep.id}
                      className="border-b border-slate-200/80 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <strong className="block text-sm font-extrabold text-[#0f1c2e]">
                          {startFormatted}
                        </strong>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          {endFormatted
                            ? `Returns ${endFormatted}`
                            : `${trip.days} ${trip.days === 1 ? "Day" : "Days"}`}
                        </span>
                      </div>
                      <a
                        href="#book"
                        className="shrink-0 rounded-full bg-[#e6f4f1] hover:bg-[#0f766e] text-[#0f766e] hover:text-white px-3.5 py-1.5 text-xs font-bold transition-colors"
                      >
                        {dep.status || "Open"} &rarr;
                      </a>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="border-l-2 border-[#d97724] pl-4 text-sm text-slate-600 leading-relaxed">
                Flexible private and small-group departures run throughout{" "}
                <strong className="text-[#0f1c2e]">{seasonLabel}</strong>. Use
                the calendar in the booking sidebar to request your preferred
                start date.
              </p>
            )}

            {/* 3-Column Trust Strip (Matching KHK DepartureCalendar) */}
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
                    {trip.days}-{trip.days === 1 ? "Day" : "Day"} Journey
                  </strong>
                  <span className="block text-xs text-slate-500">
                    A complete Nepal experience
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
          </div>

          {/* Day-by-Day Itinerary */}
          {trip.itinerary.length > 0 && (
            <TripItineraryAccordionClient
              daysCount={trip.days || trip.itinerary.length}
              tripName={trip.name}
              introSummary={
                trip.tagline ||
                `${trip.days} days from ${trip.start} to ${trip.end}, carefully paced for acclimatization and comfort.`
              }
              itinerary={trip.itinerary}
              fallbackGallery={trip.gallery}
            />
          )}

          {/* Accommodation Options (exact-locality verified hotels along stops) */}
          {accommodationStops.length > 0 && (
            <TripAccommodationOptions
              tripSlug={trip.slug}
              tripName={trip.name}
              stops={accommodationStops}
            />
          )}

          {/* Costing Table — Exact Reference Format in Website Theme */}
          <div
            id="costing"
            className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-4"
          >
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
              Costing
            </h2>

            {/* Mobile-only stacked cards (zero horizontal scroll) */}
            <div className="sm:hidden space-y-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f1c2e]">
                  Small Group &middot; 2 to 6 pax
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-[#f4f7f9] p-3">
                    <span className="block text-[10.5px] font-semibold text-slate-500">
                      Group Joining
                    </span>
                    <strong className="block text-sm font-extrabold text-[#0f1c2e] tabular-nums mt-0.5">
                      USD ${usdPrice.toLocaleString("en-US")}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#eef6f5] p-3">
                    <span className="block text-[10.5px] font-semibold text-[#0f766e]">
                      Private Group
                    </span>
                    <strong className="block text-sm font-extrabold text-[#0f766e] tabular-nums mt-0.5">
                      USD ${Math.round(usdPrice * 1.12).toLocaleString("en-US")}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#0f766e]/25 bg-[#eef6f5] p-4 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f1c2e]">
                  Group Joining &middot; or Private {trip.groupMax}+ pax
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white p-3">
                    <span className="block text-[10.5px] font-semibold text-slate-500">
                      Group Joining
                    </span>
                    <strong className="block text-sm font-extrabold text-[#0f1c2e] tabular-nums mt-0.5">
                      USD ${Math.round(usdPrice * 0.94).toLocaleString("en-US")}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#0f766e] p-3 text-white">
                    <span className="block text-[10.5px] font-semibold text-teal-100">
                      Private Group
                    </span>
                    <strong className="block text-sm font-extrabold tabular-nums mt-0.5">
                      USD ${usdPrice.toLocaleString("en-US")}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop table (unchanged) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#0f1c2e] text-white">
                    <th className="px-5 py-3.5 font-bold">Group Size</th>
                    <th className="px-5 py-3.5 text-right font-bold">
                      Group Joining
                    </th>
                    <th className="px-5 py-3.5 text-right font-bold">
                      Private Group
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  <tr className="bg-white">
                    <td className="px-5 py-4 font-bold text-[#0f1c2e]">
                      Small group &middot; 2 to 6 pax
                    </td>
                    <td className="px-5 py-4 text-right font-extrabold text-[#0f1c2e] tabular-nums">
                      USD ${usdPrice.toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-4 text-right font-extrabold text-[#0f766e] tabular-nums">
                      USD ${Math.round(usdPrice * 1.12).toLocaleString("en-US")}
                    </td>
                  </tr>
                  <tr className="bg-[#eef6f5]">
                    <td className="px-5 py-4 font-bold text-[#0f1c2e]">
                      Group joining &middot; or private group of{" "}
                      {trip.groupMax}+ pax
                    </td>
                    <td className="px-5 py-4 text-right font-extrabold text-[#0f1c2e] tabular-nums">
                      USD ${Math.round(usdPrice * 0.94).toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-4 text-right font-extrabold text-[#0f766e] tabular-nums">
                      USD ${usdPrice.toLocaleString("en-US")}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed pt-1">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#e08b3e] shrink-0" />
                <span>
                  Rates are per person in USD and operated directly by our
                  Kathmandu expedition team with no agency markups.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#e08b3e] shrink-0" />
                <span>
                  Custom private dates are available year-round with flexible
                  acclimatization pacing and hotel upgrades.
                </span>
              </li>
            </ul>
          </div>

          {/* Includes & Excludes — High-Visibility Guided Badges & Soft Tint */}
          {(trip.includes.length > 0 || trip.excludes.length > 0) && (
            <div
              id="included"
              className="scroll-mt-40 border-t border-slate-200/80 pt-9 grid gap-6 sm:grid-cols-2"
            >
              <div className="rounded-2xl bg-[#eef7f6] border border-[#0f766e]/25 p-6 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-[#0f766e]/20">
                  <span className="h-8 w-8 rounded-full bg-[#0f766e] text-white text-sm font-black grid place-items-center shrink-0">
                    &#10003;
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#0f1c2e]">
                    What&apos;s Included
                  </h3>
                </div>
                <ul className="space-y-2.5 text-sm font-medium text-[#0f1c2e]">
                  {trip.includes.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 h-5 w-5 rounded-full bg-[#0f766e]/15 text-[#0f766e] text-xs font-black grid place-items-center shrink-0">
                        &#10003;
                      </span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-rose-50/75 border border-rose-200/90 p-6 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-rose-200/80">
                  <span className="h-8 w-8 rounded-full bg-rose-500 text-white text-base font-black grid place-items-center shrink-0">
                    &times;
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#0f1c2e]">
                    What&apos;s Excluded
                  </h3>
                </div>
                <ul className="space-y-2.5 text-sm font-medium text-slate-700">
                  {trip.excludes.map((exc, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 h-5 w-5 rounded-full bg-rose-500/15 text-rose-600 text-sm font-black grid place-items-center shrink-0">
                        &times;
                      </span>
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Additional Expenses — Clear Dividing Lines Matching KHK */}
          <div
            id="expenses"
            className="scroll-mt-40 border-t-2 border-slate-300 pt-10 space-y-5"
          >
            <div className="border-l-4 border-[#0f766e] pl-4">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#d97724]">
                Outside Package Cost
              </span>
              <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mt-0.5">
                Additional Expenses
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
              The principal expenses outside the package cost are personal
              travel essentials, entry visas, and optional trail extras paid
              directly on the ground as needed.
            </p>

            <div className="divide-y divide-slate-300/90 border-y-2 border-slate-300">
              {[
                {
                  title: "Travel & Helicopter Rescue Insurance · mandatory policy",
                  cost: "Varies by policy",
                },
                {
                  title: "Nepal Entry Visa Fee · 15 days / 30 days on arrival",
                  cost: "USD 30 – 50",
                },
                {
                  title: "Personal Mountain Extras · hot shower, Wi-Fi & charging",
                  cost: "USD 5 – 15 / day",
                },
                {
                  title: "Guide & Porter Gratuities · discretionary end-of-trip tip",
                  cost: "Customary",
                },
              ].map((item, idx) => (
                <div
                  key={item.title}
                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm ${
                    idx % 2 === 1 ? "bg-[#eef6f5]" : "bg-white"
                  }`}
                >
                  <span className="font-medium text-[#0f1c2e]">{item.title}</span>
                  <strong className="font-extrabold text-[#0f766e] whitespace-nowrap">
                    {item.cost}
                  </strong>
                </div>
              ))}
            </div>

            <p className="text-xs sm:text-[13px] italic text-slate-500 leading-relaxed">
              The above indicative costs are based on current local rates; any
              government visa fee or airline surcharge revision applies
              accordingly.
            </p>
          </div>

          {/* Gallery */}
          <div
            id="gallery"
            className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-4"
          >
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
              Trail Gallery
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {galleryImages.slice(0, 6).map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 shadow-sm border border-slate-200/70"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgUrl}
                    alt={`${trip.name} view ${idx + 1}`}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Meeting Details */}
          <div
            id="meeting"
            className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-3"
          >
            <h2 className="font-serif text-2xl font-bold text-[#0f1c2e]">
              Meeting &amp; Pre-Trek Briefing Details
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our airport representative meets you at Tribhuvan International
              Airport (KTM) upon arrival and transfers you to your Kathmandu
              hotel. Pre-trek gear check, TIMS/National Park permit verification,
              and Sherpa guide introductions take place at our Thamel basecamp
              office before departure ({trip.start} &rarr; {trip.end}).
            </p>
          </div>

          {/* Grounded Image Attribution Note */}
          {extras && extras.imageVerified && extras.imageProvider && (
            <p className="text-[11px] text-slate-500">
              Photo credit: {extras.imageProvider}
              {extras.imageLicense ? ` (${extras.imageLicense})` : ""}
              {extras.imageSourceUrl ? (
                <>
                  {" · "}
                  <a
                    href={extras.imageSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-[#0f766e]"
                  >
                    Source
                  </a>
                </>
              ) : null}
            </p>
          )}

          {/* FAQs — Styled Q.1 / Ans. Accordion */}
          {trip.faqs.length > 0 && <TripFaqAccordionClient faqs={trip.faqs} />}
          {/* Why Choose This Trek? */}
          {trip.highlights.length > 0 && (
            <div className="border-t border-slate-200/80 pt-9 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-9 w-9 rounded-full bg-[#fff3e8] text-[#d97724] grid place-items-center shrink-0">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1.1 2h5.8c.1-.8.5-1.5 1.1-2A7 7 0 0 0 12 2z" />
                  </svg>
                </span>
                <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
                  Why Choose This Trek?
                </h2>
              </div>
              <ul className="space-y-2.5">
                {trip.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm sm:text-[15px] font-medium text-[#0f1c2e] leading-relaxed"
                  >
                    <span className="mt-2 h-2 w-2 rounded-full bg-[#e08b3e]/85 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sticky Book This Trip Sidebar */}
        <aside className="lg:sticky lg:top-[146px]" id="book">
          <TripBookingFormClient
            tripSlug={trip.slug}
            tripName={trip.name}
            unitPriceUsd={usdPrice}
            departures={trip.departures}
            badge={trip.badge}
            days={trip.days}
            groupMax={trip.groupMax}
            seasonLabel={seasonLabel}
          />
        </aside>
      </section>

      {/* Related Treks */}
      {related.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-6 pb-16 pt-4">
          <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mb-6">
            Related Himalayan Treks
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((rt) => (
              <PublicTrekGridCard key={rt.slug} trip={rt} />
            ))}
          </div>
        </section>
      )}
    </PublicSubpageShell>
  );
}
