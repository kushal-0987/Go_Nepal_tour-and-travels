import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { MapPin, Mountain, ArrowRight, Compass } from "lucide-react";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import {
  PROVINCE_PACKAGE_TYPES,
  PROVINCE_SORT_OPTIONS,
  getProvincePageData,
  getProvincesDiscoveryPayload,
} from "@/backend/lib/provinces";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProvincePageData(slug);
  if (!data) {
    return {
      title: "Province Not Found | Go Nepal",
    };
  }
  return {
    title: `${data.province.officialName} Tours & Treks | Go Nepal`,
    description: data.province.shortDescription,
    alternates: {
      canonical: `/provinces/${data.canonicalSlug}`,
    },
  };
}

async function ProvincePageContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ type?: string; sort?: string }>;
}) {
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  const data = await getProvincePageData(slug, {
    type: resolvedSearch.type,
    sort: resolvedSearch.sort,
  });

  if (!data) {
    notFound();
  }

  if (data.isLegacyRedirect) {
    redirect(`/provinces/${data.canonicalSlug}`);
  }

  const {
    province,
    allProvinces,
    activeType,
    activeSort,
    filteredRoutes,
  } = data;

  return (
    <PublicSubpageShell>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#0f2e2b] text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={province.thumbnailImage}
          alt={province.thumbnailSubject || province.officialName}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b2321]/95 via-[#0f2e2b]/70 to-[#0f2e2b]/45" />
        <div className="relative mx-auto max-w-[1280px] px-5 sm:px-6 py-12 sm:py-16">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-semibold text-teal-200/90 flex flex-wrap items-center gap-2 mb-4"
          >
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <span>/</span>
            <Link href="/#explore-by-province" className="hover:underline">
              Provinces
            </Link>
            <span>/</span>
            <span className="text-white">{province.officialName}</span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-300/30 bg-teal-900/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-200">
                <Compass className="h-3.5 w-3.5" />
                Explore by Province · Nepal
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight mt-3">
                {province.officialName}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-teal-50/90 leading-relaxed">
                {province.identitySummary || province.shortDescription}
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md px-5 py-4 min-w-[200px]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
                Published Packages
              </p>
              <p className="text-3xl font-bold mt-1">{province.routeCount}</p>
              <p className="text-xs text-teal-100/80 mt-0.5">
                {province.destinations.length} verified destination highlights
              </p>
            </div>
          </div>

          {/* 7-Province Quick Switcher */}
          <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-1">
            {allProvinces.map((p) => {
              const active = p.slug === province.slug;
              return (
                <Link
                  key={p.slug}
                  href={`/provinces/${p.slug}`}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors border ${
                    active
                      ? "bg-white text-[#0f524a] border-white"
                      : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                  }`}
                >
                  {p.shortLabel}{" "}
                  <span className="opacity-70 ml-1">({p.routeCount})</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 py-10 space-y-10">
        {/* Filter & Sort Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            {PROVINCE_PACKAGE_TYPES.map((typeOpt) => {
              const isSelected = activeType === typeOpt;
              const qs = new URLSearchParams();
              if (typeOpt !== "All") qs.set("type", typeOpt);
              if (activeSort !== "featured") qs.set("sort", activeSort);
              const href = `/provinces/${province.slug}${
                qs.toString() ? `?${qs.toString()}` : ""
              }`;
              return (
                <Link
                  key={typeOpt}
                  href={href}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-colors border ${
                    isSelected
                      ? "bg-[#0f524a] border-[#0f524a] text-white"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e]"
                  }`}
                >
                  {typeOpt}
                </Link>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Sort:</span>
            {PROVINCE_SORT_OPTIONS.map((sortOpt) => {
              const isSelected = activeSort === sortOpt;
              const qs = new URLSearchParams();
              if (activeType !== "All") qs.set("type", activeType);
              if (sortOpt !== "featured") qs.set("sort", sortOpt);
              const href = `/provinces/${province.slug}${
                qs.toString() ? `?${qs.toString()}` : ""
              }`;
              return (
                <Link
                  key={sortOpt}
                  href={href}
                  className={`rounded-lg px-3 py-1.5 font-semibold border transition-colors ${
                    isSelected
                      ? "border-[#0f766e] bg-[#f0fdfa] text-[#0f766e]"
                      : "border-slate-200 bg-white text-slate-600 hover:border-[#0f766e]"
                  }`}
                >
                  {sortOpt === "az"
                    ? "A–Z"
                    : sortOpt.charAt(0).toUpperCase() + sortOpt.slice(1)}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Route Cards Grid */}
        {filteredRoutes.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRoutes.map((route) => {
              const otherProvinces = route.provinceBadges.filter(
                (b) => b.slug !== province.slug,
              );
              const durationText =
                route.days === 1
                  ? "1 Day"
                  : route.durationNights && route.durationNights > 0
                  ? `${route.durationNights}N / ${route.days}D`
                  : `${route.days} Days`;

              return (
                <article
                  key={route.id}
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
                >
                  <Link
                    href={`/destinations/${route.slug}`}
                    className="relative h-52 block overflow-hidden bg-slate-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={route.image}
                      alt={route.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[#0f524a] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                        {route.packageType}
                      </span>
                      {otherProvinces.length > 0 && (
                        <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#0f524a] shadow-xs">
                          Cross-Province:{" "}
                          {otherProvinces.map((b) => b.shortLabel).join(", ")}
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs font-semibold text-[#0f766e]">
                      {route.area || province.officialName}
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-bold text-[#0f1c2e] leading-snug">
                      <Link
                        href={`/destinations/${route.slug}`}
                        className="hover:text-[#0f766e] transition-colors"
                      >
                        {route.name}
                      </Link>
                    </h2>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {route.tagline}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700">
                      <span>{durationText}</span>
                      {route.altitudeApplies && route.maxAltitude > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Mountain className="h-3.5 w-3.5 text-[#0f766e]" />
                          {route.maxAltitude.toLocaleString("en-US")} m
                        </span>
                      )}
                      {route.difficultyApproved && (
                        <span className="text-slate-500">
                          {route.difficulty}
                        </span>
                      )}
                    </div>

                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div className="text-sm font-bold text-[#0f1c2e]">
                        {!route.priceConfirmed || route.price <= 0 ? (
                          <span className="text-xs font-semibold text-slate-600">
                            Request a quote
                          </span>
                        ) : route.priceUsd ? (
                          <span>From ${route.priceUsd.toLocaleString("en-US")}</span>
                        ) : (
                          <span>NPR {route.price.toLocaleString("en-US")}</span>
                        )}
                      </div>
                      <Link
                        href={`/destinations/${route.slug}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#0f524a] hover:bg-[#0b3e38] px-3.5 py-2 text-xs font-bold text-white transition-colors"
                      >
                        <span>View Route</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#0f766e]/20 bg-white p-8 sm:p-10 text-center space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#0f1c2e]">
              {province.routeCount === 0
                ? `${province.officialName} itineraries are currently tailored on request`
                : `No published ${activeType} routes match this filter`}
            </h2>
            <p className="max-w-xl mx-auto text-sm text-slate-600 leading-relaxed">
              {province.routeCount === 0
                ? `Our scheduled packages in ${province.officialName} are currently in editorial review. You can browse verified destination highlights below or contact Go Nepal for a custom itinerary and quote.`
                : "Switch the package filter back to All to see every published route in this province."}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {activeType !== "All" && province.routeCount > 0 && (
                <Link
                  href={`/provinces/${province.slug}`}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#0f1c2e] hover:border-[#0f766e]"
                >
                  Show All {province.routeCount} Routes
                </Link>
              )}
              <Link
                href="/contact"
                className="rounded-xl bg-[#0f524a] hover:bg-[#0b3e38] px-5 py-2.5 text-sm font-bold text-white"
              >
                Request Custom {province.shortLabel} Quote
              </Link>
            </div>
          </div>
        )}

        {/* Verified Destination Highlights */}
        {province.destinations.length > 0 && (
          <section className="space-y-4 pt-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0f766e]">
                Destination Reference
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#0f1c2e] mt-1">
                Verified Highlights in {province.officialName}
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {province.destinations.map((dest) => {
                const DEST_TO_TOUR_SLUG: Record<string, string> = {
                  "bhedetar-dharan": "bhedetar-dharan-budhasubba-tour",
                  "halesi-mahadev": "halesi-mahadev-pilgrimage-tour",
                  "kanyam-ilam": "ilam-kanyam-fikkal-antu-danda-tour",
                  "koshi-tappu": "koshi-tappu-wetlands-birdwatching-tour",
                  "pathibhara-temple": "pathibhara-kanyam-ilam-tour",
                  "janakpur-mithila": "janakpur-mithila-heritage-pilgrimage",
                  "kathmandu-valley": "kathmandu-valley-heritage-tour",
                  "kalinchowk-dolakha": "kalinchowk-dolakha-bhimsen-tour",
                  "sailung-ridge": "sailung-ridge-short-tour",
                  "chitwan-sauraha": "chitwan-jungle-safari",
                  "pokhara-phewa": "pokhara-lakes-viewpoints-3-days",
                  "muktinath-jomsom": "muktinath-via-jomsom-overland-tour",
                  "manakamana-chhabdi": "manakamana-chhabdi-barahi-pilgrimage",
                  "ghandruk-sikles-khumai": "ghandruk-sikles-gurung-villages-tour",
                  "lumbini-sacred-garden": "lumbini-buddhist-circuit-tour",
                  "tansen-rani-mahal": "tansen-rani-mahal-heritage-tour",
                  "bardiya-national-park": "bardia-wildlife-safari",
                  "rara-lake": "rara-lake-by-air-tour",
                  "ramaroshan-wetlands": "ramaroshan-lakes-meadows-tour",
                  "shuklaphanta-park": "shuklaphanta-wildlife-safari",
                };
                const targetSlug = DEST_TO_TOUR_SLUG[dest.slug];
                const cardInner = (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-base text-[#0f1c2e] group-hover:text-[#0f766e] transition-colors">
                        {dest.name}
                      </h3>
                      {dest.category && (
                        <span className="shrink-0 rounded-full bg-[#eaf4f2] px-2.5 py-0.5 text-[10px] font-bold text-[#0f524a]">
                          {dest.category}
                        </span>
                      )}
                    </div>
                    <p className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-[#0f766e]" />
                      {dest.district || province.officialName}
                      {dest.elevationM
                        ? ` · ${dest.elevationM.toLocaleString("en-US")} m`
                        : ""}
                    </p>
                    {dest.summary && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {dest.summary}
                      </p>
                    )}
                    {targetSlug && (
                      <span className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-[#0f766e]">
                        View full itinerary &amp; route <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </>
                );
                return targetSlug ? (
                  <Link
                    key={dest.id}
                    href={`/destinations/${targetSlug}`}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 space-y-2 hover:border-[#0f766e] hover:shadow-sm transition-all block"
                  >
                    {cardInner}
                  </Link>
                ) : (
                  <div
                    key={dest.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2"
                  >
                    {cardInner}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </PublicSubpageShell>
  );
}

export default function ProvinceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ type?: string; sort?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f4f7f9] text-sm font-semibold text-[#0f766e]">
          Loading province routes...
        </div>
      }
    >
      <ProvincePageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

export async function generateStaticParams() {
  const provinces = await getProvincesDiscoveryPayload();
  return provinces.map((p) => ({ slug: p.slug }));
}
