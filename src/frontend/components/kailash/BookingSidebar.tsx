"use client";

import { useState } from "react";
import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";
import type { SiteSettingDTO } from "@/backend/lib/types";

export interface BookingSelectionState {
  selectedDate: string;
  setSelectedDate: (val: string) => void;
  travellers: number;
  setTravellers: (val: number) => void;
  nationalityTier: string;
  setNationalityTier: (val: string) => void;
}

export default function BookingSidebar({
  route,
  settings,
  bookingState,
}: {
  route: KailashRouteRecord;
  settings: SiteSettingDTO;
  bookingState: BookingSelectionState;
}) {
  const {
    selectedDate,
    setSelectedDate,
    travellers,
    setTravellers,
    nationalityTier,
    setNationalityTier,
  } = bookingState;

  const [showReserveForm, setShowReserveForm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    reference?: string;
    error?: string;
  } | null>(null);

  const cleanWa = (settings.whatsappNumber || settings.contactPhone || "")
    .replace(/[^+\d]/g, "")
    .replace(/^\+/, "");
  const contactEmail = settings.contactEmail || "info@gonepalexpedition.com";
  const contactPhone = settings.contactPhone || "+977-1-4700000";

  const activeDateLabel =
    selectedDate || route.departures2027[0]?.dateLabel || "Flexible 2027 Batch";

  const enquirySummaryText = [
    `Kailash Mansarovar Yatra 2027 Enquiry`,
    `Route: ${route.code} — ${route.routeName} (${route.durationLabel})`,
    `Origin: ${route.startLocation} -> ${route.endLocation}`,
    `Preferred Departure: ${activeDateLabel}`,
    `Travellers: ${travellers}`,
    `Category: ${nationalityTier}`,
  ].join("\n");

  const whatsappHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(enquirySummaryText)}`
    : `mailto:${contactEmail}?subject=${encodeURIComponent(
        `[${route.code}] ${route.routeName} Enquiry`
      )}&body=${encodeURIComponent(enquirySummaryText)}`;

  const mailtoHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
    `[${route.code}] Kailash Mansarovar Yatra (${activeDateLabel}) — ${travellers} Pax`
  )}&body=${encodeURIComponent(enquirySummaryText)}`;

  async function handleOfflineReservation(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "TRIP_INQUIRY",
          fullName,
          email,
          phone: phone || null,
          interest: `Kailash Mansarovar Yatra (${route.code})`,
          routeName: `${route.code} — ${route.routeName} (${route.durationLabel})`,
          tripSlug: "kailash-mansarovar-yatra",
          groupSize: travellers,
          message: [
            `Route Code: ${route.code}`,
            `Duration: ${route.durationLabel}`,
            `Preferred 2027 Departure: ${activeDateLabel}`,
            `Pricing Category: ${nationalityTier}`,
            notes ? `Notes: ${notes}` : "",
          ]
            .filter(Boolean)
            .join(" | "),
          sourcePage: `/destinations/kailash-mansarovar-yatra/${route.slug}`,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reference?: string;
        error?: string;
      };
      if (res.ok && json.ok) {
        setResult({ ok: true, reference: json.reference });
        setFullName("");
        setEmail("");
        setPhone("");
        setNotes("");
      } else {
        setResult({
          ok: false,
          error: json.error || "Could not submit reservation. Please try WhatsApp or email.",
        });
      }
    } catch {
      setResult({
        ok: false,
        error: "Network error while submitting reservation.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      id="booking-enquiry"
      className="rounded-2xl bg-white border border-slate-200/95 p-5 sm:p-6 shadow-md space-y-4"
    >
      {/* Header */}
      <div className="border-b border-slate-100 pb-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf4f2] px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#0f766e]">
            Direct Nepal Operator &middot; {route.code}
          </span>
          <span className="text-xs font-bold text-slate-500">
            {route.durationLabel}
          </span>
        </div>
        <h2 className="font-serif text-2xl font-bold text-[#0f1c2e] mt-2">
          Book This Trip
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {route.code} &mdash; {route.routeName} ({route.startLocation})
        </p>
      </div>

      {/* Pricing Summary Box */}
      <div className="rounded-xl bg-[#f4f7f9] border border-[#0f766e]/20 p-4">
        <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          2027 Package Tariff
        </span>
        {route.publicPricingApproved ? (
          <strong className="block text-xl font-extrabold text-[#0f766e] mt-0.5">
            Approved Tariff Available
          </strong>
        ) : (
          <div className="mt-0.5">
            <strong className="block text-lg font-extrabold text-[#0f766e]">
              Request Current Pricing
            </strong>
            <span className="block text-[13px] text-slate-600 mt-1 leading-snug">
              Receive verified 2027 group or private quotation for {travellers}{" "}
              {travellers === 1 ? "pilgrim" : "pilgrims"} ({nationalityTier}).
            </span>
          </div>
        )}
      </div>

      {/* Booking Selectors */}
      <div className="space-y-3.5 text-[13px]">
        <div>
          <label className="block font-bold text-[#0f1c2e] mb-1.5">
            1. Preferred Departure Calendar ({route.code})
          </label>
          <input
            type="date"
            min="2027-04-01"
            max="2027-10-31"
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            aria-label="Preferred Departure Calendar"
            className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3.5 py-2.5 text-[13px] font-bold text-[#0f1c2e] outline-none focus:border-[#0f766e] cursor-pointer"
          />
          <p className="mt-1.5 text-xs text-slate-600">
            Selected batch:{" "}
            <strong className="text-[#0f766e]">{activeDateLabel}</strong>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-[#0f1c2e] mb-1.5">
              2. Travellers
            </label>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-2 py-1.5">
              <button
                type="button"
                onClick={() => setTravellers(Math.max(1, travellers - 1))}
                aria-label="Decrease travellers"
                className="h-7 w-7 rounded-lg bg-[#f4f7f9] hover:bg-[#0f766e] text-[#0f1c2e] hover:text-white grid place-items-center transition-colors cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <strong className="text-[13px] font-extrabold text-[#0f1c2e]">
                {travellers} Pax
              </strong>
              <button
                type="button"
                onClick={() => setTravellers(Math.min(40, travellers + 1))}
                aria-label="Increase travellers"
                className="h-7 w-7 rounded-lg bg-[#f4f7f9] hover:bg-[#0f766e] text-[#0f1c2e] hover:text-white grid place-items-center transition-colors cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#0f1c2e] mb-1.5">
              3. Nationality Tier
            </label>
            <select
              value={nationalityTier}
              onChange={(e) => setNationalityTier(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-[13px] font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
            >
              <option value="Indian Nationals · Group Joining">
                Indian Nationals (Joining)
              </option>
              <option value="Indian Nationals · Private (11–20)">
                Indian Private (11–20)
              </option>
              <option value="NRIs / Foreign Nationals">
                NRIs / Foreign Nationals
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Three Action Buttons */}
      <div className="space-y-2 pt-1">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#0f766e] hover:bg-[#0d5c56] px-4 py-3 text-xs font-extrabold text-white shadow-xs transition-colors"
        >
          <span>Book / Enquire via WhatsApp</span>
          <span>&rarr;</span>
        </a>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={mailtoHref}
            className="flex items-center justify-center rounded-xl border border-slate-200 hover:border-[#0f766e] bg-white px-3 py-2.5 text-xs font-bold text-[#0f1c2e] hover:text-[#0f766e] transition-colors"
          >
            Email Enquiry
          </a>
          <button
            type="button"
            onClick={() => setShowReserveForm((prev) => !prev)}
            className="flex items-center justify-center rounded-xl border border-[#0f766e]/30 bg-[#eaf4f2] hover:bg-[#0f766e] px-3 py-2.5 text-xs font-bold text-[#0f766e] hover:text-white transition-colors"
          >
            {showReserveForm ? "Hide Form" : "Reserve Offline"}
          </button>
        </div>
      </div>

      {/* Expandable Offline Reservation Form -> POST /api/inquiries */}
      {showReserveForm && (
        <form
          onSubmit={handleOfflineReservation}
          className="rounded-xl bg-[#f4f7f9] border border-slate-200 p-3.5 space-y-2.5 text-xs"
        >
          <strong className="block text-[#0f1c2e] font-bold">
            Offline Reservation &amp; Pricing Request ({route.code})
          </strong>
          {result?.ok ? (
            <div className="rounded-lg bg-white border border-[#0f766e]/30 p-3 text-center space-y-1">
              <strong className="block text-[#0f766e]">
                Enquiry Logged: {result.reference}
              </strong>
              <p className="text-[11px] text-slate-600">
                Our Kailash desk will reply with current 2027 pricing and permit
                availability.
              </p>
            </div>
          ) : (
            <>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name (as on passport)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-[#0f766e]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-[#0f766e]"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp Number"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-[#0f766e]"
              />
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Questions or special requirements..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-[#0f766e]"
              />
              {result?.error && (
                <p className="text-rose-600 font-semibold">{result.error}</p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#0f1c2e] hover:bg-[#0f766e] py-2.5 font-bold text-white transition-colors"
              >
                {submitting ? "Submitting..." : "Submit Offline Reservation"}
              </button>
            </>
          )}
        </form>
      )}

      {/* Trust & Operator Contact Block */}
      <div className="pt-3 border-t border-slate-100 space-y-2 text-[11.5px] text-slate-600">
        <div className="flex items-center gap-2">
          <span className="text-[#0f766e] font-bold">&#10003;</span>
          <span>CIPSC Travel Invitation Letter &amp; Xizang permit handling</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#0f766e] font-bold">&#10003;</span>
          <span>Medical oxygen, pulse oximeter &amp; pure vegetarian meals</span>
        </div>

        <div className="rounded-xl bg-[#f4f7f9] p-3 mt-2 space-y-1">
          <strong className="block text-xs font-bold text-[#0f1c2e]">
            Need assistance? Talk to a Kailash Expert
          </strong>
          <p className="text-[11px] text-slate-600">
            Phone:{" "}
            <a
              href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
              className="font-bold text-[#0f1c2e] hover:text-[#0f766e]"
            >
              {contactPhone}
            </a>
          </p>
          <p className="text-[11px] text-slate-600 break-all">
            Email:{" "}
            <a
              href={`mailto:${contactEmail}`}
              className="font-bold text-[#0f766e] hover:underline"
            >
              {contactEmail}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
