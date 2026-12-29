"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, MapPin, ShieldCheck, ArrowRight, Building2 } from "lucide-react";
import type { HotelCardDTO, HotelNavCountry } from "@/backend/lib/hotels/queries";
import HotelCard from "./HotelCard";

const COLLECTION_CARDS = [
  {
    slug: "nepal",
    title: "Nepal Hotels",
    subtitle: "Luxury resorts, Kathmandu heritage & mountain lodges",
    image: "/images/hotels/shinta-mani-mustang-exterior.jpg",
  },
  {
    slug: "india",
    title: "India Hotels",
    subtitle: "Pilgrimage stays in Vrindavan, Mathura, Varanasi & Jaipur",
    image: "/images/hotels/radisson-vrindavan.jpg",
  },
  {
    slug: "tibet",
    title: "Tibet Hotels",
    subtitle: "High-plateau hotels in Lhasa, Shigatse & Gyantse",
    image: "/images/collections/tibet-potala.jpg",
  },
  {
    slug: "kailash",
    title: "Kailash Stays",
    subtitle: "Gateway hotels in Darchen & Saga plus Kora guesthouses",
    image: "/images/collections/kailash-north-face.jpg",
  },
];

export default function HotelsLandingClient({
  hotels,
  navCountries,
  categories,
  localities,
}: {
  hotels: HotelCardDTO[];
  navCountries: HotelNavCountry[];
  categories: Array<{ name: string; count: number }>;
  localities: Array<{
    countrySlug: string;
    localitySlug: string;
    locality: string;
    count: number;
  }>;
}) {
  const [destinationQuery, setDestinationQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2 Adults · 1 Room");

  const filteredHotels = useMemo(() => {
    const q = destinationQuery.trim().toLowerCase();
    return hotels.filter((h) => {
      if (selectedCountry !== "all" && h.countrySlug !== selectedCountry) return false;
      if (selectedCategory !== "all" && h.internalCategory !== selectedCategory) return false;
      if (q) {
        const hay = `${h.name} ${h.locality} ${h.country} ${h.province ?? ""} ${h.propertyType} ${h.internalCategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [hotels, destinationQuery, selectedCountry, selectedCategory]);

  const countByCountry = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of navCountries) m[c.countrySlug] = c.totalHotels;
    return m;
  }, [navCountries]);

  const scrollToResults = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById("hotel-results");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="bg-white">
      {/* SECTION A — HERO */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-[#0f1c2e]">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hotels/shinta-mani-mustang-day.jpg"
            alt="Mountain lodge architecture in Mustang, Nepal"
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1c2e]/90 via-[#0f1c2e]/55 to-[#0f1c2e]/40" />
        </div>

        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 py-16 sm:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Verified Real Properties Only
            </span>
            <h1 className="mt-4 font-heading text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Find Your Perfect Stay
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-200">
              Discover real hotels, heritage palaces, jungle lodges, and Himalayan
              mountain stays across Nepal, India, Tibet, and Kailash — integrated
              directly with Go Nepal routes.
            </p>
          </div>

          {/* Search Interface */}
          <form
            onSubmit={scrollToResults}
            className="mt-8 grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 sm:p-4 shadow-xl md:grid-cols-12"
          >
            <div className="md:col-span-4">
              <label className="block px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Destination or Property
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                <Search className="h-4 w-4 text-[#0f5c52] shrink-0" />
                <input
                  type="text"
                  value={destinationQuery}
                  onChange={(e) => setDestinationQuery(e.target.value)}
                  placeholder="Kathmandu, Mustang, Vrindavan, Lhasa..."
                  className="w-full bg-transparent text-sm text-[#0f1c2e] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Check-in
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Check-out
              </label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Guests &amp; Rooms
              </label>
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
              >
                <option>2 Adults · 1 Room</option>
                <option>1 Adult · 1 Room</option>
                <option>2 Adults, 1 Child · 1 Room</option>
                <option>4 Adults · 2 Rooms</option>
                <option>Group (6+ Guests)</option>
              </select>
            </div>

            <div className="flex items-end md:col-span-2">
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0f5c52] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0b4740] cursor-pointer"
              >
                Search Stays
              </button>
            </div>
          </form>
          <p className="mt-3 text-xs text-slate-300">
            Live room availability &amp; rates are currently served via{" "}
            <strong className="text-white">Request a Quote</strong> while supplier
            API feeds (Expedia Rapid, Booking.com Demand, Hotelbeds) await activation.
          </p>
        </div>
      </section>

      {/* SECTION B — EXPLORE BY DESTINATION */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0f5c52]">
              Explore by Destination
            </p>
            <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
              Accommodation Across Four Regions
            </h2>
          </div>
          <Link
            href="/destinations"
            className="text-xs font-bold uppercase tracking-wider text-[#0f5c52] hover:underline"
          >
            Browse Tours &amp; Treks &rarr;
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COLLECTION_CARDS.map((col) => {
            const count = countByCountry[col.slug] ?? 0;
            return (
              <Link
                key={col.slug}
                href={`/hotels/${col.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:border-[#0f5c52]/40 hover:shadow-[0_12px_28px_rgba(15,28,46,0.08)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-[#f5faf8] px-4 py-3">
                  <h3 className="font-heading text-base font-extrabold text-[#0f1c2e] group-hover:text-[#0f5c52] transition-colors">
                    {col.title}
                  </h3>
                  <span className="rounded-full bg-[#e1f2ee] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0f5c52] shrink-0">
                    {count} {count === 1 ? "stay" : "stays"}
                  </span>
                </div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={col.image}
                    alt={col.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <p className="text-xs leading-relaxed text-slate-600">
                    {col.subtitle}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0f5c52] group-hover:translate-x-1 transition-transform">
                    Explore {col.title} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SECTION C — POPULAR HOTEL DESTINATIONS */}
      <section className="border-y border-slate-200/80 bg-[#f6f8f7] py-12">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0f5c52]">
                Verified Localities
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-[#0f1c2e]">
                Popular Hotel Destinations
              </h2>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {localities.slice(0, 12).map((loc) => (
              <Link
                key={`${loc.countrySlug}-${loc.localitySlug}`}
                href={`/hotels/${loc.countrySlug}/${loc.localitySlug}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-left transition-colors hover:border-[#0f5c52] hover:bg-emerald-50/30"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-sm font-bold text-[#0f1c2e] truncate">
                    <MapPin className="h-3.5 w-3.5 text-[#0f5c52] shrink-0" />
                    <span className="truncate">{loc.locality}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] capitalize text-slate-500">
                    {loc.countrySlug} &middot; {loc.count}{" "}
                    {loc.count === 1 ? "stay" : "stays"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION D & F — CATEGORIES + FEATURED & FILTERED CATALOGUE */}
      <section id="hotel-results" className="mx-auto max-w-[1320px] px-4 sm:px-6 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0f5c52]">
              Property Catalogue
            </p>
            <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
              Featured Hotels &amp; Stays
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {["all", "nepal", "india", "tibet", "kailash"].map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => setSelectedCountry(slug)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition-colors cursor-pointer ${
                  selectedCountry === slug
                    ? "bg-[#0f5c52] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#0f5c52]"
                }`}
              >
                {slug === "all" ? "All Regions" : slug}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Pills (only real categories with inventory) */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#0f1c2e] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            All Categories ({hotels.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat.name
                  ? "bg-[#0f1c2e] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {filteredHotels.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
            <Building2 className="mx-auto h-9 w-9 text-slate-400" />
            <h3 className="mt-3 text-base font-bold text-[#0f1c2e]">
              No matching properties found
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing your destination search or switching to All Regions.
            </p>
            <button
              type="button"
              onClick={() => {
                setDestinationQuery("");
                setSelectedCountry("all");
                setSelectedCategory("all");
              }}
              className="mt-4 rounded-full bg-[#0f5c52] px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : destinationQuery || selectedCountry !== "all" || selectedCategory !== "all" ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        ) : (
          <div className="mt-10 space-y-14">
            {COLLECTION_CARDS.map((section) => {
              const sectionHotels = hotels.filter(
                (h) => h.countrySlug === section.slug,
              );
              if (sectionHotels.length === 0) return null;
              return (
                <div
                  key={section.slug}
                  className="border-t border-slate-200 pt-10"
                >
                  <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
                    <div>
                      <span className="inline-flex items-center rounded-full bg-[#e9f6f3] px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#0f5c52]">
                        {sectionHotels.length}{" "}
                        {sectionHotels.length === 1 ? "Property" : "Properties"}
                      </span>
                      <h3 className="mt-2 font-heading text-2xl sm:text-3xl font-extrabold text-[#0f1c2e]">
                        {section.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {section.subtitle}
                      </p>
                    </div>
                    <Link
                      href={`/hotels/${section.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0f5c52]/30 bg-[#f4faf8] px-4 py-2 text-xs font-bold text-[#0f5c52] transition-colors hover:bg-[#0f5c52] hover:text-white"
                    >
                      View all {section.title} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {sectionHotels.map((hotel) => (
                      <HotelCard key={hotel.id} hotel={hotel} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
