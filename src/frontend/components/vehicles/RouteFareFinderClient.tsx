"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  PublicRateServiceDTO,
  PublicVehicleRatesPayload,
} from "@/backend/lib/vehicle-rates/publicData";
import type {
  RateCategorySlug,
  RateVehicleCode,
} from "@/backend/lib/vehicle-rates/constants";

export interface RateEnquirySelection {
  service: PublicRateServiceDTO;
  vehicleCode: RateVehicleCode | "ALL";
  vehicleLabel: string;
  formattedFare: string | null; // null when pricesVisible is false or "ALL"
}

const PAGE_SIZE = 15;

type JourneyTabId = "ktm" | "pok" | "chit" | "mtn" | "other";

interface JourneyRowSpec {
  name: string;
  icon: string;
  fallbackCount: string;
  categorySlug: "ALL" | RateCategorySlug | "CUSTOM";
  region?: string;
}

interface JourneyTabSpec {
  id: JourneyTabId;
  name: string;
  sub: string;
  icon: string;
  title: string;
  text: string;
  cta: string;
  image: string;
  imageAlt: string;
  defaultCategory: "ALL" | RateCategorySlug;
  rows: JourneyRowSpec[];
}

const JOURNEY_ICONS = {
  temple:
    "M12 3v4M7 10l5-3 5 3zM8 10v3M16 10v3M4 16l8-3 8 3zM6 16v4M18 16v4M3 20h18",
  peak: "M2 19L9 7l4 6 2-3 7 9z",
  tree: "M12 3l5 7h-3l5 7H5l5-7H7zM12 17v4",
  road: "M6 21L9 4M18 21L15 4M12 6v2M12 11v2M12 16v2",
  car: "M3 17v-5l2-5h14l2 5v5M3 12h18M3 17h18M6 17v2M18 17v2",
  plane: "M3 11l18-7-7 18-3-8z",
  camera:
    "M4 8h4l2-3h4l2 3h4v11H4zM9 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  cal: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
};

