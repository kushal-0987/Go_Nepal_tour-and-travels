"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import type {
  ProvinceDiscoveryItemDTO,
  ProvinceRouteCardDTO,
} from "@/backend/lib/provinces";

const PRIORITY_TOUR_SLUGS = new Set([
  "kalinchowk-dolakha-bhimsen-tour",
  "sailung-ridge-short-tour",
  "aama-yangri-helambu-short-trek",
  "chitwan-lumbini-combined-circuit",
  "pathibhara-kanyam-ilam-tour",
  "pathibhara-kanyam-bhedetar-extended-tour",
  "supa-deurali-swargadwari-pilgrimage",
  "badimalika-pilgrimage-trek",
  "rara-lake-by-air-tour",
  "manakamana-chhabdi-barahi-pilgrimage",
  "pokhara-dhorpatan-baglung-kalika-tour",
  "ghandruk-sikles-gurung-villages-tour",
  "ghandruk-sikles-khumai-danda-combined-draft",
]);

const TOUR_TYPES = new Set<ProvinceRouteCardDTO["packageType"]>([
  "Tours",
  "Pilgrimage",
  "Wildlife",
]);

function isTourRoute(r: ProvinceRouteCardDTO): boolean {
  if (PRIORITY_TOUR_SLUGS.has(r.slug)) return true;
  if (/\btrek\b|\bexpedition\b|\bpeak climbing\b/i.test(r.name)) return false;
  return TOUR_TYPES.has(r.packageType);
}

function isTrekRoute(r: ProvinceRouteCardDTO): boolean {
  return !isTourRoute(r);
}

function formatDurationLabel(route: ProvinceRouteCardDTO): string {
  if (route.days === 1) return "1 Day";
  if (route.durationNights !== null && route.durationNights > 0) {
    return `${route.durationNights}N / ${route.days}D`;
  }
  return `${route.days} Days`;
}

function formatMetaLine(route: ProvinceRouteCardDTO): string {
  const parts = [formatDurationLabel(route)];
  if (route.altitudeApplies && route.maxAltitude > 0) {
    parts.push(`${route.maxAltitude.toLocaleString("en-US")} m`);
  } else if (route.startPoint) {
    parts.push(`From ${route.startPoint}`);
  }
  parts.push(route.packageType);
  return parts.join(" • ");
}

const PROVINCE_TAGLINES: Record<string, string> = {
  gandaki: "Majestic mountains, scenic lakes and unforgettable trails.",
  koshi: "Explore the eastern hills and iconic landscapes.",
  bagmati: "From Kathmandu’s heritage to Himalayan foothills.",
  lumbini: "Walk through the birthplace of Lord Buddha.",
  sudurpashchim: "Untouched beauty in Nepal’s far west.",
  madhesh: "Flatlands, culture and warm hospitality.",
  karnali: "Remote trails and untouched wilderness.",
};

const PROVINCE_TRACK_IMAGES: Record<string, { tours: string; treks: string }> = {
  koshi: {
    tours: "/images/provinces/koshi-kanyam-tea.jpg",
    treks: "/images/trips/peak.jpg",
  },
  gandaki: {
    tours: "/assets/pokhara-phewa-upright.jpg",
    treks: "/assets/annapurna_abc.jpg",
  },
  bagmati: {
    tours: "/assets/tour-ktm-valley-heritage.jpg",
    treks: "/assets/trek-langtang.jpg",
  },
  lumbini: {
    tours: "/images/provinces/lumbini-maya-devi.jpg",
    treks: "/images/provinces/lumbini-swargadwari.jpg",
  },
  sudurpashchim: {
    tours: "/images/provinces/sudurpashchim-shuklaphanta.jpg",
    treks: "/images/provinces/sudurpashchim-badimalika.jpg",
  },
  madhesh: {
    tours: "/images/provinces/madhesh-janaki-mandir.jpg",
    treks: "/images/trips/foothills.jpg",
  },
  karnali: {
    tours: "/images/provinces/karnali-rara-lake.jpg",
    treks: "/images/provinces/shey-phoksundo-lake.jpg",
  },
};

function sortFeatured(routes: ProvinceRouteCardDTO[]): ProvinceRouteCardDTO[] {
  return [...routes].sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    if (a.featuredOrder !== b.featuredOrder) return a.featuredOrder - b.featuredOrder;
    return a.name.localeCompare(b.name);
  });
}

