"use client";

import { useState } from "react";
import type { VehicleRecord } from "@/backend/data/vehicles";
import type { SiteSettingDTO } from "@/backend/lib/types";

export default function VehicleBookingSidebar({
  vehicle,
  settings,
}: {
  vehicle: VehicleRecord;
  settings: SiteSettingDTO;
}) {
  const [pickup, setPickup] = useState("Kathmandu");
  const [dropoff, setDropoff] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("08:00");
  const [returnDate, setReturnDate] = useState("");
  const [journeyType, setJourneyType] = useState<
    "One-Way" | "Round Trip" | "Multi-Stop"
  >("One-Way");
  const [passengers, setPassengers] = useState(
    Math.min(4, vehicle.passengerCapacity)
  );
  const [luggage, setLuggage] = useState("");
  const [notes, setNotes] = useState("");
  const [showContact, setShowContact] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    reference?: string;
    error?: string;
  } | null>(null);

  const todayIso = new Date().toISOString().split("T")[0];
  const cleanWa = (settings.whatsappNumber || settings.contactPhone || "")
    .replace(/[^+\d]/g, "")
    .replace(/^\+/, "");
  const contactEmail = settings.contactEmail || "info@gonepalexpedition.com";
  const contactPhone = settings.contactPhone || "+977-9823456678";

  const summaryText = [
    `Vehicle Rental Quote Request`,
    `Vehicle: ${vehicle.name} (${vehicle.categoryLabel})`,
    `Journey: ${journeyType}`,
    `Route: ${pickup || "Kathmandu"} -> ${dropoff || "Custom Destination"}`,
    `Pickup: ${pickupDate || "Flexible"} at ${pickupTime}`,
    returnDate ? `Return: ${returnDate}` : "",
    `Passengers: ${passengers} (max ${vehicle.passengerCapacity})`,
    luggage ? `Luggage: ${luggage}` : "",
    notes ? `Notes: ${notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(summaryText)}`
    : `mailto:${contactEmail}?subject=${encodeURIComponent(
        `Vehicle Rental Quote: ${vehicle.name}`
      )}&body=${encodeURIComponent(summaryText)}`;

  const mailtoHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
    `Vehicle Rental Quote: ${vehicle.name} (${journeyType})`
  )}&body=${encodeURIComponent(summaryText)}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "CUSTOM_TRIP",
          fullName,
          email,
          phone: phone || null,
          interest: `Vehicle Rental — ${vehicle.name}`,
          routeName: `${pickup} → ${dropoff || "Custom Destination"} (${journeyType})`,
          preferredDate: pickupDate || null,
          groupSize: passengers,
          message: summaryText,
          sourcePage: `/vehicle-rental/${vehicle.slug}`,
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
          error:
            json.error || "Could not submit quote request. Try WhatsApp or email.",
        });
      }
    } catch {
      setResult({
        ok: false,
        error: "Network error while sending quote request.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      id="vehicle-booking"
      className="rounded-3xl border border-[#0f766e]/20 bg-white overflow-hidden shadow-[0_14px_38px_rgba(15,28,46,0.08)]"
    >
      {/* Signature Light Alpine-Teal Header (Matches Website Theme) */}
      <div className="bg-gradient-to-br from-[#eaf4f2] via-[#f4f9f8] to-white border-b border-[#0f766e]/15 px-5 py-4 text-[#0f1c2e]">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center rounded-full bg-[#0f766e]/10 border border-[#0f766e]/25 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0f766e]">
            {vehicle.categoryLabel}
          </span>
          <span className="text-[11px] font-bold text-slate-500">
            Max {vehicle.passengerCapacity} Pax &middot; {vehicle.driveType}
          </span>
        </div>
        <h2 className="font-serif text-2xl font-bold text-[#0f1c2e] leading-tight">
          {vehicle.name}
        </h2>
        <div className="mt-2 pt-2 border-t border-[#0f766e]/12 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-semibold">Rental Rate</span>
          <strong className="font-extrabold text-[#0f766e]">
            {vehicle.publicRateUsd
              ? `$${vehicle.publicRateUsd.toLocaleString("en-US")} USD`
              : "Request a Quote"}
          </strong>
        </div>
      </div>

      <div className="p-5 space-y-3 text-xs">
        {result?.ok ? (
          <div className="rounded-2xl bg-[#eaf4f2] border border-[#0f766e]/25 p-5 text-center space-y-2">
            <span className="inline-flex h-9 w-9 rounded-full bg-[#0f766e] text-white font-bold items-center justify-center">
              &#10003;
            </span>
            <strong className="block text-xs uppercase tracking-wider text-[#0f766e]">
              Quotation Request Logged
            </strong>
            <div className="font-mono text-sm font-extrabold text-[#0f1c2e]">
              {result.reference}
            </div>
            <p className="text-[11.5px] text-slate-600 leading-relaxed">
              This is an enquiry (not a confirmed reservation yet). Our Kathmandu
              transport desk will reply with availability and a written quotation.
            </p>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setShowContact(false);
              }}
              className="mt-1 rounded-full bg-[#0f766e] px-4 py-1.5 font-bold text-white cursor-pointer"
            >
              Send Another Request
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2.5">
            {/* Journey Type Tabs */}
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#f4f7f9] p-1 border border-slate-200/70">
              {(["One-Way", "Round Trip", "Multi-Stop"] as const).map((jt) => (
                <button
                  key={jt}
                  type="button"
                  onClick={() => setJourneyType(jt)}
                  className={`rounded-lg py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                    journeyType === jt
                      ? "bg-[#0f766e] text-white shadow-2xs"
                      : "text-slate-600 hover:text-[#0f1c2e]"
                  }`}
                >
                  {jt}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Pickup
                </label>
                <input
                  type="text"
                  required
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="Kathmandu / Airport"
                  className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2 font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Destination
                </label>
                <input
                  type="text"
                  required
                  value={dropoff}
                  onChange={(e) => setDropoff(e.target.value)}
                  placeholder="Pokhara, Custom..."
                  className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2 font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Pickup Date
                </label>
                <input
                  type="date"
                  min={todayIso}
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-2.5 py-2 font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Pickup Time
                </label>
                <input
                  type="time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-2.5 py-2 font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
              </div>
            </div>

            {journeyType !== "One-Way" && (
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Return Date (Optional)
                </label>
                <input
                  type="date"
                  min={pickupDate || todayIso}
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2 font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Passengers
                </label>
                <input
                  type="number"
                  min={1}
                  max={vehicle.passengerCapacity}
                  value={passengers}
                  onChange={(e) =>
                    setPassengers(
                      Math.min(
                        vehicle.passengerCapacity,
                        Math.max(1, Number(e.target.value) || 1)
                      )
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2 font-bold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Luggage
                </label>
                <input
                  type="text"
                  value={luggage}
                  onChange={(e) => setLuggage(e.target.value)}
                  placeholder="e.g. 4 duffels"
                  className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2 font-medium text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                />
              </div>
            </div>

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Stops, flight number, child seat, or special instructions..."
              className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2 text-[#0f1c2e] outline-none focus:border-[#0f766e]"
            />

            {showContact ? (
              <div className="space-y-2 pt-1">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-[#0f766e]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-[#0f766e]"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp Number"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-[#0f766e]"
                />
                {result?.error && (
                  <p className="text-rose-600 font-semibold">{result.error}</p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#0f766e] hover:bg-[#0d5c56] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? "Sending..." : "Submit Quote Request →"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowContact(true)}
                className="w-full rounded-xl bg-[#0f766e] hover:bg-[#0d5c56] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-xs transition-colors cursor-pointer"
              >
                Request a Quote &rarr;
              </button>
            )}

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center rounded-xl border border-[#0f766e]/30 bg-[#eaf4f2] hover:bg-[#0f766e] py-2 font-bold text-[#0f766e] hover:text-white transition-colors"
              >
                WhatsApp
              </a>
              <a
                href={mailtoHref}
                className="flex items-center justify-center rounded-xl border border-slate-200 hover:border-[#0f766e] bg-white py-2 font-bold text-[#0f1c2e] hover:text-[#0f766e] transition-colors"
              >
                Email Enquiry
              </a>
            </div>
          </form>
        )}

        <div className="pt-2.5 border-t border-slate-100 space-y-1 text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="text-[#0f766e] font-bold">&#10003;</span>
            <span>Includes licensed driver &middot; Transparent written quote</span>
          </div>
          <div className="text-center pt-1 text-slate-500">
            Call desk:{" "}
            <a
              href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
              className="font-bold text-[#0f1c2e] hover:text-[#0f766e]"
            >
              {contactPhone}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
