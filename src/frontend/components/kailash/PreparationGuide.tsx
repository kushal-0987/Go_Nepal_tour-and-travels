"use client";

import { useState } from "react";
import {
  KAILASH_PREPARATION_GUIDANCE,
  type KailashRouteRecord,
} from "@/backend/data/kailash-mansarovar";

export default function PreparationGuide({
  route,
}: {
  route?: KailashRouteRecord;
}) {
  const g = KAILASH_PREPARATION_GUIDANCE;
  const [openAccordion, setOpenAccordion] = useState<string>("documents");
  const [lightboxImg, setLightboxImg] = useState<{
    src: string;
    caption: string;
  } | null>(null);

  function toggleAcc(id: string) {
    setOpenAccordion((prev) => (prev === id ? "" : id));
  }

  return (
    <div id="preparation" className="scroll-mt-40 space-y-10">
      {/* SECTION 14A — Always-Accessible Health & Altitude Safety (Never Hidden) */}
      <section className="border-t border-slate-200/80 pt-9 space-y-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
            High-Altitude Medical Awareness
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
            Health &amp; Altitude Safety (Up to 5,630 m)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
            {g.healthAndSafety.intro}
          </p>
        </div>

        {/* AMS Severity Table / Stacked Mobile Cards */}
        <div className="hidden sm:block rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#0f1c2e] text-white">
              <tr>
                <th className="p-3 font-bold">Severity</th>
                <th className="p-3 font-bold">Common Symptoms</th>
                <th className="p-3 font-bold">Field Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {g.healthAndSafety.amsTable.map((row) => (
                <tr key={row.severity}>
                  <td className="p-3 font-extrabold text-[#0f1c2e]">
                    {row.severity}
                  </td>
                  <td className="p-3 text-slate-700">{row.symptoms}</td>
                  <td className="p-3 text-[#0f766e] font-semibold">
                    {row.response}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="sm:hidden space-y-2.5">
          {g.healthAndSafety.amsTable.map((row) => (
            <div
              key={row.severity}
              className="rounded-xl bg-[#f4f7f9] border border-slate-200 p-3.5 text-xs space-y-1"
            >
              <strong className="block font-extrabold text-[#0f1c2e]">
                {row.severity} AMS
              </strong>
              <p className="text-slate-600">{row.symptoms}</p>
              <p className="text-[#0f766e] font-semibold">{row.response}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="rounded-xl bg-[#eaf4f2]/70 border border-[#0f766e]/20 p-4 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
              What Our Team Provides
            </h3>
            <ul className="space-y-1.5 text-xs text-[#0f1c2e]">
              {g.healthAndSafety.weProvide.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#0f766e] font-bold">&#10003;</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-[#f4f7f9] border border-slate-200 p-4 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0f1c2e]">
              Pilgrim Precautions
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {g.healthAndSafety.youShould.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#0f766e] font-bold">&bull;</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 15 — Numbered Booking Process */}
      <section className="border-t border-slate-200/80 pt-9 space-y-5">
        <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
          Advance Booking Procedure
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6">
          {g.bookingSteps.map((st, idx) => (
            <div
              key={st.step}
              className="relative flex flex-col gap-2 pb-4 border-b border-slate-200/80"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 rounded-full bg-[#f97316] text-white text-xs font-black items-center justify-center shadow-xs shrink-0">
                    {st.step.toString().padStart(2, "0")}
                  </span>
                  {idx < g.bookingSteps.length - 1 && (
                    <span
                      className="text-[#f97316] text-sm font-black"
                      aria-hidden="true"
                    >
                      &rarr;
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold text-[#0f766e]">
                  {st.timing}
                </span>
              </div>
              <strong className="block text-[15px] font-extrabold text-[#0f1c2e]">
                {st.title}
              </strong>
              <p className="text-[13px] text-slate-600 leading-relaxed">
                {st.detail}
              </p>
            </div>
          ))}
        </div>
        <p className="text-[13px] text-slate-500 italic">{g.bookingTimelineNote}</p>
      </section>

      {/* SECTION 14B & 16 — Expandable Preparation, Carry Items & Terms Accordions */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-2xs space-y-3">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mb-2">
          Preparation, Packing &amp; Booking Terms
        </h2>

        {[
          {
            id: "documents",
            title: "1. Passport, Permits & Age Limit (Max 70 Years)",
            content: (
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {g.documentsAndAge.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#0f766e] font-bold">&bull;</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            id: "fitness",
            title: "2. Physical Preparation & Travel Insurance",
            content: (
              <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>{g.fitnessGuidance}</p>
                <p className="font-semibold text-[#0f1c2e]">
                  Insurance: {g.termsAndConditions.insuranceRequirement}
                </p>
              </div>
            ),
          },
          {
            id: "clothing",
            title: "3. Recommended Clothing, Gear & Medicines Carry List",
            content: (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
                <div className="rounded-xl bg-[#f4f7f9] p-3.5 space-y-1.5">
                  <strong className="block text-[#0f1c2e] font-bold">
                    Documents &amp; Base Layers
                  </strong>
                  <ul className="space-y-1">
                    {g.carryItems.documentsAndBaseClothing.map((c, i) => (
                      <li key={i}>&bull; {c}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-[#f4f7f9] p-3.5 space-y-1.5">
                  <strong className="block text-[#0f1c2e] font-bold">
                    Outerwear &amp; Accessories
                  </strong>
                  <ul className="space-y-1">
                    {g.carryItems.layeringAndAccessories.map((c, i) => (
                      <li key={i}>&bull; {c}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-[#f4f7f9] p-3.5 space-y-1.5">
                  <strong className="block text-[#0f1c2e] font-bold">
                    Medicines &amp; Personal Kit
                  </strong>
                  <ul className="space-y-1">
                    {g.carryItems.medicinesAndHygiene.map((c, i) => (
                      <li key={i}>&bull; {c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ),
          },
          {
            id: "culture",
            title: "4. Cultural Etiquette & Local Practices in Xizang",
            content: (
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {g.culturalPractices.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#0f766e] font-bold">&bull;</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            id: "checklist",
            title: "5. Pre-Departure Countdown Checklist",
            content: (
              <div className="space-y-2 text-xs sm:text-sm">
                {g.preDepartureChecklist.map((row) => (
                  <div
                    key={row.timing}
                    className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 rounded-xl bg-[#f4f7f9] p-3"
                  >
                    <strong className="w-36 shrink-0 text-[#0f766e]">
                      {row.timing}
                    </strong>
                    <span className="text-slate-700">{row.action}</span>
                  </div>
                ))}
              </div>
            ),
          },
          {
            id: "terms",
            title: "6. Cancellation Schedule, Authorities & Liability Terms",
            content: (
              <div className="space-y-3 text-xs sm:text-sm text-slate-700">
                <p className="font-semibold text-[#0f1c2e]">
                  {g.termsAndConditions.cancellationRule}
                </p>
                <div className="space-y-1.5">
                  {g.termsAndConditions.cancellationSchedule.map((c) => (
                    <div
                      key={c.timing}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f4f7f9] px-3.5 py-2"
                    >
                      <span>{c.timing}</span>
                      <strong className="text-[#0f1c2e]">{c.charge}</strong>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed pt-1">
                  {g.termsAndConditions.authorityAndLiabilityNote}
                </p>
              </div>
            ),
          },
        ].map((acc) => {
          const isOpen = openAccordion === acc.id;
          return (
            <div
              key={acc.id}
              className="rounded-xl border border-slate-200 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleAcc(acc.id)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-[#f4f7f9] hover:bg-[#eaf4f2]/70 text-left transition-colors"
              >
                <strong className="text-xs sm:text-sm font-bold text-[#0f1c2e]">
                  {acc.title}
                </strong>
                <span className="text-base font-bold text-[#0f766e]">
                  <svg
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#0f766e]" : "text-slate-500"
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </button>
              {isOpen && <div className="p-4 bg-white">{acc.content}</div>}
            </div>
          );
        })}
      </section>

      {/* SECTION 18 — Gallery with Working Lightbox (when route is passed) */}
      {route && route.gallery.length > 0 && (
        <section
          id="gallery"
          className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-2xs space-y-4"
        >
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
            Route Landscape Gallery
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {route.gallery.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setLightboxImg(img)}
                className="group relative h-36 sm:h-40 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={img.caption}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2 text-[10.5px] font-medium text-white line-clamp-2">
                  {img.caption}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full rounded-2xl bg-white overflow-hidden shadow-2xl"
          >
            <div className="relative bg-slate-900 max-h-[72vh] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxImg.src}
                alt={lightboxImg.caption}
                className="w-full h-full max-h-[72vh] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                aria-label="Close image preview"
                className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/95 text-[#0f1c2e] font-bold grid place-items-center shadow"
              >
                &times;
              </button>
            </div>
            <div className="p-4 text-xs sm:text-sm font-semibold text-[#0f1c2e]">
              {lightboxImg.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