const JOURNEY_TABS: JourneyTabSpec[] = [
  {
    id: "ktm",
    name: "Kathmandu & Valley",
    sub: "Sightseeing & Transfers",
    icon: JOURNEY_ICONS.temple,
    title: "Explore Kathmandu with Ease",
    text: "Airport transfers, sightseeing and city tours.",
    cta: "Plan Your Kathmandu Trip",
    image: "/assets/stupa-boudhanath.jpg",
    imageAlt: "Temples and stupas in the Kathmandu Valley",
    defaultCategory: "kathmandu-full-day",
    rows: [
      {
        name: "Airport & Other Charges",
        icon: JOURNEY_ICONS.plane,
        fallbackCount: "6 services",
        categorySlug: "airport-other-charges",
      },
      {
        name: "Kathmandu Half Day",
        icon: JOURNEY_ICONS.car,
        fallbackCount: "18 services",
        categorySlug: "kathmandu-half-day",
      },
      {
        name: "Kathmandu Full Day",
        icon: JOURNEY_ICONS.camera,
        fallbackCount: "19 services",
        categorySlug: "kathmandu-full-day",
      },
    ],
  },
  {
    id: "pok",
    name: "Pokhara & Western",
    sub: "Scenic Routes",
    icon: JOURNEY_ICONS.peak,
    title: "Head West to the Lakes",
    text: "Pokhara sightseeing and day return trips westward.",
    cta: "Plan Your Pokhara Trip",
    image: "/assets/pokhara-phewa-upright.jpg",
    imageAlt: "Phewa Lake and Himalayan peaks in Pokhara",
    defaultCategory: "pokhara-local",
    rows: [
      {
        name: "Pokhara Sightseeing",
        icon: JOURNEY_ICONS.camera,
        fallbackCount: "9 services",
        categorySlug: "pokhara-local",
      },
      {
        name: "Gorkha, Pokhara & Beni",
        icon: JOURNEY_ICONS.peak,
        fallbackCount: "14 routes",
        categorySlug: "day-return-trips",
        region: "Gorkha, Pokhara & Beni",
      },
      {
        name: "Charaudi & Mugling",
        icon: JOURNEY_ICONS.road,
        fallbackCount: "7 routes",
        categorySlug: "day-return-trips",
        region: "Charaudi & Mugling",
      },
      {
        name: "Lumbini & West",
        icon: JOURNEY_ICONS.car,
        fallbackCount: "13 routes",
        categorySlug: "day-return-trips",
        region: "Butwal, Lumbini & West",
      },
    ],
  },
  {
    id: "chit",
    name: "Chitwan & Terai",
    sub: "Nature & Wildlife",
    icon: JOURNEY_ICONS.tree,
    title: "Into the Jungle and Plains",
    text: "Day return trips to Chitwan, the Terai and the east.",
    cta: "Plan Your Chitwan Trip",
    image: "/images/trips/safari.jpg",
    imageAlt: "Chitwan wildlife and Terai plains",
    defaultCategory: "day-return-trips",
    rows: [
      {
        name: "Chitwan & Narayanghat",
        icon: JOURNEY_ICONS.tree,
        fallbackCount: "11 routes",
        categorySlug: "day-return-trips",
        region: "Chitwan & Narayanghat",
      },
      {
        name: "Hetauda, Birgunj & East",
        icon: JOURNEY_ICONS.road,
        fallbackCount: "20 routes",
        categorySlug: "day-return-trips",
        region: "Hetauda, Birgunj & East",
      },
    ],
  },
  {
    id: "mtn",
    name: "Mountain Routes",
    sub: "Trekking Access",
    icon: JOURNEY_ICONS.road,
    title: "Reach the Trailheads",
    text: "Hill roads to the north and east of the valley.",
    cta: "Plan Your Mountain Trip",
    image: "/assets/vehicle-rental-hero-hd.jpg",
    imageAlt: "Mountain highway and 4WD trekking access road",
    defaultCategory: "day-return-trips",
    rows: [
      {
        name: "Trishuli, Dhunche & Rasuwa",
        icon: JOURNEY_ICONS.peak,
        fallbackCount: "4 routes",
        categorySlug: "day-return-trips",
        region: "Trishuli, Dhunche & Rasuwa",
      },
      {
        name: "Daman & Simbhanjyang",
        icon: JOURNEY_ICONS.road,
        fallbackCount: "2 routes",
        categorySlug: "day-return-trips",
        region: "Daman & Simbhanjyang",
      },
      {
        name: "Namobuddha, Kodari & Jiri",
        icon: JOURNEY_ICONS.car,
        fallbackCount: "31 routes",
        categorySlug: "day-return-trips",
        region: "Namobuddha, Kodari & Jiri",
      },
    ],
  },
  {
    id: "other",
    name: "Other Routes",
    sub: "Multi-Day & Custom",
    icon: JOURNEY_ICONS.car,
    title: "Longer Journeys",
    text: "Multi-day tours, or ask for your own route.",
    cta: "Plan Your Own Trip",
    image: "/assets/vehicle-land-cruiser-prado.jpg",
    imageAlt: "Toyota Land Cruiser Prado for multi-day Nepal tours",
    defaultCategory: "multi-day-tours",
    rows: [
      {
        name: "Multi-Day Tours",
        icon: JOURNEY_ICONS.cal,
        fallbackCount: "3 tours",
        categorySlug: "multi-day-tours",
      },
      {
        name: "Custom Route",
        icon: JOURNEY_ICONS.road,
        fallbackCount: "Request a quote",
        categorySlug: "CUSTOM",
      },
    ],
  },
];

export function formatVehicleFare(
  amount: number | undefined,
  pricesVisible: boolean,
  currencyLabel: string
): string {
  if (!pricesVisible || typeof amount !== "number") {
    return "Request a Quote";
  }
  const numStr = amount.toLocaleString("en-US");
  const cleanCurrency = currencyLabel.trim();
  return cleanCurrency ? `${cleanCurrency} ${numStr}` : numStr;
}

export function getDistanceSubLabel(categorySlug: RateCategorySlug): string | null {
  if (categorySlug === "day-return-trips") return "Return distance";
  if (categorySlug === "multi-day-tours") return "Total tour distance";
  return null;
}

export function getServiceRuleNote(svc: PublicRateServiceDTO): string | null {
  if (svc.categorySlug === "kathmandu-half-day") {
    return "4 hrs or 40 km · Extra hours or km are charged additionally";
  }
  if (svc.categorySlug === "kathmandu-full-day") {
    return "8 hrs or 80 km · Extra hours or km are charged additionally";
  }
  if (svc.categorySlug === "airport-other-charges") {
    const lower = svc.displayName.toLowerCase();
    if (lower.includes("airport") && (lower.includes("arrival") || lower.includes("departure"))) {
      return "Airport arrival/departure covers 2 hours";
    }
    if (lower.includes("disposal") || lower.includes("hourly") || lower.includes("per hour")) {
      return "Hourly disposal has a 4-hour minimum";
    }
  }
  return null;
}

export function getCategoryBannerNote(
  categorySlug: "ALL" | RateCategorySlug
): string | null {
  switch (categorySlug) {
    case "kathmandu-half-day":
      return "Half Day packages cover 4 hrs or 40 km. Extra hours or km are charged additionally.";
    case "kathmandu-full-day":
      return "Full Day packages cover 8 hrs or 80 km. Extra hours or km are charged additionally.";
    case "airport-other-charges":
      return "Airport arrival/departure covers 2 hours. Hourly disposal has a 4-hour minimum. Extra hours or km are charged additionally.";
    case "day-return-trips":
      return "Distances shown are round-trip return distances. One-way, multi-stop, and unlisted destinations receive a custom quotation.";
    case "multi-day-tours":
      return "Distances shown are total tour distances across the multi-day circuit.";
    default:
      return null;
  }
}

