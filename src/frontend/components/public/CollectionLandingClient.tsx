"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Globe,
  MapPin,
  Mountain,
  ShieldCheck,
} from "lucide-react";
import type {
  CollectionPageDataDTO,
  CollectionTripCardDTO,
} from "@/backend/lib/collections";

function TripCard({ trip }: { trip: CollectionTripCardDTO }) {
  const href = trip.isPublished ? `/destinations/${trip.slug}` : "#enquiry-cta";
  const hasPrice = trip.priceConfirmed && (trip.priceUsd ?? trip.price) > 0;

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
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#0f5c52]/90 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
            {trip.packageType}
          </span>
          {!trip.isPublished && (
            <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-amber-900">
              Draft &bull; Proposed
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#0f766e]">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {trip.primaryDestination?.adminRegion
              ? `${trip.primaryDestination.adminRegion}${
                  trip.primaryDestination.country
                    ? `, ${trip.primaryDestination.country}`
                    : ""
                }`
              : trip.area}
          </span>
        </div>

        <h3 className="mt-1.5 font-serif text-lg font-bold leading-snug text-[#0f1c2e] group-hover:text-[#0f766e] transition-colors">
          {trip.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {trip.routeSummary || trip.tagline}
        </p>

        {trip.variantDifference && (
          <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 border border-slate-100">
            {trip.variantDifference}
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-slate-600 font-semibold">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#0f766e]" />
              {trip.durationNights && trip.days > 1
                ? `${trip.durationNights}N / ${trip.days}D`
                : `${trip.days} ${trip.days === 1 ? "Day" : "Days"}`}
            </span>
            {trip.altitudeApplies && trip.maxAltitude > 0 && (
              <span className="inline-flex items-center gap-1">
                <Mountain className="h-3.5 w-3.5 text-[#0f766e]" />
                {trip.maxAltitude.toLocaleString("en-US")} m
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 font-bold text-[#0f5c52] whitespace-nowrap">
            {hasPrice ? (
              trip.priceUsd ? `From $${trip.priceUsd.toLocaleString("en-US")}` : "View Details"
            ) : (
              "Price on request"
            )}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function CollectionLandingClient({
  collection,
  otherCollections,
}: {
  collection: CollectionPageDataDTO;
  otherCollections: { slug: string; title: string; shortLabel: string }[];
}) {
  const [regionFilter, setRegionFilter] = useState<string>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");

  const allTrips = useMemo(
    () => [...collection.publishedTrips, ...collection.draftTrips],
    [collection.publishedTrips, collection.draftTrips],
  );

  const availableRegions = useMemo(() => {
    const s = new Set<string>();
    for (const t of allTrips) {
      t.adminRegions.forEach((r) => s.add(r));
    }
    return ["All", ...Array.from(s)];
  }, [allTrips]);

  const availableTypes = useMemo(() => {
    const s = new Set<string>();
    for (const t of allTrips) s.add(t.packageType);
    return ["All", ...Array.from(s)];
  }, [allTrips]);

  const filterFn = (t: CollectionTripCardDTO) => {
    if (regionFilter !== "All" && !t.adminRegions.includes(regionFilter)) {
      return false;
    }
    if (typeFilter !== "All" && t.packageType !== typeFilter) return false;
    return true;
  };

  const filteredPublished = useMemo(
    () => collection.publishedTrips.filter(filterFn),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collection.publishedTrips, regionFilter, typeFilter],
  );

  const filteredDrafts = useMemo(
    () => collection.draftTrips.filter(filterFn),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collection.draftTrips, regionFilter, typeFilter],
  );

  return (
    <div className="space-y-10 pb-14">
      {/* Collection Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 lg:grid-cols-12 items-center gap-8 px-4 sm:px-6 py-10 sm:py-14">
          <div className="lg:col-span-6 space-y-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500"
            >
              <Link href="/" className="hover:text-[#0f766e]">
                Home
              </Link>
              <span>/</span>
              <Link href="/destinations" className="hover:text-[#0f766e]">
                Destinations
              </Link>
              <span>/</span>
              <span className="text-[#0f5c52] font-bold">{collection.title}</span>
            </nav>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f4f1] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#0f5c52]">
              <Globe className="h-3.5 w-3.5" />
              {collection.slug === "kailash"
                ? "Ngari Prefecture · Tibet, China"
                : collection.slug === "tibet"
                  ? "Tibet Autonomous Region · China"
                  : collection.slug === "india"
                    ? "Delhi · Haryana · Rajasthan · UP"
                    : "All 7 Official Provinces of Nepal"}
            </span>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-tight text-[#0f1c2e]">
              {collection.heroHeading}
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-slate-600 max-w-[580px]">
              {collection.heroIntro}
            </p>

            {collection.highlights.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {collection.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                  >
                    <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0 text-[#0f766e]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#collection-packages"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5c52] hover:bg-[#0d4a42] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors"
              >
                Explore Packages <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="#enquiry-cta"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white hover:border-[#0f5c52] hover:text-[#0f5c52] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 transition-colors"
              >
                Request Custom Quote
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-lg bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={collection.heroImage}
                alt={`${collection.title} — ${collection.heroHeading}`}
                className="h-full w-full object-cover object-center"
              />
            </div>
            {collection.imageAttribution && (
              <p className="mt-2 text-[11px] text-slate-500">
                {collection.imageAttribution}
                {!collection.imageLicenseVerified && " (License check pending)"}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-10">
        {/* Admin-managed Travel Requirements / Permit Notice */}
        {collection.travelRequirementsNote && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:p-5 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-amber-950">
                Travel Requirements &amp; Important Advisory
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-amber-900">
                {collection.travelRequirementsNote}
              </p>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <section id="collection-packages" className="scroll-mt-28 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                {collection.title} Packages
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {collection.publishedTrips.length} published
                {collection.draftTrips.length > 0
                  ? ` · ${collection.draftTrips.length} proposed draft route(s) pending admin review`
                  : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {availableRegions.length > 2 && (
                <select
                  aria-label="Filter by state or region"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  className="rounded-full border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-[#0f766e] focus:outline-none"
                >
                  {availableRegions.map((r) => (
                    <option key={r} value={r}>
                      {r === "All" ? "All Regions / States" : r}
                    </option>
                  ))}
                </select>
              )}

              {availableTypes.length > 2 && (
                <div className="flex flex-wrap gap-1.5">
                  {availableTypes.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        typeFilter === t
                          ? "bg-[#0f5c52] text-white"
                          : "border border-slate-200 bg-white text-slate-700 hover:border-[#0f5c52]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {filteredPublished.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPublished.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          )}

          {filteredDrafts.length > 0 && (
            <div className="space-y-4 pt-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-700">
                <strong>Proposed Route Plans (Admin Review Pending):</strong>{" "}
                These researched itineraries are currently saved as drafts in
                the database with unconfirmed pricing. Request a custom quote
                for live availability and tailored scheduling.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredDrafts.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            </div>
          )}

          {filteredPublished.length === 0 && filteredDrafts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
              No packages match the selected filters. Try clearing filters or
              request a custom quote below.
            </div>
          )}
        </section>

        {/* FAQs */}
        {collection.faqs.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#0f1c2e]">
              Frequently Asked Questions — {collection.title}
            </h2>
            <div className="divide-y divide-slate-100">
              {collection.faqs.map((faq) => (
                <details key={faq.question} className="group py-3">
                  <summary className="cursor-pointer list-none font-bold text-sm text-[#0f1c2e] flex items-center justify-between gap-4">
                    <span>{faq.question}</span>
                    <span className="text-[#0f766e] text-lg leading-none">+</span>
                  </summary>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Enquiry CTA */}
        <section
          id="enquiry-cta"
          className="rounded-2xl border border-[#0f5c52]/20 bg-[#e6f4f1] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="space-y-1 max-w-[640px]">
            <h2 className="font-serif text-2xl font-bold text-[#0f1c2e]">
              Plan Your Custom {collection.title} Journey
            </h2>
            <p className="text-xs sm:text-sm text-slate-700">
              Share your preferred dates, group size, and starting city. Our
              team will confirm current routing, transport, permits, and exact
              pricing.
            </p>
          </div>
          <Link
            href="/#booking"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5c52] hover:bg-[#0d4a42] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors shrink-0"
          >
            Request a Quote <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>

        {/* Cross-link other collections & Bhutan */}
        <section className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs font-semibold text-slate-600">
          <div className="flex flex-wrap items-center gap-2">
            <span>Explore other collections:</span>
            {otherCollections.map((c) => (
              <Link
                key={c.slug}
                href={`/tours/${c.slug}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 hover:border-[#0f5c52] hover:text-[#0f5c52]"
              >
                {c.title}
              </Link>
            ))}
          </div>
          <Link
            href="/destinations/country/bhutan"
            className="text-slate-500 hover:text-[#0f5c52]"
          >
            Also view Bhutan Tours →
          </Link>
        </section>
      </div>
    </div>
  );
}
