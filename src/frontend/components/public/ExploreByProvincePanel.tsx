"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type {
  ProvinceDiscoveryItemDTO,
  ProvincePackageTypeFilter,
  ProvinceRouteCardDTO,
  ProvinceSortOption,
} from "@/backend/lib/provinces";

const ALL_FILTER_CHIPS: ProvincePackageTypeFilter[] = [
  "All",
  "Tours",
  "Treks",
  "Pilgrimage",
  "Wildlife",
  "Adventure",
];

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

const TOUR_ONLY_TYPES = new Set<ProvinceRouteCardDTO["packageType"]>([
  "Tours",
  "Pilgrimage",
  "Wildlife",
]);

const TOUR_FILTER_CHIPS: ProvincePackageTypeFilter[] = [
  "All",
  "Tours",
  "Pilgrimage",
  "Wildlife",
];

const SORT_OPTIONS: { value: ProvinceSortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "shortest", label: "Shortest" },
  { value: "duration", label: "Duration" },
  { value: "az", label: "A–Z" },
];

function normalizeProvinceParam(
  raw: string | null,
  provinces: ProvinceDiscoveryItemDTO[],
): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase().replace(/_/g, "-");
  const direct = provinces.find(
    (p) =>
      p.slug === cleaned ||
      `${p.slug}-province` === cleaned ||
      p.officialName.toLowerCase().replace(/\s+/g, "-") === cleaned ||
      p.legacyNames.some(
        (leg) =>
          leg.toLowerCase() === cleaned ||
          leg.toLowerCase().replace(/[.\s]+/g, "-").replace(/-+/g, "-") === cleaned,
      ),
  );
  return direct?.slug ?? null;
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
  return parts.join(" • ");
}

function sortAndFilter(
  routes: ProvinceRouteCardDTO[],
  activeType: ProvincePackageTypeFilter,
  sortBy: ProvinceSortOption,
): ProvinceRouteCardDTO[] {
  const list =
    activeType === "All"
      ? [...routes]
      : routes.filter((r) => r.packageType === activeType);

  list.sort((a, b) => {
    if (sortBy === "shortest" || sortBy === "duration") {
      if (a.days !== b.days) return a.days - b.days;
      return a.name.localeCompare(b.name);
    }
    if (sortBy === "az") {
      return a.name.localeCompare(b.name);
    }
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    if (a.featuredOrder !== b.featuredOrder) return a.featuredOrder - b.featuredOrder;
    return a.name.localeCompare(b.name);
  });

  return list;
}

