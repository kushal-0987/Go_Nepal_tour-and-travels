import { cacheLife, cacheTag } from "next/cache";
import prisma from "@/backend/lib/prisma";
import { NEPAL_PROVINCES } from "@/backend/data/province-sources";
import {
  parseCustomSections,
  parsePriceTiers,
  parseServiceGroups,
} from "@/backend/lib/weather-locations";
import type { TripDTO } from "@/backend/lib/types";

export const PROVINCE_PACKAGE_TYPES = [
  "All",
  "Tours",
  "Treks",
  "Pilgrimage",
  "Wildlife",
  "Adventure",
] as const;

export type ProvincePackageTypeFilter = (typeof PROVINCE_PACKAGE_TYPES)[number];

export const PROVINCE_SORT_OPTIONS = [
  "featured",
  "shortest",
  "duration",
  "az",
] as const;

export type ProvinceSortOption = (typeof PROVINCE_SORT_OPTIONS)[number];

export interface ProvinceBadgeDTO {
  slug: string;
  shortLabel: string;
  officialName: string;
  relationType: "PRIMARY" | "INCLUDES_STOP" | "CROSS_PROVINCE";
}

export interface ProvinceRouteCardDTO {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  area: string;
  image: string;
  imageVerified: boolean;
  days: number;
  durationNights: number | null;
  maxAltitude: number;
  altitudeApplies: boolean;
  difficulty: string;
  difficultyApproved: boolean;
  price: number;
  priceUsd: number | null;
  priceConfirmed: boolean;
  startPoint: string;
  endPoint: string;
  routeSummary: string | null;
  packageType: Exclude<ProvincePackageTypeFilter, "All">;
  isFeatured: boolean;
  featuredOrder: number;
  isPriorityTour?: boolean;
  primaryProvinceSlug: string | null;
  provinceBadges: ProvinceBadgeDTO[];
}

