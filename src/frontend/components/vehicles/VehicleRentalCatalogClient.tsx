"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  POPULAR_TRANSPORT_ROUTES,
  TRANSPORT_SERVICES,
  VEHICLES,
  getActiveVehicleCategories,
  type VehicleCategorySlug,
} from "@/backend/data/vehicles";
import type { SiteSettingDTO } from "@/backend/lib/types";
import TripFaqAccordionClient from "@/frontend/components/public/TripFaqAccordionClient";
import TripScrollRailClient from "@/frontend/components/public/TripScrollRailClient";

const RENTAL_FAQS = [
  {
    id: "vr-q1",
    question: "Are all vehicles supplied with a licensed driver?",
    answer:
      "Yes. Every vehicle in our fleet is dispatched with an experienced, government-licensed Nepalese driver familiar with city, highway, and mountain terrain. Self-drive is not offered for mountain routes.",
  },
  {
    id: "vr-q2",
    question: "How do I receive an exact price quote?",
    answer:
      "Fill in your pickup location, destination (or custom route), date, passenger count, and luggage details in the search/enquiry form above. Our Kathmandu transport desk replies with an itemized written quotation clearly listing whether fuel, tolls, and driver expenses are included.",
  },
  {
    id: "vr-q3",
    question: "Which vehicle is best for Manaslu, Langtang, or Mustang trailheads?",
    answer:
      "For unpaved mountain tracks such as Maccha Khola (Manaslu), Syabrubesi (Langtang), or Jomsom/Mustang, we strongly recommend our high-clearance Mahindra Scorpio 4WD Jeep rather than a 2WD sedan or bus.",
  },
  {
    id: "vr-q4",
    question: "Can we enter a custom multi-stop route?",
    answer:
      "Yes. Select Multi-Stop in the search form and enter any custom pickup, intermediate stops, and drop-off points anywhere in Nepal.",
  },
];

