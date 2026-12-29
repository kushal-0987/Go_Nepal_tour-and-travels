"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Building2 } from "lucide-react";
import type { HotelCardDTO } from "@/backend/lib/hotels/queries";
import HotelCard from "./HotelCard";

export default function HotelListingClient({
  hotels,
  countrySlug,
  localities,
  categories,
  initialLocality,
}: {
  hotels: HotelCardDTO[];
  countrySlug: string;
  localities: Array<{ localitySlug: string; locality: string; count: number }>;
  categories: Array<{ name: string; count: number }>;
  initialLocality?: string;
}) {
  const [query, setQuery] = useState("");
  const [locality, setLocality] = useState(initialLocality || "all");
  const [category, setCategory] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hotels.filter((h) => {
      if (locality !== "all" && h.localitySlug !== locality) return false;
      if (category !== "all" && h.internalCategory !== category) return false;
      if (q) {
        const hay = `${h.name} ${h.locality} ${h.propertyType} ${h.internalCategory} ${h.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [hotels, query, locality, category]);

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-10">
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <Search className="h-4 w-4 text-[#0f5c52] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by hotel name, locality, or type..."
            className="w-full bg-transparent text-sm text-[#0f1c2e] placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!initialLocality && localities.length > 1 && (
            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
            >
              <option value="all">All Destinations ({hotels.length})</option>
              {localities.map((l) => (
                <option key={l.localitySlug} value={l.localitySlug}>
                  {l.locality} ({l.count})
                </option>
              ))}
            </select>
          )}

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick locality links */}
      {!initialLocality && localities.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {localities.map((l) => (
            <Link
              key={l.localitySlug}
              href={`/hotels/${countrySlug}/${l.localitySlug}`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#0f5c52] hover:text-[#0f5c52] transition-colors"
            >
              {l.locality} ({l.count})
            </Link>
          ))}
        </div>
      )}

      {/* Results Grid */}
      <div className="mt-6 flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>
          Showing {filtered.length} {filtered.length === 1 ? "property" : "properties"}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Building2 className="mx-auto h-9 w-9 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-[#0f1c2e]">
            No hotels match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setLocality(initialLocality || "all");
              setCategory("all");
            }}
            className="mt-4 rounded-full bg-[#0f5c52] px-5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </div>
      )}
    </div>
  );
}