export interface ProvinceDestinationDTO {
  id: string;
  slug: string;
  name: string;
  district: string | null;
  category: string | null;
  elevationM: number | null;
  summary: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface ProvinceDiscoveryItemDTO {
  id: string;
  slug: string;
  officialName: string;
  shortLabel: string;
  legacyNames: string[];
  shortDescription: string;
  identitySummary: string | null;
  thumbnailImage: string;
  thumbnailSubject: string | null;
  cardTagline: string | null;
  toursCoverImage: string | null;
  treksCoverImage: string | null;
  sortOrder: number;
  routeCount: number;
  featuredRoute: ProvinceRouteCardDTO | null;
  routes: ProvinceRouteCardDTO[];
  destinations: ProvinceDestinationDTO[];
}

export interface TripRouteStopDTO {
  id: string;
  stopOrder: number;
  name: string;
  district: string | null;
  provinceSlug: string | null;
  latitude: number | null;
  longitude: number | null;
  elevationM: number | null;
  segmentMode: "ROAD" | "TREK" | "FLIGHT" | "CABLE_CAR" | "BOAT";
  country?: string | null;
  adminRegion?: string | null;
  prefectureDistrict?: string | null;
  locality?: string | null;
  accessHub?: string | null;
  destinationRole?: string | null;
  isOptional?: boolean;
  isStart: boolean;
  isEnd: boolean;
  isOvernight: boolean;
  stayNote: string | null;
}

export interface SiblingVariantDTO {
  id: string;
  slug: string;
  name: string;
  days: number;
  durationNights: number | null;
  packageType: string;
  startPoint: string;
  endPoint: string;
  variantDifference: string | null;
  isPublished: boolean;
  workflowStage: string;
  sourceStatus: string | null;
}

export interface SourceEvidenceDTO {
  code: string;
  title: string;
  url: string;
  publisher: string;
  sourceType: string;
}

export interface TripProvinceDetailExtrasDTO {
  isPublished: boolean;
  workflowStage: string;
  sourceStatus: string | null;
  catalogueCode: string | null;
  packageType: Exclude<ProvincePackageTypeFilter, "All">;
  durationNights: number | null;
  clientDurationNote: string | null;
  validationNotes: string | null;
  routeSummary: string | null;
  packageFamilySlug: string | null;
  variantDifference: string | null;
  priceConfirmed: boolean;
  altitudeApplies: boolean;
  difficultyApproved: boolean;
  imageVerified: boolean;
  imageSourceUrl: string | null;
  imageProvider: string | null;
  imageLicense: string | null;
  primaryProvince: {
    slug: string;
    shortLabel: string;
    officialName: string;
  } | null;
  provinceBadges: ProvinceBadgeDTO[];
  routeStops: TripRouteStopDTO[];
  siblingVariants: SiblingVariantDTO[];
  approvedFaqIds: string[];
  sources: SourceEvidenceDTO[];
}

export function inferPackageType(trip: {
  packageType?: string | null;
  categories?: string[];
  name?: string;
}): Exclude<ProvincePackageTypeFilter, "All"> {
  const raw = trip.packageType?.trim();
  if (
    raw === "Tours" ||
    raw === "Treks" ||
    raw === "Pilgrimage" ||
    raw === "Wildlife" ||
    raw === "Adventure"
  ) {
    return raw;
  }
  const cats = (trip.categories ?? []).map((c) => c.toLowerCase());
  const lowerName = (trip.name ?? "").toLowerCase();
  if (cats.includes("wildlife-safari") || /safari|wildlife|birdwatch/i.test(lowerName)) {
    return "Wildlife";
  }
  if (
    cats.includes("expeditions") ||
    cats.includes("peak-climbing") ||
    /expedition|peak climbing/i.test(lowerName)
  ) {
    return "Adventure";
  }
  if (/pilgrimage|muktinath|janakpur|pathibhara|halesi|lumbini|kalinchowk|manakamana|gosainkunda/i.test(lowerName)) {
    return "Pilgrimage";
  }
  if (cats.includes("trekking") || cats.includes("short-trek") || /trek/i.test(lowerName)) {
    return "Treks";
  }
  return "Tours";
}

export function resolveProvinceSlug(input: string): string | null {
  const cleaned = decodeURIComponent(input)
    .trim()
    .toLowerCase()
    .replace(/_/g, "-");
  for (const p of NEPAL_PROVINCES) {
    if (
      cleaned === p.slug ||
      cleaned === `${p.slug}-province` ||
      cleaned === p.officialName.toLowerCase() ||
      cleaned === p.officialName.toLowerCase().replace(/\s+/g, "-")
    ) {
      return p.slug;
    }
    for (const legacy of p.legacyNames) {
      const legNorm = legacy.toLowerCase().replace(/[.\s]+/g, "-").replace(/-+/g, "-");
      if (cleaned === legacy.toLowerCase() || cleaned === legNorm) {
        return p.slug;
      }
    }
  }
  if (cleaned === "sudurpaschim" || cleaned === "far-west" || cleaned === "far-western") {
    return "sudurpashchim";
  }
  return null;
}

function cleanText(raw: string): string {
  return raw
    .replace(/^\*{0,2}\s*(Area\s*Label|Tagline|Location|Region)\s*:?\s*\*{0,2}\s*/i, "")
    .replace(/\*\*/g, "")
    .trim();
}

export function filterAndSortProvinceRoutes(
  routes: ProvinceRouteCardDTO[],
  typeFilter: ProvincePackageTypeFilter = "All",
  sortBy: ProvinceSortOption = "featured",
): ProvinceRouteCardDTO[] {
  const filtered =
    typeFilter === "All"
      ? [...routes]
      : routes.filter((r) => r.packageType === typeFilter);

  filtered.sort((a, b) => {
    if (sortBy === "shortest" || sortBy === "duration") {
      if (a.days !== b.days) return a.days - b.days;
      return a.name.localeCompare(b.name);
    }
    if (sortBy === "az") {
      return a.name.localeCompare(b.name);
    }
    // Default: "featured"
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    if (a.featuredOrder !== b.featuredOrder) return a.featuredOrder - b.featuredOrder;
    return a.name.localeCompare(b.name);
  });

  return filtered;
}

export async function getProvincesDiscoveryPayload(): Promise<ProvinceDiscoveryItemDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", "provinces");