export default function VehicleRentalCatalogClient({
  settings,
}: {
  settings: SiteSettingDTO;
}) {
  const activeCategories = useMemo(() => getActiveVehicleCategories(), []);

  // Search / Quote Form State
  const [pickup, setPickup] = useState("Kathmandu");
  const [dropoff, setDropoff] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("08:00");
  const [returnDate, setReturnDate] = useState("");
  const [passengers, setPassengers] = useState(4);
  const [luggage, setLuggage] = useState("");
  const [journeyType, setJourneyType] = useState<
    "One-Way" | "Round Trip" | "Multi-Stop"
  >("One-Way");
  const [preferredCategory, setPreferredCategory] = useState<string>("all");
  const [requirements, setRequirements] = useState("");
  const [quoteSent, setQuoteSent] = useState<string | null>(null);
  const [sendingQuote, setSendingQuote] = useState(false);

  // Filter State
  const [catFilter, setCatFilter] = useState<"all" | VehicleCategorySlug>("all");
  const [driveFilter, setDriveFilter] = useState<"all" | "4WD" | "2WD">("all");
  const [minSeats, setMinSeats] = useState<number>(1);

  const filteredVehicles = useMemo(() => {
    return VEHICLES.filter((v) => {
      if (catFilter !== "all" && v.category !== catFilter) return false;
      if (driveFilter !== "all" && v.driveType !== driveFilter) return false;
      if (v.passengerCapacity < minSeats) return false;
      return true;
    });
  }, [catFilter, driveFilter, minSeats]);

  const cleanWa = (settings.whatsappNumber || settings.contactPhone || "")
    .replace(/[^+\d]/g, "")
    .replace(/^\+/, "");
  const contactEmail = settings.contactEmail || "info@gonepalexpedition.com";

  async function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (preferredCategory !== "all") {
      setCatFilter(preferredCategory as VehicleCategorySlug);
    }
    setMinSeats(passengers);

    const fleetEl = document.getElementById("available-fleet");
    if (fleetEl) {
      fleetEl.scrollIntoView({ behavior: "smooth" });
    }

    if (dropoff.trim()) {
      setSendingQuote(true);
      try {
        const res = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "CUSTOM_TRIP",
            fullName: "Vehicle Rental Enquiry",
            email: contactEmail,
            interest: "Vehicle Rental Quote",
            routeName: `${pickup} → ${dropoff} (${journeyType})`,
            preferredDate: pickupDate || null,
            groupSize: passengers,
            message: [
              `Journey: ${journeyType}`,
              `Pickup: ${pickup} on ${pickupDate || "Flexible"} at ${pickupTime}`,
              returnDate ? `Return: ${returnDate}` : "",
              `Category: ${preferredCategory}`,
              luggage ? `Luggage: ${luggage}` : "",
              requirements ? `Notes: ${requirements}` : "",
            ]
              .filter(Boolean)
              .join(" | "),
            sourcePage: "/vehicle-rental",
          }),
        });
        const json = (await res.json()) as { ok?: boolean; reference?: string };
        if (res.ok && json.ok) {
          setQuoteSent(json.reference || "Logged");
        }
      } catch {
        // Keep filtering functional even if inquiry logging fails offline
      } finally {
        setSendingQuote(false);
      }
    }
  }

  return (
    <div className="bg-[#f4f7f9] pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[420px] sm:min-h-[470px] flex items-center overflow-hidden bg-white border-b border-slate-200/80">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/vehicle-land-cruiser-prado.jpg"
          alt="Toyota Land Cruiser Prado on Himalayan mountain road"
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
              "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.84) 70%, rgba(255,255,255,0.45) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 py-12 sm:py-16">
          <div className="max-w-[540px]">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-4"
            >
              <Link href="/" className="hover:text-[#0f766e]">
                Home
              </Link>
              <span className="text-slate-400">&rsaquo;</span>
              <span className="font-bold text-[#0f1c2e]">Vehicle Rental</span>
            </nav>

            <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f4f1] px-3.5 py-1.5 text-xs font-bold text-[#0f766e] mb-4">
              Chauffeur-Driven Nepal Fleet
            </span>

            <h1 className="font-serif text-4xl sm:text-[3.15rem] font-bold leading-[1.06] text-[#0f1c2e]">
              Vehicle Rental in Nepal
            </h1>
            <div className="h-[2.5px] w-14 rounded-full bg-[#0f766e]/70 my-4" />
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Explore Nepal with comfortable and reliable transportation. Choose
              from suitable vehicles for airport transfers, city sightseeing,
              Nepal tours and mountain journeys.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#vehicle-search"
                className="rounded-full bg-[#0f766e] hover:bg-[#0d5c56] px-6 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors"
              >
                Find Vehicles &darr;
              </a>
              <a
                href="#available-fleet"
                className="rounded-full border border-slate-300 bg-white hover:border-[#0f766e] px-6 py-2.5 text-xs sm:text-sm font-bold text-[#0f1c2e] transition-colors"
              >
                Browse Fleet ({VEHICLES.length})
              </a>
            </div>
          </div>
        </div>
      </section>

      <TripScrollRailClient
        tabs={[
          { id: "vehicle-search", label: "Search & Quote" },
          { id: "available-fleet", label: "Fleet" },
          { id: "transport-services", label: "Services" },
          { id: "popular-routes", label: "Routes" },
          { id: "why-transport", label: "Why & How" },
          { id: "rental-faqs", label: "FAQs" },
        ]}
      />

      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 space-y-14 pt-10 pb-14">
        {/* 2. VEHICLE SEARCH & ENQUIRY FORM (CENTERED VERTICAL CARD BOX) */}
        <section
          id="vehicle-search"
          className="scroll-mt-28 pb-10 border-b border-slate-200/80"
        >
          <div className="mx-auto max-w-[620px] rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-9 shadow-lg space-y-5">
            <div className="text-center">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#d97724]">
                Match Your Route &amp; Group
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0f1c2e] mt-1">
                Search Vehicles or Request a Quote
              </h2>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {(["One-Way", "Round Trip", "Multi-Stop"] as const).map((jt) => (
                <button
                  key={jt}
                  type="button"
                  onClick={() => setJourneyType(jt)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    journeyType === jt
                      ? "bg-[#0f766e] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-[#e6f4f1] hover:text-[#0f766e]"
                  }`}
                >
                  {jt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Pickup Location
                </label>
                <input
                  type="text"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="Kathmandu, Airport, Hotel..."
                  className="w-full border-b border-slate-300 bg-transparent py-2.5 text-sm font-semibold text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Drop-Off / Custom Destination
                </label>
                <input
                  type="text"
                  value={dropoff}
                  onChange={(e) => setDropoff(e.target.value)}
                  placeholder="Pokhara, Maccha Khola, or any..."
                  className="w-full border-b border-slate-300 bg-transparent py-2.5 text-sm font-semibold text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full border-b border-slate-300 bg-transparent py-2.5 text-sm font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Pickup Time
                  </label>
                  <input
                    type="time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full border-b border-slate-300 bg-transparent py-2.5 text-sm font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Return Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full border-b border-slate-300 bg-transparent py-2.5 text-sm font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Passengers
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={passengers}
                    onChange={(e) =>
                      setPassengers(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full border-b border-slate-300 bg-transparent py-2.5 text-sm font-bold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Preferred Vehicle Category
                </label>
                <select
                  value={preferredCategory}
                  onChange={(e) => setPreferredCategory(e.target.value)}
                  className="w-full border-b border-slate-300 bg-transparent py-2.5 text-sm font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e] cursor-pointer"
                >
                  <option value="all">All Available Categories</option>
                  {activeCategories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Luggage Details
                </label>
                <input
                  type="text"
                  value={luggage}
                  onChange={(e) => setLuggage(e.target.value)}
                  placeholder="e.g. 4 duffels, 2 suitcases"
                  className="w-full border-b border-slate-300 bg-transparent py-2.5 text-sm text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Additional Notes
                </label>
                <input
                  type="text"
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Stops, flight number, English-speaking driver..."
                  className="w-full border-b border-slate-300 bg-transparent py-2.5 text-sm text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                />
              </div>

              <button
                type="submit"
                disabled={sendingQuote}
                className="mt-2 w-full rounded-full bg-[#0f766e] hover:bg-[#115e59] text-white py-3.5 px-6 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {sendingQuote ? "Searching..." : "Find Vehicles / Request Quote →"}
              </button>
            </form>

            {quoteSent && (
              <div className="border-l-2 border-[#0f766e] pl-3 py-1 text-xs font-bold text-[#0f766e]">
                Enquiry reference logged ({quoteSent}). Matching vehicles are
                highlighted below.
              </div>
            )}
          </div>
        </section>

        {/* 3 & 4. VEHICLE CATEGORIES + AVAILABLE LISTING CARDS */}
        <section id="available-fleet" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
                Verified Nepal Fleet
              </span>
              <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mt-0.5">
                Available Vehicles ({filteredVehicles.length})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={driveFilter}
                onChange={(e) =>
                  setDriveFilter(e.target.value as "all" | "4WD" | "2WD")
                }
                aria-label="Filter by drive type"
                className="rounded-full border border-slate-200 bg-white px-3.5 py-2 font-bold text-[#0f1c2e]"
              >
                <option value="all">Any Drive Type</option>
                <option value="4WD">4WD Mountain Vehicles</option>
                <option value="2WD">2WD City &amp; Highway</option>
              </select>

              <select
                value={minSeats}
                onChange={(e) => setMinSeats(Number(e.target.value))}
                aria-label="Filter by minimum seats"
                className="rounded-full border border-slate-200 bg-white px-3.5 py-2 font-bold text-[#0f1c2e]"
              >
                <option value={1}>Any Capacity</option>
                <option value={4}>4+ Passengers</option>
                <option value={6}>6+ Passengers</option>
                <option value={12}>12+ Passengers</option>
                <option value={20}>20+ Passengers</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills (Only Active Categories) */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCatFilter("all")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                catFilter === "all"
                  ? "bg-[#0f766e] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-[#0f766e]"
              }`}
            >
              All Vehicles ({VEHICLES.length})
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setCatFilter(cat.slug)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  catFilter === cat.slug
                    ? "bg-[#0f766e] text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:border-[#0f766e]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Vehicle Cards Grid */}
          {filteredVehicles.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
              <strong className="block text-base font-bold text-[#0f1c2e]">
                No vehicles match those filters
              </strong>
              <button
                type="button"
                onClick={() => {
                  setCatFilter("all");
                  setDriveFilter("all");
                  setMinSeats(1);
                }}
                className="rounded-full bg-[#0f766e] px-5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
              {filteredVehicles.map((v) => (
                <article
                  key={v.id}
                  className="bg-transparent flex flex-col justify-between group"
                >
                  <div>
                    <Link
                      href={`/vehicle-rental/${v.slug}`}
                      className="relative block h-64 sm:h-[275px] overflow-hidden bg-slate-900 shadow-md"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={v.mainImage}
                        alt={v.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>

                    <div className="pt-4 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                        <span className="text-[#0f766e]">{v.categoryLabel}</span>
                        <span className="text-slate-300">&bull;</span>
                        <span className="text-slate-500">{v.driveType}</span>
                        <span className="text-slate-300">&bull;</span>
                        <span className="text-slate-500">
                          Up to {v.passengerCapacity} pax
                        </span>
                      </div>

                      <h3 className="font-serif text-2xl font-bold text-[#0f1c2e] leading-snug">
                        <Link
                          href={`/vehicle-rental/${v.slug}`}
                          className="hover:text-[#0f766e] transition-colors"
                        >
                          {v.name}
                        </Link>
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span>
                          <strong className="text-[#0f1c2e]">AC:</strong>{" "}
                          {v.airConditioning ? "Yes" : "No"}
                        </span>
                        <span>
                          <strong className="text-[#0f1c2e]">Luggage:</strong>{" "}
                          {v.luggageCapacity}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/70 flex items-center justify-between gap-3">
                    <strong className="text-sm font-extrabold text-[#0f1c2e]">
                      {v.publicRateUsd
                        ? `$${v.publicRateUsd.toLocaleString("en-US")}`
                        : "Request a Quote"}
                    </strong>
                    <Link
                      href={`/vehicle-rental/${v.slug}`}
                      className="text-xs font-extrabold text-[#0f766e] hover:underline"
                    >
                      View Details &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 5. TRANSPORTATION FOR EVERY JOURNEY (CLEAN BULLET POINTS) */}
        <section id="transport-services" className="scroll-mt-28 py-4 space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
              Popular Travel Services
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mt-0.5">
              Transportation for Every Journey
            </h2>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
            {TRANSPORT_SERVICES.map((svc) => (
              <li
                key={svc.title}
                className="flex items-start gap-3 pb-3 border-b border-slate-200/60"
              >
                <span className="mt-2 h-2 w-2 rounded-full bg-[#0f766e] shrink-0" />
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <strong className="text-sm font-extrabold text-[#0f1c2e]">
                      {svc.title}
                    </strong>
                    <button
                      type="button"
                      onClick={() => {
                        setCatFilter(svc.category);
                        document
                          .getElementById("available-fleet")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="text-[11.5px] font-bold text-[#0f766e] hover:underline cursor-pointer"
                    >
                      View vehicles &rarr;
                    </button>
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {svc.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. POPULAR NEPAL DESTINATIONS & MOUNTAIN ROUTES (BORDERLESS PHOTO OVERLAY + HOVER REVEAL) */}
        <section id="popular-routes" className="scroll-mt-28 space-y-6">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
              Verified Road Access
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mt-0.5">
              Popular Destinations &amp; Mountain Transport Routes
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Hover over any route image to view suitable vehicles, road conditions, and quote details.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {POPULAR_TRANSPORT_ROUTES.map((rt, idx) => {
              const routeImages = [
                "/assets/pokhara-phewa-upright.jpg",
                "/assets/vehicle-land-cruiser-prado.jpg",
                "/assets/vehicle-rental-hero-hd.jpg",
                "/assets/stupa-boudhanath.jpg",
                "/assets/vehicle-toyota-hiace.jpg",
                "/assets/lodge-annapurna.jpg",
              ];
              const imgSrc = routeImages[idx % routeImages.length];

              return (
                <div
                  key={rt.name}
                  className="group relative h-[250px] overflow-hidden bg-slate-900 shadow-md cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={rt.name}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    loading="lazy"
                  />

                  {/* Bottom gradient + default title/subtitle */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f1c2e]/90 via-[#0f1c2e]/25 to-transparent transition-opacity duration-300 group-hover:opacity-0" />
                  <div className="absolute inset-x-0 bottom-0 p-5 transition-all duration-300 group-hover:opacity-0 group-hover:translate-y-2">
                    <strong className="block text-lg font-extrabold text-white leading-snug">
                      {rt.name}
                    </strong>
                    <span className="block text-xs font-bold text-[#5eead4] mt-0.5">
                      {rt.distance} &bull; {rt.duration}
                    </span>
                  </div>

                  {/* Hover reveal overlay with remaining details & price */}
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0f1c2e]/95 via-[#0d353a]/90 to-[#0f1c2e]/70 p-5 text-white opacity-0 transition-all duration-300 group-hover:opacity-100">
                    <strong className="block text-base font-extrabold text-white leading-snug">
                      {rt.name}
                    </strong>
                    <div className="text-[11px] font-bold text-[#5eead4] mt-0.5">
                      {rt.distance} &bull; {rt.duration}
                    </div>
                    <p className="text-xs text-white/90 mt-2 leading-relaxed">
                      <span className="font-bold text-[#99f6e4]">Suitable:</span>{" "}
                      {rt.suitable}
                    </p>
                    <p className="text-[11.5px] text-white/75 mt-1 leading-snug">
                      {rt.roadCondition}
                    </p>
                    <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs font-bold">
                      <span className="text-[#5eead4]">Request a Quote</span>
                      <a
                        href="#vehicle-search"
                        onClick={() => setDropoff(rt.name)}
                        className="text-white hover:text-[#5eead4]"
                      >
                        Inquire &rarr;
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7 & 8. UNIFIED OPEN SECTION: WHY CHOOSE US + HOW BOOKING WORKS (NO BOX) */}
        <section
          id="why-transport"
          className="scroll-mt-28 border-t border-slate-200/80 pt-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-14 items-start">
            <div className="space-y-4">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#d97724]">
                Trusted Transport Standard
              </span>
              <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
                Why Choose Our Transportation Service?
              </h2>
              <ul className="space-y-3 text-sm text-slate-700 pt-1">
                {[
                  "Government-licensed drivers experienced on Nepalese highways and mountain tracks",
                  "Matched vehicles only—never sending a 2WD car where a 4WD jeep is required",
                  "Transparent itemized quotations showing fuel, tolls, and driver stay clearly",
                  "24/7 Kathmandu operations desk for flight delays and weather rerouting",
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-3">
                    <span className="mt-0.5 text-[#d97724] font-black">
                      &#10003;
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:border-l lg:border-slate-200/80 lg:pl-12 space-y-4">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
                3 Simple Steps
              </span>
              <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
                How Vehicle Booking Works
              </h2>
              <ol className="space-y-4 text-sm text-slate-700 pt-1">
                {[
                  "Select a vehicle category or enter your custom Nepal pickup and drop-off points.",
                  "Receive a written quotation detailing vehicle type, inclusions, and additional charges.",
                  "Confirm dispatch with the applicable advance deposit; meet your driver on schedule.",
                ].map((st, idx) => (
                  <li key={idx} className="flex items-start gap-3.5">
                    <span className="h-7 w-7 rounded-full bg-[#fff3e8] text-[#d97724] border border-[#f5c79e] text-xs font-black grid place-items-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 10. FAQs */}
        <div id="rental-faqs" className="scroll-mt-28 border-t border-slate-200/80 pt-10">
          <TripFaqAccordionClient faqs={RENTAL_FAQS} />
        </div>

        {/* 11. OPEN FINAL ENQUIRY STRIP (NO BOX) */}
        <section className="border-t border-slate-200/80 pt-10 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
              Kathmandu Transport Desk
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
              Planning a Custom Nepal Road Journey?
            </h2>
            <p className="text-sm text-slate-600">
              Speak directly with our Kathmandu transport desk for multi-stop
              itineraries, trekking trailhead jeeps, or group coaches.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={
                cleanWa
                  ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
                      "Namaste Go Nepal! I need a vehicle rental quotation in Nepal."
                    )}`
                  : `mailto:${contactEmail}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-3 text-xs sm:text-sm font-extrabold text-white transition-colors"
            >
              Chat on WhatsApp &rarr;
            </a>
            <a
              href={`mailto:${contactEmail}`}
              className="rounded-full bg-white text-[#0f1c2e] hover:bg-[#e6f4f1] px-6 py-3 text-xs sm:text-sm font-extrabold"
            >
              Email Transport Desk
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