export default function ProvinceStepExplorer({
  provinces,
  syncUrlQuery = true,
  onOpenEnquiry,
}: {
  provinces: ProvinceDiscoveryItemDTO[];
  syncUrlQuery?: boolean;
  onOpenEnquiry?: (topic: string, tripSlug?: string) => void;
}) {
  const sortedProvinces = useMemo(() => {
    return [...provinces].sort((a, b) => {
      if (b.routeCount !== a.routeCount) return b.routeCount - a.routeCount;
      return a.sortOrder - b.sortOrder;
    });
  }, [provinces]);

  // Always start clean with NO province auto-selected
  // Step 1: selectedSlug === null -> centered 7-province list only
  // Step 2: selectedSlug !== null && selectedTrack === null -> list squeezes left, 2 big cards (Popular Tours / Popular Treks) animate in on right
  // Step 3: selectedSlug !== null && selectedTrack !== null -> horizontal route cards on right with ← Back button at top
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<"tours" | "treks" | null>(null);
  const [showAllRoutes, setShowAllRoutes] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  function handleSelectProvince(slug: string) {
    setSelectedSlug(slug);
    setSelectedTrack(null);
    setShowAllRoutes(false);

    if (syncUrlQuery) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("province", slug);
        window.history.replaceState(
          null,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        );
      } catch {
        // ignore history errors
      }
    }

    if (typeof window !== "undefined" && window.innerWidth <= 960) {
      const target = document.getElementById("explore-by-province");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  const activeProvince = useMemo(
    () => sortedProvinces.find((p) => p.slug === selectedSlug) ?? null,
    [sortedProvinces, selectedSlug],
  );

  const provinceTours = useMemo(
    () =>
      activeProvince
        ? sortFeatured(activeProvince.routes.filter(isTourRoute))
        : [],
    [activeProvince],
  );

  const provinceTreks = useMemo(
    () =>
      activeProvince
        ? sortFeatured(activeProvince.routes.filter(isTrekRoute))
        : [],
    [activeProvince],
  );

  const provinceTrackImgs = activeProvince
    ? PROVINCE_TRACK_IMAGES[activeProvince.slug]
    : undefined;

  const toursCoverImage =
    provinceTrackImgs?.tours ??
    provinceTours[0]?.image ??
    activeProvince?.thumbnailImage ??
    "/assets/tour-ktm-valley-heritage.jpg";

  const treksCoverImage =
    provinceTrackImgs?.treks ??
    provinceTreks[0]?.image ??
    activeProvince?.thumbnailImage ??
    "/images/trips/peak.jpg";

  const isExpanded = activeProvince !== null;
  const activeList = selectedTrack === "tours" ? provinceTours : provinceTreks;
  const activeTrackLabel = selectedTrack === "tours" ? "Tours" : "Treks";
  const visibleList = showAllRoutes ? activeList : activeList.slice(0, 5);
  const hiddenCount = Math.max(0, activeList.length - visibleList.length);

  return (
    <div
      ref={rootRef}
      className={`pse-app${isExpanded ? " is-expanded" : " is-centered"}`}
    >
      {/* Left/Center Persistent 7-Province List — smoothly squeezes to left on click */}
      <div className="pse-rail" role="tablist" aria-label="All 7 provinces of Nepal">
        {sortedProvinces.map((prov, idx) => {
          const isActive = activeProvince?.slug === prov.slug;
          const tagline = PROVINCE_TAGLINES[prov.slug] ?? prov.shortDescription;
          return (
            <button
              key={prov.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-step={idx}
              className={`pse-prov-row${isActive ? " active" : ""}`}
              onClick={() => handleSelectProvince(prov.slug)}
            >
              <span className="pse-step-num" aria-hidden="true">
                {idx + 1}
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={prov.thumbnailImage}
                alt={prov.thumbnailSubject || prov.officialName}
                className="pse-prov-row-img"
                loading="lazy"
              />
              <span className="pse-prov-row-text">
                <strong>
                  <svg
                    className="pse-pin-icon"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                  </svg>
                  <span>{prov.officialName}</span>
                </strong>
                <small>
                  <svg
                    className="pse-hiker-icon"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="13" cy="4.5" r="2" />
                    <path d="M7 21l3-6 3 2 2 4" />
                    <path d="M9 11l3-2 4 3" />
                    <path d="M17.5 11.5v9.5" />
                  </svg>
                  <span>
                    {prov.routeCount}{" "}
                    {prov.routeCount === 1
                      ? "published route"
                      : "published routes"}
                  </span>
                </small>
              </span>
              <span className="pse-prov-row-tagline" aria-hidden={isExpanded}>
                {tagline}
              </span>
              <span className="pse-prov-row-arrow-btn" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </span>
            </button>
          );
        })}
      </div>

      {/* Right Stage — hidden until a province is clicked, then animates open */}
      {activeProvince && (
        <div
          className="pse-content"
          key={`${activeProvince.slug}-${selectedTrack ?? "picker"}`}
        >
          {selectedTrack === null ? (
            <div className="pse-picker-view">
              <button
                type="button"
                className="pse-back-btn pse-mobile-back-provinces"
                onClick={() => {
                  setSelectedSlug(null);
                  setSelectedTrack(null);
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10 3.5L5.5 8 10 12.5" />
                </svg>
                <span>Back to Provinces</span>
              </button>
              <div className="pse-stage-head pse-stage-head-center">
                <div className="pse-stage-title-row">
                  <h3>{activeProvince.officialName}</h3>
                  <span className="province-count-pill">
                    {activeProvince.routeCount}{" "}
                    {activeProvince.routeCount === 1 ? "route" : "routes"}
                  </span>
                </div>
              </div>

              <div className="pse-two-cards">
                <button
                  type="button"
                  className="pse-track-col"
                  onClick={() => {
                    setSelectedTrack("tours");
                    setShowAllRoutes(false);
                  }}
                >
                  <div className="pse-track-head">
                    <div className="pse-track-head-row">
                      <h4>Popular Tours</h4>
                      <span className="pse-track-count">
                        {provinceTours.length}{" "}
                        {provinceTours.length === 1 ? "Tour" : "Tours"}
                      </span>
                    </div>
                    <p>
                      {provinceTours.length > 0
                        ? `Heritage, pilgrimage, and wildlife tours in ${activeProvince.officialName}.`
                        : `Custom tours in ${activeProvince.officialName} available on request.`}
                    </p>
                  </div>
                  <div className="pse-track-img-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={toursCoverImage}
                      alt={`Popular Tours in ${activeProvince.officialName}`}
                      className="pse-track-img"
                    />
                  </div>
                  <span className="pse-track-cta">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M9 11V6a2 2 0 1 1 4 0v5" />
                      <path d="M13 10a2 2 0 1 1 4 0v2" />
                      <path d="M17 11a2 2 0 1 1 4 0v3a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-1a2 2 0 0 1 2-2h2" />
                    </svg>
                    <span>View Popular Tours →</span>
                  </span>
                </button>

                <button
                  type="button"
                  className="pse-track-col pse-track-col-divider"
                  onClick={() => {
                    setSelectedTrack("treks");
                    setShowAllRoutes(false);
                  }}
                >
                  <div className="pse-track-head">
                    <div className="pse-track-head-row">
                      <h4>Popular Treks</h4>
                      <span className="pse-track-count">
                        {provinceTreks.length}{" "}
                        {provinceTreks.length === 1 ? "Trek" : "Treks"}
                      </span>
                    </div>
                    <p>
                      {provinceTreks.length > 0
                        ? `Guided Himalayan trails and mountain climbs in ${activeProvince.officialName}.`
                        : `Request a custom trekking route in ${activeProvince.officialName}.`}
                    </p>
                  </div>
                  <div className="pse-track-img-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={treksCoverImage}
                      alt={`Popular Treks in ${activeProvince.officialName}`}
                      className="pse-track-img"
                    />
                  </div>
                  <span className="pse-track-cta">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M9 11V6a2 2 0 1 1 4 0v5" />
                      <path d="M13 10a2 2 0 1 1 4 0v2" />
                      <path d="M17 11a2 2 0 1 1 4 0v3a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-1a2 2 0 0 1 2-2h2" />
                    </svg>
                    <span>View Popular Treks →</span>
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="pse-routes-view">
              <div className="pse-routes-topbar">
                <button
                  type="button"
                  className="pse-back-btn"
                  onClick={() => setSelectedTrack(null)}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M10 3.5L5.5 8 10 12.5" />
                  </svg>
                  <span>Back to Tours &amp; Treks</span>
                </button>

                <Link
                  href={`/provinces/${activeProvince.slug}`}
                  className="province-view-all-link"
                >
                  View all →
                </Link>
              </div>

              <div className="pse-routes-head">
                <h3>
                  {activeProvince.officialName} {activeTrackLabel} (
                  {activeList.length})
                </h3>
                <p>
                  Popular {activeTrackLabel.toLowerCase()} in{" "}
                  {activeProvince.officialName}. Click any package for full
                  itinerary, maps, and details.
                </p>
              </div>

              {activeList.length > 0 ? (
                <>
                  <div className="pse-routes-grid">
                    {visibleList.map((route) => (
                      <Link
                        key={route.slug}
                        href={`/destinations/${route.slug}`}
                        className="pse-route-card"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={route.image}
                          alt={route.name}
                          className="pse-route-thumb"
                          loading="lazy"
                        />
                        <div className="pse-route-copy">
                          <strong>{route.name}</strong>
                          <span>{formatMetaLine(route)}</span>
                        </div>
                        <span className="pse-route-arrow" aria-hidden="true">
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                  {activeList.length > 5 && (
                    <div className="pse-see-more-wrap">
                      <button
                        type="button"
                        className="pse-see-more-btn"
                        onClick={() => setShowAllRoutes((prev) => !prev)}
                      >
                        {showAllRoutes
                          ? "Show less"
                          : `See more (${hiddenCount} more)`}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="pse-empty-state">
                  <h4>
                    No published {activeTrackLabel.toLowerCase()} in{" "}
                    {activeProvince.officialName} yet
                  </h4>
                  <p>
                    We can design a private custom{" "}
                    {selectedTrack === "tours" ? "tour" : "trek"} in{" "}
                    {activeProvince.officialName} tailored to your dates and group.
                  </p>
                  {onOpenEnquiry ? (
                    <button
                      type="button"
                      className="province-customize-btn"
                      onClick={() =>
                        onOpenEnquiry(
                          `Custom ${activeProvince.officialName} ${activeTrackLabel}`,
                        )
                      }
                    >
                      Request custom {activeTrackLabel.toLowerCase()} →
                    </button>
                  ) : (
                    <Link href="/contact" className="province-customize-btn">
                      Request custom {activeTrackLabel.toLowerCase()} →
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