  try {
    const provinces = await prisma.province.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        destinations: {
          where: { isResearchLead: false },
          orderBy: { name: "asc" },
        },
        tripLinks: {
          where: {
            trip: { isPublished: true },
          },
          include: {
            trip: {
              include: {
                primaryProvince: {
                  select: { slug: true },
                },
                provinces: {
                  orderBy: { sortOrder: "asc" },
                  include: {
                    province: {
                      select: {
                        slug: true,
                        shortLabel: true,
                        officialName: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (provinces.length === 0) {
      return NEPAL_PROVINCES.map((p) => ({
        id: p.slug,
        slug: p.slug,
        officialName: p.officialName,
        shortLabel: p.shortLabel,
        legacyNames: p.legacyNames,
        shortDescription: p.shortDescription,
        identitySummary: p.identitySummary,
        thumbnailImage: p.thumbnailImage,
        thumbnailSubject: p.thumbnailSubject,
        cardTagline: null,
        toursCoverImage: null,
        treksCoverImage: null,
        sortOrder: p.sortOrder,
        routeCount: 0,
        featuredRoute: null,
        routes: [],
        destinations: [],
      }));
    }

    return provinces.map((prov) => {
      const seenTripIds = new Set<string>();
      const rawRoutes: ProvinceRouteCardDTO[] = [];

      for (const link of prov.tripLinks) {
        const t = link.trip;
        if (!t.isPublished || seenTripIds.has(t.id)) continue;
        seenTripIds.add(t.id);

        rawRoutes.push({
          id: t.id,
          slug: t.slug,
          name: t.name,
          tagline: cleanText(t.tagline),
          area: cleanText(t.area),
          image: t.imageVerified ? t.image : "/images/provinces/image-pending-verification.svg",
          imageVerified: t.imageVerified,
          days: t.days,
          durationNights: t.durationNights ?? (t.days > 1 ? t.days - 1 : 0),
          maxAltitude: t.maxAltitude,
          altitudeApplies: t.altitudeApplies,
          difficulty: t.difficulty,
          difficultyApproved: t.difficultyApproved,
          price: t.price,
          priceUsd: t.priceUsd,
          priceConfirmed: t.priceConfirmed,
          startPoint: t.startPoint,
          endPoint: t.endPoint,
          routeSummary: t.routeSummary,
          packageType: inferPackageType(t),
          isFeatured: t.isFeatured,
          featuredOrder: t.featuredOrder,
          isPriorityTour: t.isPriorityTour,
          primaryProvinceSlug: t.primaryProvince?.slug ?? null,
          provinceBadges: t.provinces.map((tp) => ({
            slug: tp.province.slug,
            shortLabel: tp.province.shortLabel,
            officialName: tp.province.officialName,
            relationType: tp.relationType,
          })),
        });
      }

      const sortedRoutes = filterAndSortProvinceRoutes(rawRoutes, "All", "featured");
      const explicitFeatured = prov.featuredTripId
        ? sortedRoutes.find((r) => r.id === prov.featuredTripId) ?? null
        : null;
      const featuredRoute = explicitFeatured ?? sortedRoutes[0] ?? null;

      return {
        id: prov.id,
        slug: prov.slug,
        officialName: prov.officialName,
        shortLabel: prov.shortLabel,
        legacyNames: prov.legacyNames,
        shortDescription: prov.shortDescription,
        identitySummary: prov.identitySummary,
        thumbnailImage: prov.thumbnailImage,
        thumbnailSubject: prov.thumbnailSubject,
        cardTagline: prov.cardTagline,
        toursCoverImage: prov.toursCoverImage,
        treksCoverImage: prov.treksCoverImage,
        sortOrder: prov.sortOrder,
        routeCount: sortedRoutes.length,
        featuredRoute,
        routes: sortedRoutes,
        destinations: prov.destinations.map((d) => ({
          id: d.id,
          slug: d.slug,
          name: d.name,
          district: d.district,
          category: d.category,
          elevationM: d.elevationM,
          summary: d.summary,
          latitude: d.latitude,
          longitude: d.longitude,
        })),
      };
    });
  } catch (err) {
    console.warn("[provinces] Falling back to static province list:", err);
    return NEPAL_PROVINCES.map((p) => ({
      id: p.slug,
      slug: p.slug,
      officialName: p.officialName,
      shortLabel: p.shortLabel,
      legacyNames: p.legacyNames,
      shortDescription: p.shortDescription,
      identitySummary: p.identitySummary,
      thumbnailImage: p.thumbnailImage,
      thumbnailSubject: p.thumbnailSubject,
      cardTagline: null,
      toursCoverImage: null,
      treksCoverImage: null,
      sortOrder: p.sortOrder,
      routeCount: 0,
      featuredRoute: null,
      routes: [],
      destinations: [],
    }));
  }
}

export async function getProvincePageData(
  slugInput: string,
  options?: { type?: string; sort?: string },
) {
  const canonicalSlug = resolveProvinceSlug(slugInput);
  if (!canonicalSlug) return null;

  const allProvinces = await getProvincesDiscoveryPayload();
  const province = allProvinces.find((p) => p.slug === canonicalSlug);
  if (!province) return null;

  const validType: ProvincePackageTypeFilter = PROVINCE_PACKAGE_TYPES.includes(
    options?.type as ProvincePackageTypeFilter,
  )
    ? (options?.type as ProvincePackageTypeFilter)
    : "All";

  const validSort: ProvinceSortOption = PROVINCE_SORT_OPTIONS.includes(
    options?.sort as ProvinceSortOption,
  )
    ? (options?.sort as ProvinceSortOption)
    : "featured";

  const filteredRoutes = filterAndSortProvinceRoutes(
    province.routes,
    validType,
    validSort,
  );

  return {
    canonicalSlug,
    isLegacyRedirect: slugInput.toLowerCase() !== canonicalSlug,
    province,
    allProvinces,
    activeType: validType,
    activeSort: validSort,
    filteredRoutes,
  };
}

async function queryTripProvinceExtras(
  slug: string,
  includeDraftsForAdmin: boolean,
): Promise<TripProvinceDetailExtrasDTO | null> {
  const trip = await prisma.trip.findFirst({
    where: includeDraftsForAdmin ? { slug } : { slug, isPublished: true },
    include: {
      primaryProvince: {
        select: { slug: true, shortLabel: true, officialName: true },
      },
      provinces: {
        orderBy: { sortOrder: "asc" },
        include: {
          province: {
            select: { slug: true, shortLabel: true, officialName: true },
          },
        },
      },
      routeStops: {
        orderBy: { stopOrder: "asc" },
      },
      faqs: {
        select: { id: true, adminApproved: true },
      },
      evidenceLinks: {
        include: {
          evidence: true,
        },
      },
    },
  });

  if (!trip) return null;

  const siblingVariants: SiblingVariantDTO[] = trip.packageFamilySlug
    ? await prisma.trip
        .findMany({
          where: {
            packageFamilySlug: trip.packageFamilySlug,
            id: { not: trip.id },
            ...(includeDraftsForAdmin ? {} : { isPublished: true }),
          },
          orderBy: [{ days: "asc" }, { name: "asc" }],
          select: {
            id: true,
            slug: true,
            name: true,
            days: true,
            durationNights: true,
            packageType: true,
            categories: true,
            startPoint: true,
            endPoint: true,
            variantDifference: true,
            isPublished: true,
            workflowStage: true,
            sourceStatus: true,
          },
        })
        .then((rows) =>
          rows.map((r) => ({
            id: r.id,
            slug: r.slug,
            name: r.name,
            days: r.days,
            durationNights: r.durationNights ?? (r.days > 1 ? r.days - 1 : 0),
            packageType: inferPackageType(r),
            startPoint: r.startPoint,
            endPoint: r.endPoint,
            variantDifference: r.variantDifference,
            isPublished: r.isPublished,
            workflowStage: r.workflowStage,
            sourceStatus: r.sourceStatus,
          })),
        )
    : [];

  return {
    isPublished: trip.isPublished,
    workflowStage: trip.workflowStage,
    sourceStatus: trip.sourceStatus,
    catalogueCode: trip.catalogueCode,
    packageType: inferPackageType(trip),
    durationNights: trip.durationNights ?? (trip.days > 1 ? trip.days - 1 : 0),
    clientDurationNote: trip.clientDurationNote,
    validationNotes: trip.validationNotes,
    routeSummary: trip.routeSummary,
    packageFamilySlug: trip.packageFamilySlug,
    variantDifference: trip.variantDifference,
    priceConfirmed: trip.priceConfirmed,
    altitudeApplies: trip.altitudeApplies,
    difficultyApproved: trip.difficultyApproved,
    imageVerified: trip.imageVerified,
    imageSourceUrl: trip.imageSourceUrl,
    imageProvider: trip.imageProvider,
    imageLicense: trip.imageLicense,
    primaryProvince: trip.primaryProvince,
    provinceBadges: trip.provinces.map((tp) => ({
      slug: tp.province.slug,
      shortLabel: tp.province.shortLabel,
      officialName: tp.province.officialName,
      relationType: tp.relationType,
    })),
    routeStops: trip.routeStops.map((s) => ({
      id: s.id,
      stopOrder: s.stopOrder,
      name: s.name,
      district: s.district,
      provinceSlug: s.provinceSlug,
      latitude: s.latitude,
      longitude: s.longitude,
      elevationM: s.elevationM,
      segmentMode: s.segmentMode,
      country: s.country,
      adminRegion: s.adminRegion,
      prefectureDistrict: s.prefectureDistrict,
      locality: s.locality,
      accessHub: s.accessHub,
      destinationRole: s.destinationRole,
      isOptional: s.isOptional,
      isStart: s.isStart,
      isEnd: s.isEnd,
      isOvernight: s.isOvernight,
      stayNote: s.stayNote,
    })),
    siblingVariants,
    approvedFaqIds: trip.faqs
      .filter((f) => f.adminApproved)
      .map((f) => f.id),
    sources: trip.evidenceLinks.map((el) => ({
      code: el.evidence.code,
      title: el.evidence.title,
      url: el.evidence.url,
      publisher: el.evidence.publisher,
      sourceType: el.evidence.sourceType,
    })),
  };
}

export async function getPublishedTripProvinceExtras(
  slug: string,
): Promise<TripProvinceDetailExtrasDTO | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", `trip-${slug}`, "provinces");
  return queryTripProvinceExtras(slug, false);
}

export async function getAdminPreviewTripProvinceExtras(
  slug: string,
): Promise<TripProvinceDetailExtrasDTO | null> {
  return queryTripProvinceExtras(slug, true);
}

export async function getTripBySlugForAdminPreview(
  slug: string,
): Promise<TripDTO | null> {
  const t = await prisma.trip.findUnique({
    where: { slug },
    include: {
      itinerary: { orderBy: { dayOrder: "asc" } },
      departures: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { startDate: "asc" },
      },
      faqs: { orderBy: { sortOrder: "asc" } },
      reviews: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!t) return null;

  return {
    id: t.id,
    slug: t.slug,
    name: t.name,
    country: t.country,
    categories: t.categories,
    region: t.region,
    area: cleanText(t.area),
    image: t.imageVerified ? t.image : "/images/provinces/image-pending-verification.svg",
    gallery: t.gallery,
    mapImage: t.mapImage,
    videoUrl: t.videoUrl,
    days: t.days,
    maxAltitude: t.maxAltitude,
    difficulty: t.difficulty,
    price: t.price,
    priceUsd: t.priceUsd,
    groupMax: t.groupMax,
    seasonMonths: t.seasonMonths,
    start: t.startPoint,
    end: t.endPoint,
    tagline: cleanText(t.tagline),
    overview: t.overview,
    itineraryIntro: t.itineraryIntro,
    highlights: t.highlights,
    includes: t.includes,
    excludes: t.excludes,
    gearList: t.gearList,
    accommodationSummary: t.accommodationSummary,
    mealsSummary: t.mealsSummary,
    transportSummary: t.transportSummary,
    weatherLocation: t.weatherLocation,
    weatherLat: t.weatherLat,
    weatherLon: t.weatherLon,
    customSections: parseCustomSections(t.customSections),
    includeGroups: parseServiceGroups(t.includeGroups),
    excludeGroups: parseServiceGroups(t.excludeGroups),
    priceTiers: parsePriceTiers(t.priceTiers),
    badge: t.badge,
    isPublished: t.isPublished,
    isFeatured: t.isFeatured,
    isTopTrek: Boolean(t.isTopTrek),
    featuredOrder: t.featuredOrder,
    metaTitle: t.metaTitle,
    metaDescription: t.metaDescription,
    metaKeywords: t.metaKeywords,
    focusKeyword: t.focusKeyword,
    ogImage: t.ogImage,
    canonicalUrl: t.canonicalUrl,
    updatedAt: t.updatedAt.toISOString(),
    itinerary: t.itinerary.map((d) => ({
      id: d.id,
      dayOrder: d.dayOrder,
      day: d.dayLabel,
      title: d.title,
      altitude: d.altitude,
      note: d.note,
      meals: d.meals,
      accommodation: d.accommodation,
      distanceKm: d.distanceKm,
      durationHrs: d.durationHrs,
      transport: d.transport,
      image: d.image,
      guideLabel: d.guideLabel,
      guideUrl: d.guideUrl,
      tips: d.tips ?? [],
    })),
    departures: t.departures.map((dep) => ({
      id: dep.id,
      startDate: dep.startDate.toISOString(),
      endDate: dep.endDate ? dep.endDate.toISOString() : null,
      priceOverride: dep.priceOverride,
      seatsTotal: dep.seatsTotal,
      seatsBooked: dep.seatsBooked,
      status: dep.status,
      notes: dep.notes,
    })),
    faqs: t.faqs.map((f) => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
      sortOrder: f.sortOrder,
    })),
    reviews: t.reviews.map((r) => ({
      id: r.id,
      tripId: r.tripId,
      tripName: r.tripName ?? t.name,
      tripSlug: t.slug,
      authorName: r.authorName,
      authorCountry: r.authorCountry,
      avatarUrl: r.avatarUrl,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      source: "website",
      tripDate: r.tripDate ? r.tripDate.toISOString() : null,
      verified: r.verified,
      isPublished: r.isPublished,
      showOnHome: r.showOnHome,
    })),
  };
}
