"use client";

import { useState } from "react";
import Link from "next/link";
import { BedDouble, CheckCircle2, MapPin, Send, Star } from "lucide-react";
import type { TripAccommodationStopDTO } from "@/backend/lib/hotels/queries";

export default function TripAccommodationOptions({
  tripSlug,
  tripName,
  stops,
}: {
  tripSlug: string;
  tripName: string;
  stops: TripAccommodationStopDTO[];
}) {
  const [mode, setMode] = useState<
    "SPECIFIC_HOTELS" | "CATEGORY_PREFERENCE" | "LET_GO_NEPAL_ARRANGE"
  >("SPECIFIC_HOTELS");
  const [selectedByStop, setSelectedByStop] = useState<Record<string, string>>({});
  const [categoryPref, setCategoryPref] = useState("Comfort / Boutique");
  const [showForm, setShowForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (stops.length === 0) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const selectedSummary = stops
        .filter((s) => selectedByStop[s.routeStopId])
        .map((s) => {
          const hotel = s.hotels.find((h) => h.id === selectedByStop[s.routeStopId]);
          return `${s.stopName}: ${hotel?.name ?? "Selected"}`;
        })
        .join("; ");

      const res = await fetch("/api/hotel-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripSlug,
          customerName,
          email,
          phone,
          roomCategory: mode === "CATEGORY_PREFERENCE" ? categoryPref : undefined,
          selectionMode: mode,
          selectedStopsJson: selectedSummary || undefined,
          message: `Accommodation request for ${tripName}`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to submit accommodation preference.");
        return;
      }
      setReference(data.enquiry?.reference || "RECEIVED");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="accommodation"
      className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#0f5c52]">
            Stays Along Your Route
          </span>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
            Accommodation Options
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Verified properties matched directly to the localities on this itinerary.
            Choose preferred stays, pick a comfort tier, or let Go Nepal arrange everything.
          </p>
        </div>
        <Link
          href="/hotels"
          className="text-xs font-bold uppercase tracking-wider text-[#0f5c52] hover:underline"
        >
          Browse All Hotels &rarr;
        </Link>
      </div>

      {/* Mode Switcher: A / B / C */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {[
          {
            id: "SPECIFIC_HOTELS" as const,
            label: "Option A · Pick Per Stop",
            desc: "Select specific hotels below",
          },
          {
            id: "CATEGORY_PREFERENCE" as const,
            label: "Option B · By Category",
            desc: "Luxury, boutique, comfort, or lodge",
          },
          {
            id: "LET_GO_NEPAL_ARRANGE" as const,
            label: "Option C · Let Us Arrange",
            desc: "Best available verified stays",
          },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setMode(opt.id)}
            className={`rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
              mode === opt.id
                ? "border-[#0f5c52] bg-[#eef6f5] text-[#0f1c2e]"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
            }`}
          >
            <span className="block text-xs font-bold">{opt.label}</span>
            <span className="block text-[11px] text-slate-500 mt-0.5">{opt.desc}</span>
          </button>
        ))}
      </div>

      {mode === "CATEGORY_PREFERENCE" && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <label className="block text-xs font-bold text-slate-700">
            Preferred Accommodation Tier
          </label>
          <select
            value={categoryPref}
            onChange={(e) => setCategoryPref(e.target.value)}
            className="mt-1.5 w-full sm:w-80 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e]"
          >
            <option>Ultra-Luxury / Heritage Palace</option>
            <option>Five-Star &amp; Luxury Resort</option>
            <option>Comfort / Boutique</option>
            <option>Mountain Lodge / Trekking Lodge</option>
            <option>Standard / Pilgrimage Guesthouse</option>
          </select>
        </div>
      )}

      {/* Stops & Matched Hotels */}
      <div className="space-y-4">
        {stops.map((stop) => (
          <div
            key={stop.routeStopId}
            className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-[#0f5c52] text-[11px] font-bold text-white">
                  {stop.stopOrder}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-[#0f1c2e]">
                  {stop.stopName}
                </h3>
                {stop.isOvernight && (
                  <span className="rounded-full bg-[#eef6f5] px-2 py-0.5 text-[10px] font-bold uppercase text-[#0f5c52]">
                    Overnight Stop
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-[#0f5c52]" />
                {stop.hotels.length}{" "}
                {stop.hotels.length === 1 ? "property" : "properties"}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {stop.hotels.map((hotel) => {
                const isSelected = selectedByStop[stop.routeStopId] === hotel.id;
                return (
                  <div
                    key={hotel.id}
                    className={`flex flex-col overflow-hidden rounded-xl border transition-colors ${
                      isSelected && mode === "SPECIFIC_HOTELS"
                        ? "border-[#0f5c52] bg-[#eef6f5]/50 ring-1 ring-[#0f5c52]"
                        : "border-slate-200 bg-slate-50/40"
                    }`}
                  >
                    <Link
                      href={hotel.href}
                      className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 block"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={hotel.primaryImage}
                        alt={hotel.primaryImageAlt}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col p-3">
                      <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-[#0f5c52]">
                        <span className="truncate">{hotel.internalCategory}</span>
                        {hotel.officialStarRating ? (
                          <span className="inline-flex items-center gap-0.5 shrink-0">
                            <Star className="h-3 w-3 fill-current" />
                            {hotel.officialStarRating}★
                          </span>
                        ) : null}
                      </div>
                      <Link
                        href={hotel.href}
                        className="mt-1 text-sm font-bold text-[#0f1c2e] hover:text-[#0f5c52] line-clamp-1"
                      >
                        {hotel.name}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {hotel.propertyType} ·{" "}
                        {hotel.priceStatus === "REQUEST_QUOTE" || !hotel.startingRateAmount
                          ? "Request a Quote"
                          : `${hotel.startingRateCurrency || "USD"} ${hotel.startingRateAmount}`}
                      </p>

                      {mode === "SPECIFIC_HOTELS" && (
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedByStop((prev) => ({
                              ...prev,
                              [stop.routeStopId]: isSelected ? "" : hotel.id,
                            }))
                          }
                          className={`mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#0f5c52] text-white"
                              : "border border-slate-200 bg-white text-slate-700 hover:border-[#0f5c52]"
                          }`}
                        >
                          <BedDouble className="h-3 w-3" />
                          {isSelected ? "Selected for Stay" : "Prefer This Stay"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Inline Stay Quote Submission */}
      {reference ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#0f1c2e]">
          <CheckCircle2 className="h-5 w-5 text-[#0f5c52] shrink-0" />
          <span>
            Accommodation enquiry received (Ref:{" "}
            <strong className="font-mono text-[#0f5c52]">{reference}</strong>). We will
            confirm live room availability alongside your itinerary.
          </span>
        </div>
      ) : showForm ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3"
        >
          <h3 className="text-sm font-bold text-[#0f1c2e]">
            Request Accommodation Quote for {tripName}
          </h3>
          {error && (
            <p className="text-xs font-semibold text-rose-600">{error}</p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              required
              type="text"
              placeholder="Full Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <input
              type="tel"
              placeholder="Phone / WhatsApp"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0f5c52] px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "Sending..." : "Submit Stay Preference"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-semibold text-slate-600 hover:text-[#0f1c2e] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#0f5c52] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0b4740] transition-colors cursor-pointer"
          >
            <BedDouble className="h-4 w-4" />
            Request Quote for Selected Stays
          </button>
        </div>
      )}
    </section>
  );
}
