"use client";

import { useState } from "react";
import { KAILASH_ROUTES } from "@/backend/data/kailash-mansarovar";
import type { SiteSettingDTO } from "@/backend/lib/types";

export default function KailashParentEnquiryCard({
  settings,
}: {
  settings: SiteSettingDTO;
}) {
  const [routeCode, setRouteCode] = useState("KKR");
  const [travellers, setTravellers] = useState(2);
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

  const selectedRoute =
    KAILASH_ROUTES.find((r) => r.code === routeCode) ?? KAILASH_ROUTES[0];
  const cleanWa = (settings.whatsappNumber || settings.contactPhone || "")
    .replace(/[^+\d]/g, "")
    .replace(/^\+/, "");
  const contactEmail = settings.contactEmail || "info@gonepalexpedition.com";

  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        `Kailash Mansarovar Yatra 2027 Enquiry — Route ${selectedRoute.code} (${selectedRoute.routeName}, ${selectedRoute.durationLabel}) for ${travellers} pilgrims.`
      )}`
    : `mailto:${contactEmail}`;

  async function handleSubmit(e: React.FormEvent) {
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
          interest: `Kailash Mansarovar Yatra (${selectedRoute.code})`,
          routeName: `${selectedRoute.code} — ${selectedRoute.routeName}`,
          tripSlug: "kailash-mansarovar-yatra",
          groupSize: travellers,
          message: notes || null,
          sourcePage: "/destinations/kailash-mansarovar-yatra",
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
          error: json.error || "Could not submit enquiry.",
        });
      }
    } catch {
      setResult({ ok: false, error: "Network error submitting enquiry." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="kailash-enquiry"
      className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-8 shadow-2xs"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
            2027 Pilgrimage Guidance Desk
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
            Need Help Choosing Between KKR, KHK, LKH &amp; LKJ?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Share your city of departure, group size, and preferred month (May
            to September 2027). Our Kailash specialists will recommend the right
            corridor and send current approved tariffs.
          </p>
          <div className="pt-2 flex flex-wrap gap-2.5">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full bg-[#0f766e] hover:bg-[#0d5c56] px-5 py-2.5 text-xs font-extrabold text-white transition-colors"
            >
              Chat on WhatsApp &rarr;
            </a>
            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex items-center rounded-full border border-slate-200 hover:border-[#0f766e] px-5 py-2.5 text-xs font-bold text-[#0f1c2e]"
            >
              Email {contactEmail}
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          {result?.ok ? (
            <div className="rounded-xl bg-[#eaf4f2] border border-[#0f766e]/25 p-6 text-center space-y-1.5">
              <strong className="block text-sm font-extrabold text-[#0f766e]">
                Enquiry Received &middot; Ref: {result.reference}
              </strong>
              <p className="text-xs text-slate-700">
                Thank you! Our Kailash Mansarovar coordinator will contact you
                shortly.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
            >
              <div>
                <label className="block font-bold text-[#0f1c2e] mb-1">
                  Preferred Route
                </label>
                <select
                  value={routeCode}
                  onChange={(e) => setRouteCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2.5 font-semibold text-[#0f1c2e]"
                >
                  {KAILASH_ROUTES.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.code} — {r.routeName} ({r.durationLabel}, from{" "}
                      {r.startLocation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#0f1c2e] mb-1">
                  Number of Pilgrims
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={travellers}
                  onChange={(e) =>
                    setTravellers(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2.5 font-semibold text-[#0f1c2e]"
                />
              </div>

              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your Full Name"
                className="rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2.5"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2.5"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp Number"
                className="sm:col-span-2 rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2.5"
              />
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred month (May–Sep 2027), nationality tier, or questions..."
                className="sm:col-span-2 rounded-xl border border-slate-200 bg-[#f4f7f9] px-3 py-2.5"
              />
              {result?.error && (
                <p className="sm:col-span-2 text-rose-600 font-semibold">
                  {result.error}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="sm:col-span-2 rounded-xl bg-[#0f766e] hover:bg-[#0d5c56] py-3 font-extrabold text-white transition-colors"
              >
                {submitting
                  ? "Sending Enquiry..."
                  : "Request 2027 Kailash Pricing & Route Advice"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
