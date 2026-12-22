"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  POPULAR_TRANSPORT_ROUTES,
  TRANSPORT_SERVICES,
  VEHICLES,
  getActiveVehicleCategories,
  type VehicleCategorySlug,
} from "@/backend/data/vehicles";
import type { RateVehicleCode } from "@/backend/lib/vehicle-rates/constants";
import type {
  PublicRateServiceDTO,
  PublicVehicleRatesPayload,
} from "@/backend/lib/vehicle-rates/publicData";
import type { SiteSettingDTO } from "@/backend/lib/types";
import TripFaqAccordionClient from "@/frontend/components/public/TripFaqAccordionClient";
import TripScrollRailClient from "@/frontend/components/public/TripScrollRailClient";
import RouteFareFinderClient, {
  formatVehicleFare,
  type RateEnquirySelection,
} from "./RouteFareFinderClient";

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
      "Browse standard route options in the Route & Fare Finder above or fill in your pickup location, destination, travel date, passenger count, and contact details in the enquiry form. Our Kathmandu transport desk replies with an itemized written quotation clearly listing inclusions.",
  },
  {
    id: "vr-q3",
    question: "Which vehicle is best for Manaslu, Langtang, or Mustang trailheads?",
    answer:
      "For unpaved mountain tracks such as Maccha Khola (Manaslu), Syabrubesi (Langtang), or Jomsom/Mustang, we strongly recommend our high-clearance Mahindra Scorpio 4WD Jeep rather than a 2WD sedan or bus.",
  },
  {
    id: "vr-q4",
    question: "Can we enter a custom one-way or multi-stop route?",
    answer:
      "Yes. Select One-Way or Multi-Stop in the booking form and enter any custom pickup, intermediate stops, and drop-off points anywhere in Nepal for a tailored quotation.",
  },
];

const CATEGORY_SLUG_TO_RATE_CODE: Record<string, RateVehicleCode | null> = {
  "standard-car": "CAR",
  "van-hiace": "HIACE",
  "coaster-minibus": "COASTER",
  "tourist-bus": "BUS",
  "4wd-jeep-suv": null, // Scorpio -> always Request a Quote
  "premium-suv": null, // Prado -> always Request a Quote
};

const RATE_CODE_TO_CATEGORY_SLUG: Record<RateVehicleCode, VehicleCategorySlug> = {
  CAR: "standard-car",
  VAN: "van-hiace",
  HIACE: "van-hiace",
  COASTER: "coaster-minibus",
  BUS: "tourist-bus",
};

