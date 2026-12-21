"use client";

import Link from "next/link";
import type { VehicleRecord } from "@/backend/data/vehicles";
import type { SiteSettingDTO } from "@/backend/lib/types";
import TripFaqAccordionClient from "@/frontend/components/public/TripFaqAccordionClient";
import VehicleBookingSidebar from "@/frontend/components/vehicles/VehicleBookingSidebar";
import VehicleMobileBookingBar from "@/frontend/components/vehicles/VehicleMobileBookingBar";

export default function VehicleDetailClient({
  vehicle,
  related,
  settings,
}: {
  vehicle: VehicleRecord;
  related: VehicleRecord[];
  settings: SiteSettingDTO;
}) {
  return (
    <div className="bg-[#f4f7f9] pb-24 lg:pb-16">
      {/* Hero Section (White Left + Clear Vehicle Image Right) */}
      <section className="relative min-h-[380px] sm:min-h-[430px] flex items-center overflow-hidden bg-white border-b border-slate-200/80">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={vehicle.mainImage}
          alt={vehicle.name}
          className="absolute inset-0 h-full w-full object-cover object-[76%_center]"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, #ffffff 0%, #ffffff 38%, rgba(255,255,255,0.92) 47%, rgba(255,255,255,0.35) 56%, rgba(255,255,255,0) 64%)",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none sm:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.86) 70%, rgba(255,255,255,0.45) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 py-10 sm:py-12">
          <div className="max-w-[540px]">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 mb-4"
            >
              <Link href="/" className="hover:text-[#0f766e]">
                Home
              </Link>
              <span className="text-slate-400">&rsaquo;</span>
              <Link href="/vehicle-rental" className="hover:text-[#0f766e]">
                Vehicle Rental
              </Link>
              <span className="text-slate-400">&rsaquo;</span>
              <span className="font-bold text-[#0f1c2e]">{vehicle.name}</span>
            </nav>

            <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f4f1] px-3.5 py-1 text-xs font-bold text-[#0f766e] mb-3">
              {vehicle.categoryLabel} &middot; {vehicle.driveType}
            </span>

            <h1 className="font-serif text-4xl sm:text-[3rem] font-bold leading-[1.06] text-[#0f1c2e]">
              {vehicle.name}
            </h1>
            <div className="h-[2.5px] w-14 rounded-full bg-[#0f766e]/70 my-4" />
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {vehicle.tagline}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-xs">
              <div>
                <span className="block text-[10.5px] font-semibold text-slate-500">
                  Passengers
                </span>
                <strong className="text-sm font-extrabold text-[#0f1c2e]">
                  Up to {vehicle.passengerCapacity}
                </strong>
              </div>
              <div>
                <span className="block text-[10.5px] font-semibold text-slate-500">
                  Drive Type
                </span>
                <strong className="text-sm font-extrabold text-[#0f1c2e]">
                  {vehicle.driveType}
                </strong>
              </div>
              <div>
                <span className="block text-[10.5px] font-semibold text-slate-500">
                  Air Conditioning
                </span>
                <strong className="text-sm font-extrabold text-[#0f1c2e]">
                  {vehicle.airConditioning ? "Yes (AC)" : "No"}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Desktop Layout (Sticky Right Sidebar!) */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 items-start">
        <div className="min-w-0 space-y-6">
          {/* Overview */}
          <section className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-3">
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
              Vehicle Overview
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {vehicle.description}
            </p>
            <div className="pt-2 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-[#eaf4f2] px-3 py-1 font-bold text-[#0f766e]">
                {vehicle.driverAvailability}
              </span>
              <span className="rounded-full bg-[#f4f7f9] border border-slate-200 px-3 py-1 font-semibold text-slate-700">
                Base: {vehicle.operatingLocation}
              </span>
              <span className="rounded-full bg-[#f4f7f9] border border-slate-200 px-3 py-1 font-semibold text-slate-700">
                Lead Time: {vehicle.bookingLeadTime}
              </span>
            </div>
          </section>

          {/* Technical Specifications */}
          <section className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-4">
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
              Technical Specifications
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {[
                { label: "Brand / Model", value: `${vehicle.brand} ${vehicle.model}` },
                { label: "Passenger Capacity", value: `Up to ${vehicle.passengerCapacity}` },
                { label: "Luggage Capacity", value: vehicle.luggageCapacity },
                { label: "Fuel Type", value: vehicle.fuelType },
                { label: "Transmission", value: vehicle.transmission },
                { label: "Drive Type", value: vehicle.driveType },
                { label: "Air Conditioning", value: vehicle.airConditioning ? "Yes (AC)" : "No" },
                ...(vehicle.groundClearance
                  ? [{ label: "Ground Clearance", value: vehicle.groundClearance }]
                  : []),
                { label: "Minimum Booking", value: vehicle.minimumBookingDuration },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-2xl bg-[#f4f7f9] border border-slate-200/70 p-3.5"
                >
                  <span className="block text-[10.5px] font-semibold text-slate-500">
                    {spec.label}
                  </span>
                  <strong className="block text-xs sm:text-sm font-bold text-[#0f1c2e] mt-0.5">
                    {spec.value}
                  </strong>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              <strong>Seating arrangement:</strong> {vehicle.seatArrangement}
            </p>
          </section>

          {/* Comfort, Safety & Suitable Terrain */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="rounded-3xl bg-white border border-slate-200/90 p-6 space-y-3">
              <h3 className="font-serif text-2xl font-bold text-[#0f1c2e]">
                Comfort &amp; Safety Features
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {[...vehicle.comfortFeatures, ...vehicle.safetyFeatures].map(
                  (f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#0f766e] font-bold">&#10003;</span>
                      <span>{f}</span>
                    </li>
                  )
                )}
              </ul>
            </section>

            <section className="rounded-3xl bg-white border border-slate-200/90 p-6 space-y-3">
              <h3 className="font-serif text-2xl font-bold text-[#0f1c2e]">
                Suitable Terrain &amp; Destinations
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {vehicle.suitableTerrain.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-[#eaf4f2] px-3 py-1 text-xs font-bold text-[#0f766e]"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <ul className="space-y-1.5 pt-2 text-xs sm:text-sm text-slate-700">
                {vehicle.suitableDestinations.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0f766e] shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Photo Gallery */}
          {vehicle.gallery.length > 0 && (
            <section className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-4">
              <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
                Vehicle Gallery
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {vehicle.gallery.map((img, i) => (
                  <figure
                    key={i}
                    className="rounded-2xl overflow-hidden border border-slate-200 bg-[#f4f7f9]"
                  >
                    <div className="h-44 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.src}
                        alt={img.caption}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <figcaption className="p-2.5 text-[11px] font-medium text-slate-600">
                      {img.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Included & Excluded */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="rounded-3xl bg-white border border-slate-200/90 p-6 space-y-3">
              <h3 className="font-serif text-2xl font-bold text-[#0f766e]">
                Included Services
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                {vehicle.includedServices.map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <span className="text-[#0f766e] font-bold">&#10003;</span>
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="rounded-3xl bg-white border border-slate-200/90 p-6 space-y-3">
              <h3 className="font-serif text-2xl font-bold text-slate-700">
                Excluded Services
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                {vehicle.excludedServices.map((exc) => (
                  <li key={exc} className="flex items-start gap-2">
                    <span className="text-rose-500 font-bold">&times;</span>
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Additional Charges */}
          <section className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-4">
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
              Additional Charges &amp; Policies
            </h2>
            <div className="space-y-2.5">
              {vehicle.additionalCharges.map((ch) => (
                <div
                  key={ch.name}
                  className="rounded-2xl bg-[#f4f7f9] border border-slate-200/70 p-4 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <strong className="text-[#0f1c2e] text-sm">{ch.name}</strong>
                    <p className="text-slate-600 mt-0.5">{ch.note}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 font-bold ${
                      ch.status === "Included"
                        ? "bg-[#eaf4f2] text-[#0f766e]"
                        : ch.status === "Excluded"
                        ? "bg-rose-50 text-rose-600"
                        : "bg-white border border-slate-200 text-slate-700"
                    }`}
                  >
                    {ch.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="rounded-xl bg-[#f4f7f9] p-3.5">
                <strong className="block text-[#0f1c2e]">Advance Payment</strong>
                {vehicle.rentalPolicies.advancePayment}
              </div>
              <div className="rounded-xl bg-[#f4f7f9] p-3.5">
                <strong className="block text-[#0f1c2e]">Cancellation</strong>
                {vehicle.rentalPolicies.cancellation}
              </div>
            </div>
          </section>

          {/* FAQs */}
          <TripFaqAccordionClient faqs={vehicle.faqs} />
        </div>

        {/* Sticky Right-Side Booking Sidebar on Desktop */}
        <aside className="hidden lg:block sticky top-24 self-start">
          <VehicleBookingSidebar vehicle={vehicle} settings={settings} />
        </aside>
      </div>

      {/* Related Vehicles */}
      {related.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-4 sm:px-6 pt-4">
          <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mb-5">
            Other Vehicles in Our Fleet
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((rv) => (
              <Link
                key={rv.id}
                href={`/vehicle-rental/${rv.slug}`}
                className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xs hover:border-[#0f766e] transition-colors group"
              >
                <div className="h-40 overflow-hidden bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={rv.mainImage}
                    alt={rv.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#0f766e]">
                    {rv.categoryLabel} &middot; {rv.passengerCapacity} Pax
                  </span>
                  <strong className="block text-sm font-extrabold text-[#0f1c2e] mt-0.5">
                    {rv.name}
                  </strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Persistent Mobile Bottom Bar & Drawer */}
      <VehicleMobileBookingBar vehicle={vehicle} settings={settings} />
    </div>
  );
}