export default function ExploreByProvincePanel({
  provinces,
  variant = "section",
  toursOnly = variant === "mega",
  syncUrlQuery = true,
  onOpenEnquiry,
}: {
  provinces: ProvinceDiscoveryItemDTO[];
  variant?: "mega" | "section";
  toursOnly?: boolean;
  syncUrlQuery?: boolean;
  onOpenEnquiry?: (topic: string, tripSlug?: string) => void;
}) {
  const displayProvinces = useMemo(() => {
    const mapped = toursOnly
      ? provinces.map((p) => {
          const tourRoutes = p.routes.filter(
            (r) =>
              PRIORITY_TOUR_SLUGS.has(r.slug) ||
              (TOUR_ONLY_TYPES.has(r.packageType) &&
                !/\btrek\b|\bexpedition\b|\bpeak climbing\b/i.test(r.name)),
          );
          const featured =
            p.featuredRoute &&
            (PRIORITY_TOUR_SLUGS.has(p.featuredRoute.slug) ||
              (TOUR_ONLY_TYPES.has(p.featuredRoute.packageType) &&
                !/\btrek\b|\bexpedition\b|\bpeak climbing\b/i.test(p.featuredRoute.name)))
              ? p.featuredRoute
              : tourRoutes[0] ?? null;
          return {
            ...p,
            routeCount: tourRoutes.length,
            routes: tourRoutes,
            featuredRoute: featured,
          };
        })
      : [...provinces];

    // Sort provinces with the highest number of routes first (tie-break by official sortOrder)
    mapped.sort((a, b) => {
      if (b.routeCount !== a.routeCount) return b.routeCount - a.routeCount;
      return a.sortOrder - b.sortOrder;
    });
    return mapped;
  }, [provinces, toursOnly]);

  const filterChips = toursOnly ? TOUR_FILTER_CHIPS : ALL_FILTER_CHIPS;

  const defaultSlug = useMemo(() => {
    return displayProvinces[0]?.slug ?? "koshi";
  }, [displayProvinces]);

  const [selectedSlug, setSelectedSlug] = useState<string>(defaultSlug);
  const [activeType, setActiveType] = useState<ProvincePackageTypeFilter>("All");
  const [sortBy, setSortBy] = useState<ProvinceSortOption>("featured");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const sectionRootRef = useRef<HTMLDivElement | null>(null);

  // Restore ?province=<slug> on page load / refresh and listen for cross-panel sync
  useEffect(() => {
    let timer: number | undefined;
    try {
      const params = new URLSearchParams(window.location.search);
      const hit = normalizeProvinceParam(params.get("province"), provinces);
      if (hit) {
        timer = window.setTimeout(() => {
          setSelectedSlug(hit);
          if (variant === "section" && sectionRootRef.current) {
            sectionRootRef.current.scrollIntoView({
              behavior: "smooth",
              block: "nearest",
            });
          }
        }, 0);
      }
    } catch {
      // ignore URL errors
    }

    const onCustomSync = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      if (slug && provinces.some((p) => p.slug === slug)) {
        setSelectedSlug(slug);
        setActiveType("All");
        setHoveredSlug(null);
      }
    };
    window.addEventListener("gonepal:province-select", onCustomSync);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener("gonepal:province-select", onCustomSync);
    };
  }, [provinces, variant]);

  function handleSelectProvince(slug: string) {
    setSelectedSlug(slug);
    setActiveType("All");
    setHoveredSlug(null);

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

    try {
      window.dispatchEvent(
        new CustomEvent("gonepal:province-select", { detail: slug }),
      );
    } catch {
      // ignore event errors
    }
  }

  const activeProvince =
    displayProvinces.find((p) => p.slug === selectedSlug) ?? displayProvinces[0];

  const filteredRoutes = useMemo(
    () =>
      activeProvince
        ? sortAndFilter(activeProvince.routes, activeType, sortBy)
        : [],
    [activeProvince, activeType, sortBy],
  );

  if (!activeProvince) return null;

  const popularCards = filteredRoutes.slice(0, 3);
  const moreRoutes =
    variant === "mega" ? filteredRoutes.slice(3, 9) : filteredRoutes.slice(3, 11);

  const featuredRoute =
    (hoveredSlug
      ? activeProvince.routes.find((r) => r.slug === hoveredSlug)
      : null) ??
    activeProvince.featuredRoute ??
    filteredRoutes[0] ??
    null;

  return (
    <div
      ref={sectionRootRef}
      className={`nav-treks-mega-card province-discovery-panel${
        variant === "section"
          ? " province-discovery-section-card"
          : " province-discovery-mega-card"
      }`}
    >
      {/* Left Rail: Go Nepal Brand + 7 Official Provinces + Helper Enquiry CTA */}
      <div className="treks-mega-left">
        <div className="province-left-top">
          <div className="treks-mega-left-head">
            <div className="province-logo-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/Logo-dark.png"
                alt="Go Nepal"
                style={{
                  height: variant === "mega" ? "36px" : "48px",
                  width: "auto",
                  objectFit: "contain",
                }}
              />
              {onOpenEnquiry ? (
                <button
                  type="button"
                  className="province-customize-btn"
                  onClick={() =>
                    onOpenEnquiry(
                      `Custom ${activeProvince.officialName} Journey`,
                    )
                  }
                >
                  Customize your journey
                </button>
              ) : (
                <Link
                  href="/contact"
                  className="province-customize-btn"
                >
                  Customize your journey
                </Link>
              )}
            </div>
            <h4>{toursOnly ? "Tours in Nepal" : "Explore by Province"}</h4>
            <p>
              {toursOnly
                ? "Heritage, pilgrimage & wildlife tours by province (no treks)."
                : "Discover routes, landscapes and local journeys across Nepal."}
            </p>
          </div>

          <div
            className="treks-mega-region-list province-pill-list"
            role="tablist"
            aria-label="Select a province of Nepal"
            style={{ marginTop: "12px" }}
          >
            {displayProvinces.map((prov) => {
              const isActive = prov.slug === activeProvince.slug;
              return (
                <button
                  key={prov.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`treks-mega-region-btn province-pill-btn${
                    isActive ? " active" : ""
                  }`}
                  onClick={() => handleSelectProvince(prov.slug)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={prov.thumbnailImage}
                    alt={prov.thumbnailSubject || prov.officialName}
                    loading="lazy"
                  />
                  <span className="province-pill-label">
                    <strong>{prov.officialName}</strong>
                    <small>
                      {toursOnly
                        ? prov.routeCount === 1
                          ? "1 tour"
                          : `${prov.routeCount} tours`
                        : prov.routeCount === 1
                        ? "1 published route"
                        : `${prov.routeCount} published routes`}
                    </small>
                  </span>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 3.5L10.5 8 6 12.5" />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Center Column: Filter Chips, Sort, Popular in Province & All Routes */}
      <div className="treks-mega-center" key={activeProvince.slug}>
        <div className="province-center-head">
          <div>
            <div className="province-center-title-row">
              <h3>{activeProvince.officialName}</h3>
              <span className="province-count-pill">
                {activeProvince.routeCount}{" "}
                {activeProvince.routeCount === 1 ? "route" : "routes"}
              </span>
            </div>
            <p className="province-center-desc">
              {activeProvince.shortDescription}
            </p>
          </div>
          <Link
            href={`/provinces/${activeProvince.slug}`}
            className="province-view-all-link"
          >
            View all routes →
          </Link>
        </div>

        {/* Filter Chips & Sort Selector */}
        <div className="province-controls-bar">
          <div
            className="province-filter-chips"
            role="group"
            aria-label={`Filter ${activeProvince.officialName} packages by type`}
          >
            {filterChips.map((chip) => {
              const isChipActive = activeType === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  aria-pressed={isChipActive}
                  onClick={() => setActiveType(chip)}
                  className={`province-chip-btn${isChipActive ? " active" : ""}`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          <label className="province-sort-wrap">
            <span className="sr-only">Sort routes</span>
            <select
              aria-label="Sort province routes"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProvinceSortOption)}
              className="province-sort-select"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {filteredRoutes.length > 0 ? (
          toursOnly ? (
            <>
              <div className="treks-mega-subhead">
                <span>
                  {activeProvince.officialName} Tours ({filteredRoutes.length})
                </span>
                <Link href={`/provinces/${activeProvince.slug}`}>
                  View all →
                </Link>
              </div>

              <div className="treks-mega-routes-grid province-tours-only-row-grid">
                {filteredRoutes.map((route) => {
                  const secondaryProvs = route.provinceBadges.filter(
                    (b) => b.slug !== activeProvince.slug,
                  );
                  return (
                    <Link
                      key={`${activeProvince.slug}-tour-${route.slug}`}
                      href={`/destinations/${route.slug}`}
                      className="treks-mega-route province-tour-row-card"
                      onMouseEnter={() => setHoveredSlug(route.slug)}
                    >
                      <span className="province-tour-row-thumb">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={route.image}
                          alt={route.name}
                          loading="lazy"
                        />
                      </span>
                      <div className="treks-mega-route-info">
                        <strong>{route.name}</strong>
                        <span>
                          {formatMetaLine(route)} • {route.packageType}
                        </span>
                        {secondaryProvs.length > 0 && (
                          <span className="province-cross-tag">
                            Also covers{" "}
                            {secondaryProvs.map((b) => b.shortLabel).join(", ")}
                          </span>
                        )}
                      </div>
                      <span className="treks-mega-arrow-btn" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="treks-mega-subhead">
                <span>Popular in {activeProvince.shortLabel}</span>
                <Link href={`/provinces/${activeProvince.slug}`}>
                  All {activeProvince.officialName} packages →
                </Link>
              </div>

              <div className="treks-mega-popular-grid province-popular-grid">
                {popularCards.map((route) => {
                  const secondaryProvs = route.provinceBadges.filter(
                    (b) => b.slug !== activeProvince.slug,
                  );
                  return (
                    <Link
                      key={`${activeProvince.slug}-pop-${route.slug}`}
                      href={`/destinations/${route.slug}`}
                      className="treks-mega-card"
                      onMouseEnter={() => setHoveredSlug(route.slug)}
                    >
                      <div className="treks-mega-card-img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={route.image}
                          alt={route.name}
                          loading="lazy"
                        />
                        <span className="treks-mega-card-badge">
                          {route.packageType}
                        </span>
                      </div>
                      <div className="treks-mega-card-body">
                        <div style={{ minWidth: 0 }}>
                          <strong>{route.name}</strong>
                          <div className="treks-mega-card-meta">
                            {formatMetaLine(route)}
                          </div>
                          {secondaryProvs.length > 0 && (
                            <div className="province-cross-tag">
                              Also covers{" "}
                              {secondaryProvs.map((b) => b.shortLabel).join(", ")}
                            </div>
                          )}
                        </div>
                        <span className="treks-mega-arrow-btn" aria-hidden="true">
                          →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {moreRoutes.length > 0 && (
                <>
                  <div className="treks-mega-subhead">
                    <span>All routes in {activeProvince.officialName}</span>
                    {filteredRoutes.length > popularCards.length + moreRoutes.length && (
                      <Link href={`/provinces/${activeProvince.slug}`}>
                        +{filteredRoutes.length - (popularCards.length + moreRoutes.length)} more →
                      </Link>
                    )}
                  </div>

                  <div className="treks-mega-routes-grid province-routes-grid">
                    {moreRoutes.map((route) => (
                      <Link
                        key={`${activeProvince.slug}-all-${route.slug}`}
                        href={`/destinations/${route.slug}`}
                        className="treks-mega-route"
                        onMouseEnter={() => setHoveredSlug(route.slug)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={route.image}
                          alt={route.name}
                          loading="lazy"
                        />
                        <div className="treks-mega-route-info">
                          <strong>{route.name}</strong>
                          <span>
                            {formatMetaLine(route)} • {route.packageType}
                          </span>
                        </div>
                        <span className="treks-mega-arrow-btn" aria-hidden="true">
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </>
          )
        ) : (
          <div className="province-empty-box">
            <strong>
              {activeProvince.routeCount === 0
                ? `${activeProvince.officialName} itineraries are currently tailored on request`
                : `No published ${activeType.toLowerCase()} routes in ${activeProvince.officialName}`}
            </strong>
            <p>
              {activeProvince.routeCount === 0
                ? `Explore verified destinations across ${activeProvince.officialName} below, or request a custom itinerary while our scheduled packages complete final operator verification.`
                : "Try switching the package type filter to All, or view the full province directory."}
            </p>

            {activeProvince.destinations.length > 0 && (
              <div className="province-dest-pills">
                {activeProvince.destinations.slice(0, 6).map((dest) => (
                  <span key={dest.id} className="province-dest-pill">
                    {dest.name}
                    {dest.district ? ` · ${dest.district}` : ""}
                  </span>
                ))}
              </div>
            )}

            <div className="province-empty-actions">
              {activeType !== "All" && activeProvince.routeCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveType("All")}
                  className="province-empty-btn secondary"
                >
                  Show all {activeProvince.routeCount} routes
                </button>
              )}
              {onOpenEnquiry && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenEnquiry(
                      `Custom ${activeProvince.officialName} Itinerary`,
                    )
                  }
                  className="province-empty-btn primary"
                >
                  Request a {activeProvince.shortLabel} Quote →
                </button>
              )}
              <Link
                href={`/provinces/${activeProvince.slug}`}
                className="province-empty-btn secondary"
              >
                Open {activeProvince.shortLabel} Guide →
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Deterministic Featured Route Card (or Province Highlight Card when 0 published) */}
      <div className="treks-mega-featured">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            featuredRoute
              ? featuredRoute.image
              : activeProvince.thumbnailImage
          }
          alt={
            featuredRoute
              ? featuredRoute.name
              : activeProvince.thumbnailSubject || activeProvince.officialName
          }
          loading="lazy"
        />
        <div className="treks-mega-featured-overlay" />
        <div className="treks-mega-featured-top">
          <span className="treks-mega-featured-pill">
            {featuredRoute ? "★ Featured Route" : "Province Overview"}
          </span>
        </div>

        {featuredRoute ? (
          <div className="treks-mega-featured-bottom">
            <span
              className="treks-mega-featured-pill"
              style={{ width: "fit-content" }}
            >
              {activeProvince.officialName} • {featuredRoute.packageType}
            </span>
            <h4>{featuredRoute.name}</h4>
            <div className="treks-mega-featured-meta">
              <span>{formatDurationLabel(featuredRoute)}</span>
              {featuredRoute.altitudeApplies && featuredRoute.maxAltitude > 0 && (
                <>
                  <span>|</span>
                  <span>
                    {featuredRoute.maxAltitude.toLocaleString("en-US")} m
                  </span>
                </>
              )}
              <span>|</span>
              <span>
                {!featuredRoute.priceConfirmed || featuredRoute.price <= 0
                  ? "Request a quote"
                  : featuredRoute.priceUsd
                  ? `From $${featuredRoute.priceUsd.toLocaleString("en-US")}`
                  : `NPR ${featuredRoute.price.toLocaleString("en-US")}`}
              </span>
            </div>
            <p>{featuredRoute.tagline || featuredRoute.area}</p>
            <Link
              href={`/destinations/${featuredRoute.slug}`}
              className="treks-mega-featured-cta"
            >
              Explore Details →
            </Link>
          </div>
        ) : (
          <div className="treks-mega-featured-bottom">
            <span
              className="treks-mega-featured-pill"
              style={{ width: "fit-content" }}
            >
              {activeProvince.officialName}
            </span>
            <h4>Discover {activeProvince.shortLabel}</h4>
            <p>
              {activeProvince.identitySummary || activeProvince.shortDescription}
            </p>
            <Link
              href={`/provinces/${activeProvince.slug}`}
              className="treks-mega-featured-cta"
            >
              View Province Destinations →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
