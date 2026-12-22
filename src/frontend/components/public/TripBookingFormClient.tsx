"use client";

import { useState } from "react";
import type { TripDepartureDTO } from "@/backend/lib/types";

export default function TripBookingFormClient({
  tripSlug,
  tripName,
  unitPriceUsd,
  departures,
  badge,
  days,
  groupMax,
  seasonLabel,
}: {
  tripSlug: string;
  tripName: string;
  unitPriceUsd: number;
  departures: TripDepartureDTO[];
  badge?: string | null;
  days?: number;
  groupMax?: number;
  seasonLabel?: string;
}) {
  const [departureId, setDepartureId] = useState<string>("custom");
  const [customDate, setCustomDate] = useState("");
  const todayIso = new Date().toISOString().split("T")[0];
  const [travellers, setTravellers] = useState(2);
  const [showDetails, setShowDetails] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    reference?: string;
    totalAmount?: number;
    error?: string;
  } | null>(null);

  const safeTravellers = Math.max(1, travellers);
  const estimatedTotal = unitPriceUsd * safeTravellers;
  const depositAmount = Math.round(estimatedTotal * 0.2);

  const selectedDep = departures.find((d) => d.id === departureId);
  const dateText = selectedDep
    ? new Date(selectedDep.startDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : customDate || "Flexible Date";

  const whatsappHref = `https://wa.me/9779823456678?text=${encodeURIComponent(
    `Namaste Go Nepal! I would like to book:\n• Trip: ${tripName}\n• Preferred Date: ${dateText}\n• Trekkers: ${safeTravellers}\n• Est. Total: $${estimatedTotal.toLocaleString("en-US")}`
  )}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripSlug,
          departureId:
            departureId && departureId !== "custom" ? departureId : null,
          departureDate:
            departureId === "custom" || !departureId
              ? customDate || null
              : null,
          isCustomDate: departureId === "custom" || !departureId,
          travellers: safeTravellers,
          name,
          email,
          phone: phone || null,
          notes: notes || null,
          sourcePage: `/destinations/${tripSlug}`,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        totalAmount?: number;
        error?: string;
      };

      if (res.ok && json.ok) {
        setResult({
          ok: true,
          reference: json.reference,
          totalAmount: json.totalAmount ?? estimatedTotal,
        });
      } else {
        const inqRes = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "TRIP_INQUIRY",
            fullName: name,
            email,
            phone: phone || null,
            interest: tripName,
            routeName: tripName,
            tripSlug,
            preferredDate: customDate || null,
            groupSize: safeTravellers,
            message: notes || null,
            sourcePage: `/destinations/${tripSlug}`,
          }),
        });
        const inqJson = (await inqRes.json()) as {
          ok: boolean;
          reference?: string;
          error?: string;
        };
        if (inqRes.ok && inqJson.ok) {
          setResult({
            ok: true,
            reference: inqJson.reference,
            totalAmount: estimatedTotal,
          });
        } else {
          setResult({
            ok: false,
            error:
              json.error ||
              inqJson.error ||
              "Unable to reserve right now. Please try WhatsApp or email.",
          });
        }
      }
    } catch {
      setResult({
        ok: false,
        error: "Network error while submitting booking.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-[#0f766e]/20 bg-white overflow-hidden shadow-[0_14px_38px_rgba(15,28,46,0.08)]">
      {/* Top Signature Light Alpine-Teal Price Banner (Matches Website Theme) */}
      <div className="bg-gradient-to-br from-[#eaf4f2] via-[#f4f9f8] to-white border-b border-[#0f766e]/15 px-6 py-5 text-[#0f1c2e]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f766e]/10 border border-[#0f766e]/25 px-3 py-0.5 text-[11px] font-bold text-[#0f766e]">
            &#9733; {badge || "Direct Operator"}
          </span>
          {groupMax ? (
            <span className="text-[11px] font-bold text-slate-500">
              Max {groupMax} Pax
            </span>
          ) : null}
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-xs font-semibold text-slate-500">From</span>
          <strong className="text-4xl font-extrabold tracking-tight text-[#0f1c2e]">
            ${unitPriceUsd.toLocaleString("en-US")}
          </strong>
          <span className="text-xs font-semibold text-slate-500">
            / person
          </span>
        </div>

        {(days || seasonLabel) && (
          <div className="mt-3 pt-3 border-t border-[#0f766e]/12 flex items-center justify-between gap-3 text-[11.5px] text-slate-600">
            {days ? (
              <span className="font-bold text-[#0f1c2e]">
                {days} {days === 1 ? "Day" : "Days"} Itinerary
              </span>
            ) : (
              <span />
            )}
            {seasonLabel ? (
              <span className="inline-flex items-center rounded-full bg-[#fff4e8] border border-[#f7dec2] px-2.5 py-0.5 font-bold text-[#b45309] truncate">
                Best: {seasonLabel}
              </span>
            ) : null}
          </div>
        )}
      </div>

      {/* Interactive Booking Body */}
      <div className="p-6 space-y-4">
        {result?.ok ? (
          <div className="rounded-2xl bg-[#eaf4f2] border border-[#0f766e]/25 p-5 text-center space-y-2.5">
            <span className="inline-flex h-10 w-10 rounded-full bg-[#0f766e] text-white font-bold text-lg items-center justify-center">
              &#10003;
            </span>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
              Booking Request Received
            </div>
            <div className="font-mono text-base font-extrabold text-[#0f1c2e]">
              {result.reference}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Our Kathmandu desk has logged your request (Est. Total:{" "}
              <strong>
                ${(result.totalAmount ?? estimatedTotal).toLocaleString("en-US")}
              </strong>
              ).
            </p>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setShowDetails(false);
              }}
              className="mt-2 rounded-full bg-[#0f766e] px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Book Another Group
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {result?.error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {result.error}
              </div>
            )}

            {/* Departure Date — Interactive Calendar Picker */}
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                Preferred Departure
              </label>
              <input
                type="date"
                min={todayIso}
                value={customDate}
                onChange={(e) => {
                  setDepartureId("custom");
                  setCustomDate(e.target.value);
                }}
                aria-label="Preferred Departure Calendar"
                className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3.5 py-2.5 text-sm font-bold text-[#0f1c2e] outline-none focus:border-[#0f766e] cursor-pointer"
              />
              {departures.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {departures.slice(0, 3).map((dep) => {
                    const iso = new Date(dep.startDate)
                      .toISOString()
                      .split("T")[0];
                    const isPicked =
                      departureId === dep.id || customDate === iso;
                    return (
                      <button
                        key={dep.id}
                        type="button"
                        onClick={() => {
                          setDepartureId(dep.id);
                          setCustomDate(iso);
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[10.5px] font-bold border transition-colors cursor-pointer ${
                          isPicked
                            ? "bg-[#0f766e] border-[#0f766e] text-white"
                            : "bg-white border-slate-200 text-slate-600 hover:border-[#0f766e] hover:text-[#0f766e]"
                        }`}
                      >
                        {new Date(dep.startDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Traveller Stepper */}
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                Travellers
              </label>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#f4f7f9] px-2.5 py-1.5">
                <button
                  type="button"
                  onClick={() => setTravellers((t) => Math.max(1, t - 1))}
                  aria-label="Decrease travellers"
                  className="h-8 w-8 rounded-lg bg-white border border-slate-200 text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e] grid place-items-center transition-colors cursor-pointer"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <span className="text-sm font-extrabold text-[#0f1c2e]">
                  {safeTravellers} {safeTravellers === 1 ? "Trekker" : "Trekkers"}
                </span>
                <button
                  type="button"
                  onClick={() => setTravellers((t) => Math.min(24, t + 1))}
                  aria-label="Increase travellers"
                  className="h-8 w-8 rounded-lg bg-white border border-slate-200 text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e] grid place-items-center transition-colors cursor-pointer"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Live Price Breakdown */}
            <div className="rounded-xl bg-[#f4f7f9] border border-slate-200/70 p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  ${unitPriceUsd.toLocaleString("en-US")} &times;{" "}
                  {safeTravellers}{" "}
                  {safeTravellers === 1 ? "person" : "people"}
                </span>
                <strong className="text-[#0f1c2e]">
                  ${estimatedTotal.toLocaleString("en-US")}
                </strong>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>20% deposit to hold seats</span>
                <strong className="text-[#0f766e]">
                  ${depositAmount.toLocaleString("en-US")}
                </strong>
              </div>
              <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                <span className="font-extrabold text-[#0f1c2e]">
                  Estimated Total
                </span>
                <strong className="text-base font-extrabold text-[#0f766e]">
                  ${estimatedTotal.toLocaleString("en-US")} USD
                </strong>
              </div>
            </div>

            {/* Progressive Contact Details */}
            {showDetails ? (
              <div className="space-y-2.5 pt-1">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
                <input
                  type="tel"
                  placeholder="Phone / WhatsApp (Optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
                <textarea
                  rows={2}
                  placeholder="Dietary needs, heli add-ons, or questions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#0f766e] hover:bg-[#0d5c56] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? "Reserving Trek..." : "Confirm Booking Request →"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                className="w-full rounded-xl bg-[#0f766e] hover:bg-[#0d5c56] py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition-colors cursor-pointer"
              >
                Book / Request Quote &rarr;
              </button>
            )}

            {/* Quick WhatsApp Alternative */}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full rounded-xl border border-[#0f766e]/30 bg-[#eaf4f2] hover:bg-[#dff0ed] py-2.5 text-xs font-bold text-[#0f766e] transition-colors"
            >
              Chat on WhatsApp Instead
            </a>
          </form>
        )}

        {/* Compact Trust Footer */}
        <div className="pt-3 border-t border-slate-100 space-y-1.5 text-[11.5px] text-slate-600">
          <div className="flex items-center gap-2">
            <span className="text-[#0f766e] font-bold">&#10003;</span>
            <span>No payment charged now &middot; Pay 20% upon confirmation</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#0f766e] font-bold">&#10003;</span>
            <span>Direct local Sherpa desk &middot; Free date changes (30d)</span>
          </div>
          <div className="pt-1.5 text-center text-slate-500">
            Need help?{" "}
            <a
              href="tel:+9779823456678"
              className="font-bold text-[#0f1c2e] hover:text-[#0f766e]"
            >
              +977-9823456678
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