export default function VehicleRentalCatalogClient({
  settings,
}: {
  settings: SiteSettingDTO;
}) {
  const activeCategories = useMemo(() => getActiveVehicleCategories(), []);

  // Rate Finder Data State
  const [ratesData, setRatesData] = useState<PublicVehicleRatesPayload | null>(
    null
  );
  const [ratesLoading, setRatesLoading] = useState<boolean>(true);
  const [ratesError, setRatesError] = useState<string | null>(null);
  const [finderVehicleOverride, setFinderVehicleOverride] = useState<
    RateVehicleCode | "ALL" | null
  >(null);

  const loadVehicleRates = useCallback(async () => {
    setRatesLoading(true);
    setRatesError(null);
    try {
      const res = await fetch("/api/vehicle-rates", { cache: "no-store" });
      const json = (await res.json()) as PublicVehicleRatesPayload & {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Failed to load vehicle rates.");
      }
      setRatesData({
        settings: json.settings,
        vehicleTypes: json.vehicleTypes,
        categories: json.categories,
        dayReturnRegions: json.dayReturnRegions,
        services: json.services,
      });
    } catch (err) {
      setRatesError(
        err instanceof Error
          ? err.message
          : "Unable to load routes right now. Please try again."
      );
    } finally {
      setRatesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVehicleRates();
  }, [loadVehicleRates]);

  // Booking / Quote Form State
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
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
  const [selectedRateService, setSelectedRateService] =
    useState<PublicRateServiceDTO | null>(null);
  const [selectedVehicleLabel, setSelectedVehicleLabel] = useState<string>("");
  const [prefilledFareText, setPrefilledFareText] = useState<string | null>(
    null
  );
  const [requirements, setRequirements] = useState("");
  const [quoteSent, setQuoteSent] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sendingQuote, setSendingQuote] = useState(false);

  // Fleet Filter State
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

  // Section 7 rule: A same-day round trip that matches a Day Return row may show that fare.
  // One-Way, Multi-Stop, Scorpio/Prado, and unlisted places -> custom quote (never halve a Day Return fare).
  const liveBookingMatch = useMemo(() => {
    if (!ratesData) return null;
    const isScorpioOrPrado =
      preferredCategory === "4wd-jeep-suv" ||
      preferredCategory === "premium-suv";

    if (isScorpioOrPrado) {
      return {
        kind: "custom" as const,
        note: "4WD Scorpio Jeep & Land Cruiser Prado are always quoted individually for your route.",
      };
    }

    if (journeyType === "One-Way" || journeyType === "Multi-Stop") {
      if (!dropoff.trim()) return null;
      return {
        kind: "custom" as const,
        note: `${journeyType} journeys receive a custom written quote (Day Return fares are never halved).`,
      };
    }

    // Round Trip: check if same-day (!returnDate || returnDate === pickupDate)
    const isSameDay = !returnDate || !pickupDate || returnDate === pickupDate;
    if (!isSameDay) {
      return {
        kind: "custom" as const,
        note: "Overnight / multi-day round trips include driver stay and receive a custom quotation.",
      };
    }

    // Check explicit selected service first, or match Day Return row
    let matchedDayReturn: PublicRateServiceDTO | null = null;
    if (
      selectedRateService &&
      selectedRateService.categorySlug === "day-return-trips"
    ) {
      matchedDayReturn = selectedRateService;
    } else if (dropoff.trim().length >= 3) {
      const pNorm = pickup.trim().toLowerCase();
      const dNorm = dropoff.trim().toLowerCase();
      matchedDayReturn =
        ratesData.services.find((s) => {
          if (s.categorySlug !== "day-return-trips") return false;
          const dn = s.displayName.toLowerCase();
          if (dn === dNorm) return true;
          if (pNorm && dn === `${pNorm} to ${dNorm} day return`) return true;
          if (pNorm && dn === `${pNorm} - ${dNorm} day return`) return true;
          return false;
        }) ?? null;
    }

    if (!matchedDayReturn) {
      if (!dropoff.trim()) return null;
      return {
        kind: "custom" as const,
        note: "Custom or unlisted route — our Kathmandu transport desk will prepare a tailored quote.",
      };
    }

    const mappedCode =
      preferredCategory !== "all"
        ? CATEGORY_SLUG_TO_RATE_CODE[preferredCategory] ?? null
        : "CAR";

    const fareStr =
      mappedCode && ratesData.settings.pricesVisible
        ? formatVehicleFare(
            matchedDayReturn.fares?.[mappedCode],
            ratesData.settings.pricesVisible,
            ratesData.settings.currencyLabel
          )
        : "Request a Quote";

    return {
      kind: "matched" as const,
      service: matchedDayReturn,
      vehicleCode: mappedCode,
      fareText: fareStr,
    };
  }, [
    ratesData,
    preferredCategory,
    journeyType,
    dropoff,
    pickup,
    pickupDate,
    returnDate,
    selectedRateService,
  ]);

  function handleFinderEnquire(selection: RateEnquirySelection) {
    const { service, vehicleCode, vehicleLabel, formattedFare } = selection;
    setSelectedRateService(service);
    setSelectedVehicleLabel(vehicleLabel);
    setPrefilledFareText(formattedFare);
    setDropoff(service.displayName);

    if (
      service.categorySlug === "day-return-trips" ||
      service.categorySlug === "multi-day-tours"
    ) {
      setJourneyType("Round Trip");
    } else {
      setJourneyType("One-Way");
    }

    if (vehicleCode !== "ALL") {
      setPreferredCategory(RATE_CODE_TO_CATEGORY_SLUG[vehicleCode]);
    }

    setQuoteSent(null);
    setFormError(null);
    document
      .getElementById("vehicle-search")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  function handleRequestCustomQuoteFromFinder(query: string) {
    setSelectedRateService(null);
    setSelectedVehicleLabel("");
    setPrefilledFareText(null);
    if (query) {
      setDropoff(query);
    }
    setQuoteSent(null);
    setFormError(null);
    document
      .getElementById("vehicle-search")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  // Build pre-filled WhatsApp URL with route, vehicle, and fare (ONLY if visible)
  const prefilledWhatsAppUrl = useMemo(() => {
    if (!cleanWa) return null;
    const routePart = selectedRateService
      ? selectedRateService.displayName
      : dropoff.trim()
      ? `${pickup || "Kathmandu"} → ${dropoff.trim()} (${journeyType})`
      : "Vehicle Rental in Nepal";

    const chosenCatLabel =
      selectedVehicleLabel ||
      (preferredCategory !== "all"
        ? activeCategories.find((c) => c.slug === preferredCategory)?.label ??
          preferredCategory
        : "Any Suitable Vehicle");

    const lines = [
      "Namaste Go Nepal Expedition! I would like to enquire about vehicle rental:",
      `• Route / Service: ${routePart}`,
      `• Vehicle: ${chosenCatLabel}`,
    ];

    if (ratesData?.settings.pricesVisible && prefilledFareText) {
      lines.push(`• Listed Fare: ${prefilledFareText}`);
    } else if (
      ratesData?.settings.pricesVisible &&
      liveBookingMatch?.kind === "matched" &&
      liveBookingMatch.fareText !== "Request a Quote"
    ) {
      lines.push(`• Listed Day-Return Fare: ${liveBookingMatch.fareText}`);
    }

    if (pickupDate) {
      lines.push(`• Travel Date: ${pickupDate}`);
    }
    if (passengers) {
      lines.push(`• Passengers: ${passengers}`);
    }

    return `https://wa.me/${cleanWa}?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [
    cleanWa,
    selectedRateService,
    dropoff,
    pickup,
    journeyType,
    selectedVehicleLabel,
    preferredCategory,
    activeCategories,
    ratesData?.settings.pricesVisible,
    prefilledFareText,
    liveBookingMatch,
    pickupDate,
    passengers,
  ]);

  // Airport starting rate for linked fleet cards when pricesVisible is true (never Scorpio/Prado)
  const airportTransferByVehicle = useMemo(() => {
    const map: Partial<Record<RateVehicleCode, string>> = {};
    if (!ratesData || !ratesData.settings.pricesVisible) return map;
    const airportSvc = ratesData.services.find(
      (s) =>
        s.categorySlug === "airport-other-charges" &&
        s.displayName.toLowerCase().includes("airport arrival")
    );
    if (!airportSvc || !airportSvc.fares) return map;
    for (const vt of ratesData.vehicleTypes) {
      const amt = airportSvc.fares[vt.code];
      if (typeof amt === "number") {
        map[vt.code] = formatVehicleFare(
          amt,
          true,
          ratesData.settings.currencyLabel
        );
      }
    }
    return map;
  }, [ratesData]);

  async function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (preferredCategory !== "all") {
      setCatFilter(preferredCategory as VehicleCategorySlug);
    }
    setMinSeats(passengers);

    // If user typed destination or selected a service, submit enquiry if contact info provided
    const trimmedName = customerName.trim();
    const trimmedContact = customerContact.trim();
    const trimmedDropoff = dropoff.trim();

    if (!trimmedDropoff && !selectedRateService) {
      document
        .getElementById("route-fare-finder")
        ?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (!trimmedName || !trimmedContact) {
      setFormError(
        "Please enter your name and email or phone/WhatsApp number to submit your quote request."
      );
      return;
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const chosenVehicleText =
      selectedVehicleLabel ||
      (preferredCategory !== "all"
        ? activeCategories.find((c) => c.slug === preferredCategory)?.label ??
          preferredCategory
        : "Any Suitable Vehicle");

    setSendingQuote(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "CUSTOM_TRIP",
          fullName: trimmedName,
          email: isEmail ? trimmedContact : null,
          phone: isEmail ? null : trimmedContact,
          whatsapp: isEmail ? null : trimmedContact,
          interest: "Vehicle Rental Quote",
          routeName: selectedRateService
            ? selectedRateService.displayName
            : `${pickup} → ${trimmedDropoff} (${journeyType})`,
          rateServiceId: selectedRateService?.id ?? liveBookingMatch?.service?.id ?? null,
          vehicleLabel: chosenVehicleText,
          preferredDate: pickupDate || null,
          groupSize: passengers,
          message: [
            `Journey: ${journeyType}`,
            selectedRateService
              ? `Selected Service: ${selectedRateService.displayName}`
              : `Pickup: ${pickup} → Drop-off: ${trimmedDropoff}`,
            `Date: ${pickupDate || "Flexible"} at ${pickupTime}`,
            returnDate ? `Return: ${returnDate}` : "",
            `Vehicle: ${chosenVehicleText}`,
            ratesData?.settings.pricesVisible && prefilledFareText
              ? `Listed Fare: ${prefilledFareText}`
              : "",
            luggage ? `Luggage: ${luggage}` : "",
            requirements ? `Notes: ${requirements}` : "",
          ]
            .filter(Boolean)
            .join(" | "),
          sourcePage: "/vehicle-rental",
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reference?: string;
        error?: string;
      };
      if (res.ok && json.ok) {
        setQuoteSent(json.reference || "Logged");
      } else {
        setFormError(json.error || "Could not submit enquiry right now.");
      }
    } catch {
      setFormError("Network error submitting enquiry. You can also message us on WhatsApp below.");
    } finally {
      setSendingQuote(false);
    }
  }

  return (
    <div className="bg-[#f4f7f9] pb-16 overflow-x-hidden">
      {/* 1. HERO SECTION (HIGH-RES RIGHT-ANCHORED PHOTO + SMOOTH #f5f6f0 FADE) */}
      <section className="relative min-h-[360px] sm:min-h-[430px] flex items-center overflow-hidden bg-[#f5f6f0] border-b border-slate-200/80">
        {/* High-res vehicle photo anchored to the right so it stays crisp and unstretched */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/vehicle-rental-hero-hd.jpg"
          alt="Toyota Hiace and Land Cruiser Prado on a Himalayan mountain highway in Nepal"
          className="hidden sm:block absolute inset-y-0 right-0 w-[62%] h-full object-cover object-center"
        />

        {/* Subtle topographic contour lines on the left cream area */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1/2 pointer-events-none opacity-[0.07]"
          style={{
            backgroundImage: "url(/assets/topo-map.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        {/* Smooth solid-cream (#f5f6f0) fade covering the left 44% and feathering cleanly into the photo */}
        <div
          className="hidden sm:block absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, #f5f6f0 0%, #f5f6f0 42%, rgba(245,246,240,0.94) 48%, rgba(245,246,240,0.35) 58%, rgba(245,246,240,0) 68%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:pl-14 lg:pr-8 py-11 sm:py-14">
          <div className="max-w-[540px] space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0f766e]">
                Private Transportation &bull; Nepal
              </span>
              <span className="h-px w-12 bg-slate-300" />
            </div>

            <h1 className="font-serif text-3xl sm:text-[3rem] lg:text-[3.35rem] font-bold leading-[1.06] text-[#0f1c2e] tracking-tight">
              Your Journey.
              <br />
              Your Vehicle. Your Nepal.
            </h1>

            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-[440px]">
              From airport pickups to remote Himalayan trailheads, find the
              right vehicle for every road ahead.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="#route-fare-finder"
                className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors"
              >
                Find Routes &amp; Fares &rarr;
              </a>
              <a
                href="#available-fleet"
                className="inline-flex items-center gap-2 rounded-full border border-[#0f766e]/40 bg-white/85 hover:border-[#0f766e] hover:text-[#0f766e] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#0f1c2e] transition-colors"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="text-[#0f1c2e]"
                >
                  <path d="M3 17v-5l2-5h14l2 5v5M3 12h18M3 17h18M6 17v2M18 17v2" />
                </svg>
                Browse Fleet
              </a>
            </div>

            <div className="pt-0.5 flex items-center gap-2 text-xs font-medium text-slate-600">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="text-[#0f766e]"
              >
                <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.2 13.5l-3.3-3.3 1.4-1.4 1.9 1.9 4.5-4.5 1.4 1.4-5.9 5.9z" />
              </svg>
              <span>Safe &bull; Reliable &bull; Comfortable</span>
            </div>
          </div>
        </div>
      </section>

      <TripScrollRailClient
        tabs={[
          { id: "route-fare-finder", label: "Route & Fare Finder" },
          { id: "vehicle-search", label: "Booking Form" },
          { id: "available-fleet", label: "Fleet" },
          { id: "transport-services", label: "Services" },
          { id: "popular-routes", label: "Destinations" },
          { id: "why-transport", label: "Why & How" },
          { id: "rental-faqs", label: "FAQs" },
        ]}
      />

      <div className="mx-auto max-w-[1320px] px-3.5 sm:px-6 lg:pl-14 lg:pr-8 space-y-14 pt-7 pb-14">
        {/* 2. ROUTE & FARE FINDER */}
        <RouteFareFinderClient
          externalData={ratesData}
          loading={ratesLoading}
          error={ratesError}
          onRetry={loadVehicleRates}
          selectedVehicleOverride={finderVehicleOverride}
          onEnquire={handleFinderEnquire}
          onRequestCustomQuote={handleRequestCustomQuoteFromFinder}
          whatsappNumber={cleanWa}
        />

        {/* 3. VEHICLE BOOKING & ENQUIRY FORM */}
        <section
          id="vehicle-search"
          className="scroll-mt-28 pb-10 border-b border-slate-200/80"
        >
          <div className="mx-auto max-w-[640px] rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-9 shadow-lg space-y-5">
            <div className="text-center">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#d97724]">
                Match Your Route &amp; Group
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#0f1c2e] mt-1">
                Search Vehicles or Request a Quote
              </h2>
            </div>

            {selectedRateService && (
              <div className="rounded-2xl bg-[#e6f4f1] border border-[#99f6e4] px-4 py-3 text-xs space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-extrabold uppercase tracking-wider text-[#0f766e] text-[10.5px]">
                      Selected from Route &amp; Fare Finder
                    </span>
                    <div className="font-bold text-[#0f1c2e] text-sm">
                      {selectedRateService.displayName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRateService(null);
                      setSelectedVehicleLabel("");
                      setPrefilledFareText(null);
                    }}
                    className="text-[11px] font-bold text-slate-500 hover:text-[#0f1c2e] cursor-pointer"
                  >
                    Clear &times;
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-700">
                  {selectedVehicleLabel && (
                    <span>
                      Vehicle: <strong>{selectedVehicleLabel}</strong>
                    </span>
                  )}
                  <span>
                    Fare:{" "}
                    <strong>
                      {ratesData?.settings.pricesVisible && prefilledFareText
                        ? prefilledFareText
                        : "Request a Quote"}
                    </strong>
                  </span>
                </div>
                {selectedRateService.requiresSuitabilityNote && (
                  <div className="text-[11px] font-bold text-[#c2410c]">
                    Note: Vehicle suitability confirmed at booking.
                  </div>
                )}
              </div>
            )}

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

            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col gap-3.5 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-semibold text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Phone / WhatsApp or Email *
                  </label>
                  <input
                    type="text"
                    value={customerContact}
                    onChange={(e) => setCustomerContact(e.target.value)}
                    placeholder="+977 98... or you@email.com"
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-semibold text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Pickup Location
                  </label>
                  <input
                    type="text"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    placeholder="Kathmandu, Airport, Hotel..."
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-semibold text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Drop-Off / Route
                  </label>
                  <input
                    type="text"
                    value={dropoff}
                    onChange={(e) => {
                      setDropoff(e.target.value);
                      if (
                        selectedRateService &&
                        e.target.value !== selectedRateService.displayName
                      ) {
                        setSelectedRateService(null);
                        setPrefilledFareText(null);
                      }
                    }}
                    placeholder="Pokhara, Syabrubesi, or custom..."
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-semibold text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Travel Date
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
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
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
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
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Passengers
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={45}
                    value={passengers}
                    onChange={(e) =>
                      setPassengers(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-bold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Preferred Vehicle
                </label>
                <select
                  value={preferredCategory}
                  onChange={(e) => {
                    setPreferredCategory(e.target.value);
                    setSelectedVehicleLabel("");
                    setPrefilledFareText(null);
                  }}
                  className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e] cursor-pointer"
                >
                  <option value="all">All Available Vehicles</option>
                  {activeCategories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Luggage Details
                  </label>
                  <input
                    type="text"
                    value={luggage}
                    onChange={(e) => setLuggage(e.target.value)}
                    placeholder="e.g. 4 duffels, 2 suitcases"
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Message / Flight Details
                  </label>
                  <input
                    type="text"
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="Stops, flight number, notes..."
                    className="w-full border-b border-slate-300 bg-transparent py-2 text-sm text-[#0f1c2e] placeholder:text-slate-400 outline-none focus:border-[#0f766e]"
                  />
                </div>
              </div>

              {/* Section 7 Live Tariff Guidance */}
              {liveBookingMatch && (
                <div className="rounded-xl bg-[#f8fafc] border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700">
                  {liveBookingMatch.kind === "matched" ? (
                    <span>
                      Matched same-day round trip:{" "}
                      <strong className="text-[#0f1c2e]">
                        {liveBookingMatch.service.displayName}
                      </strong>{" "}
                      &mdash;{" "}
                      <strong className="text-[#0f766e]">
                        {liveBookingMatch.fareText}
                      </strong>
                    </span>
                  ) : (
                    <span>{liveBookingMatch.note}</span>
                  )}
                </div>
              )}

              {formError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700">
                  {formError}
                </div>
              )}

              <div className="mt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="submit"
                  disabled={sendingQuote}
                  className="flex-1 rounded-full bg-[#0f766e] hover:bg-[#115e59] text-white py-3.5 px-6 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {sendingQuote ? "Submitting..." : "Submit Quote Request →"}
                </button>

                {prefilledWhatsAppUrl && (
                  <a
                    href={prefilledWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-[#0f766e] bg-[#e6f4f1] hover:bg-[#0f766e] text-[#0f766e] hover:text-white py-3.5 px-5 text-xs font-extrabold uppercase tracking-wider text-center transition-colors"
                  >
                    Enquire on WhatsApp
                  </a>
                )}
              </div>
            </form>

            {quoteSent && (
              <div className="border-l-2 border-[#0f766e] pl-3 py-1 text-xs font-bold text-[#0f766e]">
                Enquiry reference logged ({quoteSent}). Our Kathmandu transport
                desk will reply shortly.
              </div>
            )}
          </div>
        </section>

        {/* 4. FLEET CARDS */}
        <section id="available-fleet" className="scroll-mt-28 space-y-6">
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
              {filteredVehicles.map((v) => {
                // Scorpio & Prado have rateVehicleCode === null -> ALWAYS "Request a Quote" (never reuse CAR fare)
                const linkedAirportFare =
                  v.rateVehicleCode &&
                  ratesData?.settings.pricesVisible &&
                  airportTransferByVehicle[v.rateVehicleCode]
                    ? `Airport transfer: ${airportTransferByVehicle[v.rateVehicleCode]}`
                    : "Request a Quote";

                return (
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
                          <span className="text-[#0f766e]">
                            {v.categoryLabel}
                          </span>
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
                        {linkedAirportFare}
                      </strong>
                      <div className="flex items-center gap-3">
                        {v.rateVehicleCode && (
                          <button
                            type="button"
                            onClick={() => {
                              setFinderVehicleOverride(v.rateVehicleCode);
                              document
                                .getElementById("route-fare-finder")
                                ?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="text-xs font-bold text-slate-600 hover:text-[#0f766e] cursor-pointer"
                          >
                            Route Fares &uarr;
                          </button>
                        )}
                        <Link
                          href={`/vehicle-rental/${v.slug}`}
                          className="text-xs font-extrabold text-[#0f766e] hover:underline"
                        >
                          View Details &rarr;
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* 5. POPULAR SERVICES */}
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

        {/* 6. DESTINATIONS & MOUNTAIN ROUTES */}
        <section id="popular-routes" className="scroll-mt-28 space-y-6">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
              Verified Road Access
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mt-0.5">
              Popular Destinations &amp; Mountain Transport Routes
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Hover over any route image to view suitable vehicles, road
              conditions, and quote details.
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
                "/assets/nagarkot-sunrise.jpg",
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

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f1c2e]/90 via-[#0f1c2e]/25 to-transparent transition-opacity duration-300 group-hover:opacity-0" />
                  <div className="absolute inset-x-0 bottom-0 p-5 transition-all duration-300 group-hover:opacity-0 group-hover:translate-y-2">
                    <strong className="block text-lg font-extrabold text-white leading-snug">
                      {rt.name}
                    </strong>
                    <span className="block text-xs font-bold text-[#5eead4] mt-0.5">
                      {rt.distance} &bull; {rt.duration}
                    </span>
                  </div>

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
                        onClick={() => {
                          setSelectedRateService(null);
                          setPrefilledFareText(null);
                          setDropoff(rt.name);
                        }}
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

        {/* 7 & 8. WHY US + HOW IT WORKS */}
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
                  "Select a route in the Route & Fare Finder or enter your custom Nepal pickup and drop-off points.",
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

        {/* 9. FAQs */}
        <div
          id="rental-faqs"
          className="scroll-mt-28 border-t border-slate-200/80 pt-10"
        >
          <TripFaqAccordionClient faqs={RENTAL_FAQS} />
        </div>

        {/* FINAL ENQUIRY STRIP */}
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
                prefilledWhatsAppUrl ||
                (cleanWa
                  ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
                      "Namaste Go Nepal! I need a vehicle rental quotation in Nepal."
                    )}`
                  : `mailto:${contactEmail}`)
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