export default function RouteFareFinderClient({
  externalData,
  loading,
  error,
  onRetry,
  selectedVehicleOverride,
  onEnquire,
  onRequestCustomQuote,
  whatsappNumber = "9779851000000",
}: {
  externalData: PublicVehicleRatesPayload | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  selectedVehicleOverride?: RateVehicleCode | "ALL" | null;
  onEnquire: (selection: RateEnquirySelection) => void;
  onRequestCustomQuote: (searchQuery: string) => void;
  whatsappNumber?: string;
}) {
  const [search, setSearch] = useState("");
  const [activeJourneyTab, setActiveJourneyTab] = useState<JourneyTabId>("ktm");
  const [openDetailRow, setOpenDetailRow] = useState<JourneyRowSpec | null>(
    JOURNEY_TABS[0].rows[0]
  );
  const [isManualRowLocked, setIsManualRowLocked] = useState(false);
  const [detailVehicle, setDetailVehicle] = useState<RateVehicleCode>("CAR");
  const [pickedServiceIds, setPickedServiceIds] = useState<string[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<RateVehicleCode | "ALL">(
    "ALL"
  );
  const [selectedCategory, setSelectedCategory] = useState<
    "ALL" | RateCategorySlug
  >("ALL");
  const [selectedRegion, setSelectedRegion] = useState<string>("ALL");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>(
    {}
  );

  const [isJourneyHovered, setIsJourneyHovered] = useState(false);
  const [greenTabId, setGreenTabId] = useState<JourneyTabId | null>("ktm");

  // Auto-swap through the 5 Journey Tabs every 2 seconds (paused while hovering or after user picks a specific row/service)
  useEffect(() => {
    if (isJourneyHovered || isManualRowLocked) return;
    const timer = window.setInterval(() => {
      setActiveJourneyTab((prev) => {
        const idx = JOURNEY_TABS.findIndex((t) => t.id === prev);
        const nextTab = JOURNEY_TABS[(idx + 1) % JOURNEY_TABS.length];
        setGreenTabId(nextTab.id);
        setOpenDetailRow(nextTab.rows[0] ?? null);
        return nextTab.id;
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [isJourneyHovered, isManualRowLocked]);

  useEffect(() => {
    if (selectedVehicleOverride) {
      setSelectedVehicle(selectedVehicleOverride);
    }
  }, [selectedVehicleOverride]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, selectedVehicle, selectedCategory, selectedRegion]);

  // When user types a search query while inside a specific category, if they want global search we keep category tabs clear:
  // If user starts searching, searching within selectedCategory (or switching to ALL when desired)
  const vehicleTypes = externalData?.vehicleTypes ?? [
    { code: "CAR" as RateVehicleCode, label: "Car", sortOrder: 1 },
    { code: "VAN" as RateVehicleCode, label: "Van", sortOrder: 2 },
    { code: "HIACE" as RateVehicleCode, label: "Hiace", sortOrder: 3 },
    { code: "COASTER" as RateVehicleCode, label: "Coaster", sortOrder: 4 },
    { code: "BUS" as RateVehicleCode, label: "Bus", sortOrder: 5 },
  ];

  const categories = externalData?.categories ?? [];
  const regions = externalData?.dayReturnRegions ?? [];
  const pricesVisible = externalData?.settings.pricesVisible ?? false;
  const currencyLabel = externalData?.settings.currencyLabel ?? "";
  const lastVerifiedDate = externalData?.settings.lastVerifiedDate ?? null;

  const filteredServices = useMemo(() => {
    if (!externalData) return [];
    const q = search.trim().toLowerCase();

    return externalData.services.filter((svc) => {
      if (selectedCategory !== "ALL" && svc.categorySlug !== selectedCategory) {
        return false;
      }
      if (
        selectedCategory === "day-return-trips" &&
        selectedRegion !== "ALL" &&
        svc.region !== selectedRegion
      ) {
        return false;
      }
      if (q) {
        const matchDisplay = svc.displayName.toLowerCase().includes(q);
        const matchSource = svc.sourceName.toLowerCase().includes(q);
        const matchRegion = (svc.region ?? "").toLowerCase().includes(q);
        if (!matchDisplay && !matchSource && !matchRegion) {
          return false;
        }
      }
      return true;
    });
  }, [externalData, search, selectedCategory, selectedRegion]);

  // Count matches across ALL categories when searching so user can switch to All in 1 click if current tab has 0
  const globalSearchMatchCount = useMemo(() => {
    if (!externalData || !search.trim()) return 0;
    const q = search.trim().toLowerCase();
    return externalData.services.filter(
      (svc) =>
        svc.displayName.toLowerCase().includes(q) ||
        svc.sourceName.toLowerCase().includes(q)
    ).length;
  }, [externalData, search]);

  const visibleServices = useMemo(
    () => filteredServices.slice(0, visibleCount),
    [filteredServices, visibleCount]
  );

  const displayedVehicleColumns = useMemo(() => {
    if (selectedVehicle === "ALL") return vehicleTypes;
    return vehicleTypes.filter((vt) => vt.code === selectedVehicle);
  }, [selectedVehicle, vehicleTypes]);

  const categoryBannerNote = getCategoryBannerNote(selectedCategory);

  const currentJourney = useMemo(
    () => JOURNEY_TABS.find((t) => t.id === activeJourneyTab) ?? JOURNEY_TABS[0],
    [activeJourneyTab]
  );

  function getRowCountLabel(row: JourneyRowSpec): string {
    if (row.categorySlug === "CUSTOM") return row.fallbackCount;
    if (!externalData) return row.fallbackCount;
    if (row.region) {
      const reg = regions.find((r) => r.name === row.region);
      return reg ? `${reg.count} routes` : row.fallbackCount;
    }
    const cat = categories.find((c) => c.slug === row.categorySlug);
    if (!cat) return row.fallbackCount;
    const unit = row.categorySlug === "multi-day-tours" ? "tours" : "services";
    return `${cat.count} ${unit}`;
  }

  function handleJourneyRowClick(row: JourneyRowSpec) {
    if (row.categorySlug === "CUSTOM") {
      onRequestCustomQuote("");
      return;
    }
    setIsManualRowLocked(true);
    setOpenDetailRow((prev) => (prev?.name === row.name ? null : row));
    setSearch("");
    setSelectedCategory(row.categorySlug);
    setSelectedRegion(row.region ?? "ALL");
  }

  function togglePickedService(id: string) {
    setIsManualRowLocked(true);
    setPickedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const detailGroups = useMemo(() => {
    if (!openDetailRow || !externalData || openDetailRow.categorySlug === "CUSTOM") {
      return [];
    }
    const items = externalData.services.filter((svc) => {
      if (
        openDetailRow.categorySlug !== "ALL" &&
        svc.categorySlug !== openDetailRow.categorySlug
      ) {
        return false;
      }
      if (openDetailRow.region && svc.region !== openDetailRow.region) {
        return false;
      }
      return true;
    });

    if (openDetailRow.categorySlug === "airport-other-charges") {
      const transfers = items.filter((s) => {
        const l = s.displayName.toLowerCase();
        return (
          l.includes("airport") ||
          l.includes("mountain") ||
          l.includes("ring road")
        );
      });
      const extras = items.filter((s) => !transfers.includes(s));
      const groups: { title: string; items: PublicRateServiceDTO[] }[] = [];
      if (transfers.length > 0) {
        groups.push({ title: "Airport & local transfers", items: transfers });
      }
      if (extras.length > 0) {
        groups.push({ title: "Extra charges for longer trips", items: extras });
      }
      return groups;
    }

    if (items.length <= 4) {
      return [{ title: openDetailRow.name, items }];
    }

    const mid = Math.ceil(items.length / 2);
    return [
      { title: `${openDetailRow.name} (1–${mid})`, items: items.slice(0, mid) },
      {
        title: `${openDetailRow.name} (${mid + 1}–${items.length})`,
        items: items.slice(mid),
      },
    ];
  }, [openDetailRow, externalData]);

  const pickedServices = useMemo(() => {
    if (!externalData || pickedServiceIds.length === 0) return [];
    const map = new Map(externalData.services.map((s) => [s.id, s]));
    return pickedServiceIds
      .map((id) => map.get(id))
      .filter((s): s is PublicRateServiceDTO => Boolean(s));
  }, [externalData, pickedServiceIds]);

  function getServiceUnitLabel(svc: PublicRateServiceDTO): string {
    if (svc.categorySlug === "airport-other-charges") {
      const l = svc.displayName.toLowerCase();
      if (l.includes("overnight")) return "per night";
      if (l.includes("hourly") || l.includes("disposal")) return "per hour · min 4 hrs";
      if (l.includes("per km")) return "per km";
      return "per transfer";
    }
    if (svc.categorySlug === "kathmandu-half-day") return "4 hrs / 40 km";
    if (svc.categorySlug === "kathmandu-full-day") return "8 hrs / 80 km";
    if (svc.categorySlug === "pokhara-local") return "local sightseeing";
    if (svc.categorySlug === "multi-day-tours") return "multi-day tour";
    return "return trip";
  }

  function handleDetailWhatsApp() {
    const cleanWa = whatsappNumber.replace(/\D/g, "") || "9779851000000";
    const vtLabel =
      vehicleTypes.find((v) => v.code === detailVehicle)?.label ?? detailVehicle;
    const lines: string[] = [
      "Namaste Go Nepal Expedition!",
      `I would like a transport quote (${openDetailRow?.name ?? "Nepal Transport"})`,
      `Vehicle: ${vtLabel}`,
    ];
    if (pickedServices.length > 0) {
      lines.push("Selected services:");
      pickedServices.forEach((svc) => {
        const fareStr = formatVehicleFare(
          svc.fares?.[detailVehicle],
          pricesVisible,
          currencyLabel
        );
        lines.push(
          pricesVisible && fareStr !== "Request a Quote"
            ? `- ${svc.displayName}: ${fareStr}`
            : `- ${svc.displayName} (Request a Quote)`
        );
      });
    }
    window.open(
      `https://wa.me/${cleanWa}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function handleDetailBookNow() {
    if (pickedServices.length === 0) return;
    const primary = pickedServices[0];
    const vtLabel =
      vehicleTypes.find((v) => v.code === detailVehicle)?.label ?? detailVehicle;
    const combinedService: PublicRateServiceDTO =
      pickedServices.length === 1
        ? primary
        : {
            ...primary,
            displayName: pickedServices.map((s) => s.displayName).join(" + "),
          };
    const formattedFare =
      pickedServices.length === 1 &&
      pricesVisible &&
      typeof primary.fares?.[detailVehicle] === "number"
        ? formatVehicleFare(
            primary.fares[detailVehicle],
            pricesVisible,
            currencyLabel
          )
        : null;

    onEnquire({
      service: combinedService,
      vehicleCode: detailVehicle,
      vehicleLabel: vtLabel,
      formattedFare,
    });
  }

  function handleJourneyViewAll() {
    const firstRow = currentJourney.rows.find((r) => r.categorySlug !== "CUSTOM");
    if (firstRow) {
      setOpenDetailRow(firstRow);
    } else {
      onRequestCustomQuote("");
    }
  }

  function handleEnquireClick(
    svc: PublicRateServiceDTO,
    vehicleOverride?: RateVehicleCode
  ) {
    const code = vehicleOverride ?? selectedVehicle;
    const vtObj =
      code === "ALL" ? null : vehicleTypes.find((v) => v.code === code) ?? null;
    const vehicleLabel = vtObj ? vtObj.label : "Any Suitable Vehicle";

    let formattedFare: string | null = null;
    if (
      pricesVisible &&
      code !== "ALL" &&
      svc.fares &&
      typeof svc.fares[code] === "number"
    ) {
      formattedFare = formatVehicleFare(
        svc.fares[code],
        pricesVisible,
        currencyLabel
      );
    }

    onEnquire({
      service: svc,
      vehicleCode: code,
      vehicleLabel,
      formattedFare,
    });
  }

  function toggleCardExpand(id: string) {
    setExpandedCardIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <section
      id="route-fare-finder"
      className="scroll-mt-28 pb-10 border-b border-slate-200/80 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
            Official Tariff &amp; Route Directory
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
            Route &amp; Fare Finder
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
            Find transportation rates based on the type of journey you&rsquo;re planning.
          </p>
        </div>

        {lastVerifiedDate && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0f766e]" />
            Rates verified: {lastVerifiedDate}
          </span>
        )}
      </div>

      {/* Journey Tabs Showcase (auto-swaps every 2s when idle) */}
      <div
        className="space-y-4"
        onMouseEnter={() => setIsJourneyHovered(true)}
        onMouseLeave={() => setIsJourneyHovered(false)}
      >
        {/* 5 Journey Tabs with Left/Right Slider Icons */}
        <div className="relative">
          <button
            type="button"
            aria-label="Previous journey category"
            onClick={() => {
              const idx = JOURNEY_TABS.findIndex((t) => t.id === activeJourneyTab);
              const prevTab =
                JOURNEY_TABS[
                  (idx - 1 + JOURNEY_TABS.length) % JOURNEY_TABS.length
                ];
              setActiveJourneyTab(prevTab.id);
              setGreenTabId(prevTab.id);
              setOpenDetailRow(
                prevTab.rows.find((r) => r.categorySlug !== "CUSTOM") ?? null
              );
              setIsManualRowLocked(false);
              document
                .getElementById(`journey-tab-${prevTab.id}`)
                ?.scrollIntoView({
                  behavior: "smooth",
                  inline: "center",
                  block: "nearest",
                });
            }}
            className="absolute -left-2.5 sm:-left-4 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-white/95 border border-slate-200 shadow-md text-[#0f1c2e] hover:bg-[#0f766e] hover:text-white hover:border-[#0f766e] flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <div
            role="tablist"
            aria-label="Choose your journey type"
            className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar px-1"
          >
            {JOURNEY_TABS.map((tab) => {
              const isOn = activeJourneyTab === tab.id;
              const isGreen = greenTabId === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`journey-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isOn}
                  onClick={() => {
                    if (greenTabId === tab.id) {
                      setGreenTabId(null);
                    } else {
                      setActiveJourneyTab(tab.id);
                      setGreenTabId(tab.id);
                      setOpenDetailRow(
                        tab.rows.find((r) => r.categorySlug !== "CUSTOM") ?? null
                      );
                    }
                    setIsManualRowLocked(false);
                  }}
                  className={`group relative overflow-hidden flex-1 min-w-[205px] min-h-[116px] flex flex-col justify-end p-1.5 rounded-2xl text-left border-b-4 transition-all cursor-pointer ${
                    isGreen
                      ? "bg-[#0f766e] border-[#0d4a36] ring-2 ring-[#0f766e]/45 shadow-md"
                      : isOn
                      ? "border-[#0f766e] ring-2 ring-[#0f766e]/45 shadow-md"
                      : "border-transparent opacity-95 hover:opacity-100"
                  }`}
                >
                  {/* Background photo (hidden when clicked into full green mode) */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tab.image}
                    alt={tab.imageAlt}
                    className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ${
                      isGreen
                        ? "opacity-0 scale-105 pointer-events-none"
                        : "opacity-100 group-hover:scale-105"
                    }`}
                  />
                  {/* Bottom dark gradient scrim (hidden in full green mode) */}
                  {!isGreen && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0b1320]/90 via-[#0b1320]/35 to-transparent"
                    />
                  )}
                  <div
                    className={`relative z-10 flex items-center gap-2 rounded-xl px-2.5 py-1.5 backdrop-blur-xs border ${
                      isGreen
                        ? "bg-[#09382a]/60 border-emerald-300/25"
                        : "bg-[#0b1320]/65 border-white/15"
                    }`}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="shrink-0 text-amber-300"
                    >
                      <path d={tab.icon} />
                    </svg>
                    <span className="flex flex-col min-w-0">
                      <strong className="text-[13px] font-extrabold leading-tight text-amber-300 truncate drop-shadow-sm">
                        {tab.name}
                      </strong>
                      <small
                        className={`text-[11px] leading-tight truncate ${
                          isGreen
                            ? "text-amber-100 font-semibold"
                            : "text-amber-100/95 font-medium"
                        }`}
                      >
                        {tab.sub}
                      </small>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Next journey category"
            onClick={() => {
              const idx = JOURNEY_TABS.findIndex((t) => t.id === activeJourneyTab);
              const nextTab = JOURNEY_TABS[(idx + 1) % JOURNEY_TABS.length];
              setActiveJourneyTab(nextTab.id);
              setGreenTabId(nextTab.id);
              setOpenDetailRow(
                nextTab.rows.find((r) => r.categorySlug !== "CUSTOM") ?? null
              );
              setIsManualRowLocked(false);
              document
                .getElementById(`journey-tab-${nextTab.id}`)
                ?.scrollIntoView({
                  behavior: "smooth",
                  inline: "center",
                  block: "nearest",
                });
            }}
            className="absolute -right-2.5 sm:-right-4 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-white/95 border border-slate-200 shadow-md text-[#0f1c2e] hover:bg-[#0f766e] hover:text-white hover:border-[#0f766e] flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>

        {/* 3-Column Journey Feature Panel (always visible) */}
        <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)_240px] bg-[#edf3f2] border border-slate-200/90 rounded-[18px] overflow-hidden shadow-xs">
          {/* Left Curved Photo */}
          <div className="relative min-h-[200px] lg:min-h-[330px] overflow-hidden lg:rounded-[0_45%_45%_0/0_50%_50%_0] bg-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentJourney.image}
              alt={currentJourney.imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          {/* Middle Interactive Rows */}
          <div className="flex flex-col justify-center gap-2 p-4 sm:px-8 sm:py-6">
            <div className="text-[10.5px] sm:text-[12px] font-bold uppercase tracking-wider text-[#0f766e]">
              {currentJourney.name}
            </div>
            <h3 className="font-serif text-xl sm:text-[28px] font-bold leading-tight text-[#0f1c2e]">
              {currentJourney.title}
            </h3>
            <p className="text-xs sm:text-[15px] text-slate-600 mb-1.5 sm:mb-2">
              {currentJourney.text}
            </p>

            <div className="flex flex-col gap-2">
              {currentJourney.rows.map((row) => {
                const isRowOpen = openDetailRow?.name === row.name;
                return (
                  <button
                    key={row.name}
                    type="button"
                    onClick={() => handleJourneyRowClick(row)}
                    className={`group flex items-center gap-2.5 sm:gap-3.5 min-h-[46px] sm:min-h-[52px] px-3.5 sm:px-[18px] py-2 border rounded-[14px] font-semibold text-[13.5px] sm:text-[15px] text-[#0f1c2e] text-left transition-colors cursor-pointer ${
                      isRowOpen
                        ? "bg-[#e6f4f1] border-[#0f766e]"
                        : "bg-white border-slate-200/90 hover:border-[#0f766e] hover:bg-[#e6f4f1]"
                    }`}
                  >
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="shrink-0 text-[#0f766e] sm:w-[22px] sm:h-[22px]"
                    >
                      <path d={row.icon} />
                    </svg>
                    <span className="truncate">{row.name}</span>
                    <em className="ml-auto flex items-center gap-1.5 sm:gap-2 not-italic font-normal text-[12px] sm:text-[13.5px] text-slate-600 group-hover:text-[#0f766e] whitespace-nowrap">
                      <span>{getRowCountLabel(row)}</span>
                      <span
                        aria-hidden="true"
                        className="text-xl sm:text-2xl leading-none font-semibold text-[#0f766e] transition-transform group-hover:translate-x-0.5"
                      >
                        &rsaquo;
                      </span>
                    </em>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right CTA Column */}
          <div className="flex flex-col items-center justify-center gap-2.5 sm:gap-4 border-t lg:border-t-0 lg:border-l border-slate-300/80 mx-4 sm:mx-5 lg:mx-0 lg:my-7 py-4 sm:py-5 lg:py-0 px-4 sm:px-5 text-center text-[#0f766e]">
            <svg
              width="80"
              height="80"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="hidden sm:block shrink-0"
            >
              <path d={currentJourney.icon} />
            </svg>
            <strong className="font-serif text-lg sm:text-2xl font-bold leading-snug text-[#0f1c2e]">
              {currentJourney.cta}
            </strong>
            <button
              type="button"
              onClick={handleJourneyViewAll}
              className="min-h-[40px] sm:min-h-[46px] px-5 sm:px-6 rounded-full bg-[#0f766e] hover:bg-[#115e59] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              View All Rates &rarr;
            </button>
          </div>
        </div>

        {/* Inline Dropdown Detail Section (appears directly below the Journey Panel without an outer box) */}
        {openDetailRow && (
          <div className="pt-4 space-y-5">
            {/* Clean Back Link + Heading */}
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setOpenDetailRow(null)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#0f766e] hover:underline cursor-pointer"
              >
                &larr; Back to {currentJourney.name}
              </button>
              <h3 className="font-serif text-xl sm:text-3xl font-bold text-[#0f1c2e]">
                {openDetailRow.name}
              </h3>
            </div>

            {/* 5 Vehicle Selector Cards with Matching Vehicle Background Images */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {vehicleTypes.map((vt) => {
                const isOn = detailVehicle === vt.code;
                const seatCap =
                  vt.code === "CAR"
                    ? "Up to 3 people"
                    : vt.code === "VAN"
                    ? "Seats on request"
                    : vt.code === "HIACE"
                    ? "Up to 13 people"
                    : vt.code === "COASTER"
                    ? "Up to 20 people"
                    : "Up to 35 people";
                const bgImage =
                  vt.code === "CAR"
                    ? "/assets/vehicle-sedan-car.jpg"
                    : vt.code === "VAN"
                    ? "/assets/vehicle-tourist-van.jpg"
                    : vt.code === "HIACE"
                    ? "/assets/vehicle-toyota-hiace.jpg"
                    : vt.code === "COASTER"
                    ? "/assets/vehicle-toyota-coaster.jpg"
                    : "/assets/vehicle-tourist-bus.jpg";
                return (
                  <button
                    key={vt.code}
                    type="button"
                    onClick={() => setDetailVehicle(vt.code)}
                    aria-pressed={isOn}
                    className={`group relative overflow-hidden rounded-2xl border-2 min-h-[110px] sm:min-h-[136px] p-3 sm:p-3.5 text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isOn
                        ? "border-[#0f766e] ring-4 ring-[#0f766e]/35 shadow-lg -translate-y-0.5 opacity-100"
                        : "border-slate-200/90 opacity-85 hover:opacity-100 hover:border-[#0f766e]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={bgImage}
                      alt={vt.label}
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 transition-colors ${
                        isOn
                          ? "bg-gradient-to-t from-[#0d4a36]/95 via-[#0d4a36]/55 to-[#0d4a36]/20"
                          : "bg-gradient-to-t from-[#0b1320]/90 via-[#0b1320]/40 to-transparent group-hover:from-[#0b1320]/85"
                      }`}
                    />
                    <div className="relative z-10 flex justify-end">
                      {isOn && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0f766e] border border-emerald-300/60 px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-white shadow-sm">
                          ✓ Selected
                        </span>
                      )}
                    </div>
                    <div className="relative z-10">
                      <div className="text-[15px] sm:text-[17px] font-extrabold leading-tight text-white tracking-tight drop-shadow-sm">
                        {vt.label}
                      </div>
                      <span
                        className={`inline-block mt-1 sm:mt-1.5 rounded-full px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-wide shadow-xs ${
                          isOn
                            ? "bg-emerald-300 text-[#0d4a36]"
                            : "bg-black/55 backdrop-blur-xs text-amber-200 border border-white/25"
                        }`}
                      >
                        {seatCap}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 2-Column Grouped Cards with Soft Mint Header Bars */}
            {loading && !externalData ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-sm text-slate-600">
                Loading tariff items...
              </div>
            ) : detailGroups.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-sm text-slate-600">
                No routes found for this selection.
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 ${
                  detailGroups.length > 1 ? "md:grid-cols-2" : ""
                } gap-5`}
              >
                {detailGroups.map((grp) => (
                  <div
                    key={grp.title}
                    className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden"
                  >
                    <div className="bg-[#eef4f1] px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-[#0f5132] border-b border-slate-200/80">
                      {grp.title}
                    </div>
                    <div>
                      {grp.items.map((svc) => {
                        const isAdded = pickedServiceIds.includes(svc.id);
                        const fareText = formatVehicleFare(
                          svc.fares?.[detailVehicle],
                          pricesVisible,
                          currencyLabel
                        );
                        const ruleNote = getServiceRuleNote(svc);
                        const distSub = getDistanceSubLabel(svc.categorySlug);
                        const noteParts: string[] = [];
                        if (svc.distanceKm !== null) {
                          noteParts.push(
                            distSub
                              ? `${distSub} · ${svc.distanceKm} km`
                              : `${svc.distanceKm} km`
                          );
                        }
                        if (ruleNote) noteParts.push(ruleNote);
                        if (svc.requiresSuitabilityNote) {
                          noteParts.push("Vehicle suitability confirmed at booking");
                        }

                        return (
                          <div
                            key={svc.id}
                            className="flex items-center gap-2.5 sm:gap-3.5 px-3.5 sm:px-5 py-3 sm:py-4 border-b border-slate-100 last:border-b-0"
                          >
                            <div className="hidden sm:grid place-items-center w-10 h-10 rounded-full bg-[#eef4f1] text-[#0d4a36] shrink-0">
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d={openDetailRow.icon} />
                              </svg>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="text-[13px] sm:text-[15px] font-bold text-[#0f1c2e] leading-snug">
                                {svc.displayName}
                              </div>
                              {noteParts.length > 0 && (
                                <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-snug">
                                  {noteParts.join(" · ")}
                                </div>
                              )}
                            </div>

                            <div className="text-right shrink-0">
                              <div className="font-sans tabular-nums text-[14.5px] sm:text-[17px] font-bold tracking-tight text-[#0f1c2e] whitespace-nowrap leading-tight">
                                {fareText}
                              </div>
                              <div className="text-[10px] sm:text-[11px] text-slate-500 whitespace-nowrap">
                                {getServiceUnitLabel(svc)}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => togglePickedService(svc.id)}
                              className={`min-h-[34px] sm:min-h-[38px] px-3.5 sm:px-5 rounded-full border text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                                isAdded
                                  ? "bg-[#0d4a36] border-[#0d4a36] text-white"
                                  : "bg-white border-[#0f766e]/40 text-[#0f1c2e] hover:bg-[#eef4f1]"
                              }`}
                            >
                              {isAdded ? "✓ Added" : "Add"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Book Now Section (shown only when 1+ services are added) */}
            {pickedServices.length > 0 && (
              <div className="rounded-2xl bg-white border-2 border-[#0f766e] p-4 sm:p-5 shadow-md flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
                    {pickedServices.length}{" "}
                    {pickedServices.length === 1 ? "Service" : "Services"} Added &bull;{" "}
                    {vehicleTypes.find((v) => v.code === detailVehicle)?.label ??
                      detailVehicle}
                  </div>
                  <div className="font-serif text-lg font-bold text-[#0f1c2e] truncate max-w-[600px]">
                    {pickedServices.map((s) => s.displayName).join(" + ")}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleDetailBookNow}
                    className="min-h-[42px] px-6 rounded-full bg-[#0f766e] hover:bg-[#115e59] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Book Now &rarr;
                  </button>
                  <button
                    type="button"
                    onClick={handleDetailWhatsApp}
                    className="min-h-[42px] px-5 rounded-full border border-[#0f766e] bg-[#e6f4f1] hover:bg-[#0f766e] text-[#0f766e] hover:text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    WhatsApp
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
