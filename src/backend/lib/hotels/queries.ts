import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import prisma from "@/backend/lib/prisma";

export const HOTEL_PLACEHOLDER_IMAGE =
  "/images/provinces/image-pending-verification.svg";

export interface HotelNavDestination {
  localitySlug: string;
  locality: string;
  count: number;
}

export interface HotelNavCountry {
  countrySlug: string;
  country: string;
  label: string;
  href: string;
  totalHotels: number;
  destinations: HotelNavDestination[];
}

export interface HotelCardDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  propertyType: string;
  internalCategory: string;
  officialStarRating: number | null;
  classificationAuthority: string | null;
  facilities: string[];
  guestRating: number | null;
  reviewCount: number | null;
  reviewSource: string | null;
  priceStatus: string;
  startingRateAmount: number | null;
  startingRateCurrency: string | null;
  verificationStatus: string;
  publicationStatus: string;
  isFeatured: boolean;
  countrySlug: string;
  country: string;
  province: string | null;
  district: string | null;
  localitySlug: string;
  locality: string;
  address: string | null;
  primaryImage: string;
  primaryImageAlt: string;
  imageVerified: boolean;
  href: string;
}

export interface HotelDetailDTO extends HotelCardDTO {
  officialWebsite: string | null;
  email: string | null;
  phone: string | null;
  checkInTime: string | null;
  checkOutTime: string | null;
  cancellationSummary: string | null;
  seasonalClosureNote: string | null;
  nearbyLandmarks: string[];
  latitude: number | null;
  longitude: number | null;
  media: Array<{
    id: string;
    imageUrl: string;
    altText: string;
    category: string;
    sourceUrl: string | null;
    provider: string | null;
    licence: string | null;
    attribution: string | null;
    verificationStatus: string;
    isPrimary: boolean;
  }>;
  roomTypes: Array<{
    id: string;
    name: string;
    description: string | null;
    roomSize: string | null;
    bedType: string | null;
    maxAdults: number;
    maxChildren: number;
    bathroomType: string | null;
    roomView: string | null;
    roomFacilities: string[];
    ratePlans: Array<{
      id: string;
      name: string;
      currency: string;
      basePrice: number | null;
      priceStatus: string;
      taxIncluded: boolean;
      breakfastIncluded: boolean;
      mealPlan: string | null;
      cancellationPolicy: string | null;
    }>;
  }>;
  sources: Array<{
    id: string;
    sourceName: string;
    sourceUrl: string;
    claim: string;
    sourceType: string;
    confidence: string;
  }>;
  relatedTours: Array<{
    tripId: string;
    slug: string;
    name: string;
    days: number;
    stopName: string;
    heroImage: string | null;
  }>;
}

export interface TripAccommodationStopDTO {
  routeStopId: string;
  stopOrder: number;
  stopName: string;
  district: string | null;
  provinceSlug: string | null;
  isOvernight: boolean;
  stayNote: string | null;
  hotels: Array<{
    id: string;
    slug: string;
    name: string;
    propertyType: string;
    internalCategory: string;
    officialStarRating: number | null;
    priceStatus: string;
    startingRateAmount: number | null;
    startingRateCurrency: string | null;
    primaryImage: string;
    primaryImageAlt: string;
    locality: string;
    countrySlug: string;
    localitySlug: string;
    href: string;
    recommended: boolean;
  }>;
}

const COUNTRY_META: Array<{ slug: string; country: string; label: string }> = [
  { slug: "nepal", country: "Nepal", label: "Nepal Hotels" },
  { slug: "india", country: "India", label: "India Hotels" },
  { slug: "tibet", country: "China", label: "Tibet Hotels" },
  { slug: "kailash", country: "China", label: "Kailash Stays" },
];

export const getHotelCountryMeta = (slug: string) => {
  const s = slug.toLowerCase();
  if (s === "nepal") {
    return {
      slug: "nepal",
      title: "Nepal Hotels & Mountain Lodges",
      shortLabel: "Nepal Hotels",
      description:
        "Verified hotels, lakeside resorts, jungle lodges, and Himalayan mountain stays across Kathmandu, Pokhara, Chitwan, Mustang, Manang, Ghandruk, Lumbini, and Everest.",
      heroImage: "/images/hotels/shinta-mani-mustang-exterior.jpg",
    };
  }
  if (s === "india") {
    return {
      slug: "india",
      title: "India Hotels & Heritage Stays",
      shortLabel: "India Hotels",
      description:
        "Curated hotels and pilgrimage accommodation across Vrindavan, Mathura, Varanasi, Jaipur, Delhi, Ayodhya, and Kurukshetra.",
      heroImage: "/images/hotels/radisson-vrindavan.jpg",
    };
  }
  if (s === "tibet") {
    return {
      slug: "tibet",
      title: "Tibet Hotels & Plateau Stays",
      shortLabel: "Tibet Hotels",
      description:
        "Comfortable hotels and guesthouses in Lhasa, Shigatse, Gyantse, and overland gateways across the Tibet Autonomous Region.",
      heroImage: "/images/collections/tibet-potala.jpg",
    };
  }
  if (s === "kailash") {
    return {
      slug: "kailash",
      title: "Mount Kailash & Manasarovar Stays",
      shortLabel: "Kailash Stays",
      description:
        "Practical gateway hotels in Darchen and Saga alongside pilgrimage guesthouses along the Kailash Kora route.",
      heroImage: "/images/collections/kailash-north-face.jpg",
    };
  }
  return null;
};

type RawHotelWithRelations = {
  id: string;
  slug: string;
  name: string;
  description: string;
  propertyType: string;
  internalCategory: string;
  officialStarRating: number | null;
  classificationAuthority: string | null;
  facilities: string[];
  guestRating: number | null;
  reviewCount: number | null;
  reviewSource: string | null;
  priceStatus: string;
  startingRateAmount: number | null;
  startingRateCurrency: string | null;
  verificationStatus: string;
  publicationStatus: string;
  isFeatured: boolean;
  location: {
    countrySlug: string;
    country: string;
    province: string | null;
    district: string | null;
    localitySlug: string;
    locality: string;
    address: string | null;
    latitude?: number | null;
    longitude?: number | null;
  } | null;
  media: Array<{
    imageUrl: string;
    altText: string;
    verificationStatus: string;
    isPrimary: boolean;
  }>;
};

function mapHotelCard(hotel: RawHotelWithRelations): HotelCardDTO | null {
  if (!hotel.location) return null;
  const primary =
    hotel.media.find((m) => m.isPrimary) ?? hotel.media[0] ?? null;
  const countrySlug = hotel.location.countrySlug;
  const localitySlug = hotel.location.localitySlug;
  return {
    id: hotel.id,
    slug: hotel.slug,
    name: hotel.name,
    description: hotel.description,
    propertyType: hotel.propertyType,
    internalCategory: hotel.internalCategory,
    officialStarRating: hotel.officialStarRating,
    classificationAuthority: hotel.classificationAuthority,
    facilities: hotel.facilities,
    guestRating: hotel.guestRating,
    reviewCount: hotel.reviewCount,
    reviewSource: hotel.reviewSource,
    priceStatus: hotel.priceStatus,
    startingRateAmount: hotel.startingRateAmount,
    startingRateCurrency: hotel.startingRateCurrency,
    verificationStatus: hotel.verificationStatus,
    publicationStatus: hotel.publicationStatus,
    isFeatured: hotel.isFeatured,
    countrySlug,
    country: hotel.location.country,
    province: hotel.location.province,
    district: hotel.location.district,
    localitySlug,
    locality: hotel.location.locality,
    address: hotel.location.address,
    primaryImage: primary?.imageUrl || HOTEL_PLACEHOLDER_IMAGE,
    primaryImageAlt: primary?.altText || hotel.name,
    imageVerified: primary?.verificationStatus === "VERIFIED",
    href: `/hotels/${countrySlug}/${localitySlug}/${hotel.slug}`,
  };
}

/** Public navigation mega-menu data (shows only countries/locations with records). */
export async function getHotelNavData(): Promise<HotelNavCountry[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("hotels");
  const rows = await prisma.hotelProperty.findMany({
    where: {
      publicationStatus: { in: ["PUBLISHED", "DRAFT", "PENDING_REVIEW", "APPROVED"] },
      location: { isNot: null },
    },
    select: {
      location: {
        select: {
          countrySlug: true,
          country: true,
          localitySlug: true,
          locality: true,
        },
      },
    },
  });

  const countryMap = new Map<
    string,
    { total: number; localities: Map<string, { locality: string; count: number }> }
  >();

  for (const row of rows) {
    if (!row.location) continue;
    const { countrySlug, localitySlug, locality } = row.location;
    if (!countryMap.has(countrySlug)) {
      countryMap.set(countrySlug, { total: 0, localities: new Map() });
    }
    const c = countryMap.get(countrySlug)!;
    c.total += 1;
    const existing = c.localities.get(localitySlug);
    if (existing) existing.count += 1;
    else c.localities.set(localitySlug, { locality, count: 1 });
  }

  return COUNTRY_META.map((meta) => {
    const data = countryMap.get(meta.slug);
    const destinations: HotelNavDestination[] = data
      ? Array.from(data.localities.entries())
          .map(([localitySlug, v]) => ({
            localitySlug,
            locality: v.locality,
            count: v.count,
          }))
          .sort((a, b) => b.count - a.count || a.locality.localeCompare(b.locality))
      : [];
    return {
      countrySlug: meta.slug,
      country: meta.country,
      label: meta.label,
      href: `/hotels/${meta.slug}`,
      totalHotels: data?.total ?? 0,
      destinations,
    };
  }).filter((c) => c.totalHotels > 0);
}

/** Public hotel directory with optional filters. */
export const getHotelsDirectory = cache(
  async (filters?: {
    countrySlug?: string;
    localitySlug?: string;
    category?: string;
    query?: string;
    featuredOnly?: boolean;
  }): Promise<{
    hotels: HotelCardDTO[];
    categories: Array<{ name: string; count: number }>;
    localities: Array<{
      countrySlug: string;
      localitySlug: string;
      locality: string;
      count: number;
    }>;
  }> => {
    const rows = await prisma.hotelProperty.findMany({
      where: {
        publicationStatus: { in: ["PUBLISHED", "DRAFT", "PENDING_REVIEW", "APPROVED"] },
        location: {
          is: {
            ...(filters?.countrySlug ? { countrySlug: filters.countrySlug } : {}),
            ...(filters?.localitySlug ? { localitySlug: filters.localitySlug } : {}),
          },
        },
        ...(filters?.featuredOnly ? { isFeatured: true } : {}),
      },
      include: {
        location: true,
        media: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 2,
        },
      },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
    });

    const mapped = rows
      .map((r) => mapHotelCard(r))
      .filter((x): x is HotelCardDTO => Boolean(x));

    const catCounts = new Map<string, number>();
    const locCounts = new Map<
      string,
      { countrySlug: string; localitySlug: string; locality: string; count: number }
    >();

    for (const h of mapped) {
      catCounts.set(h.internalCategory, (catCounts.get(h.internalCategory) ?? 0) + 1);
      const locKey = `${h.countrySlug}:${h.localitySlug}`;
      const existing = locCounts.get(locKey);
      if (existing) existing.count += 1;
      else {
        locCounts.set(locKey, {
          countrySlug: h.countrySlug,
          localitySlug: h.localitySlug,
          locality: h.locality,
          count: 1,
        });
      }
    }

    let filtered = mapped;
    if (filters?.category) {
      const targetCat = filters.category.toLowerCase();
      filtered = filtered.filter(
        (h) =>
          h.internalCategory.toLowerCase() === targetCat ||
          h.propertyType.toLowerCase() === targetCat,
      );
    }
    if (filters?.query && filters.query.trim().length > 0) {
      const q = filters.query.trim().toLowerCase();
      filtered = filtered.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.locality.toLowerCase().includes(q) ||
          h.country.toLowerCase().includes(q) ||
          (h.province ?? "").toLowerCase().includes(q) ||
          h.internalCategory.toLowerCase().includes(q) ||
          h.propertyType.toLowerCase().includes(q),
      );
    }

    return {
      hotels: filtered,
      categories: Array.from(catCounts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
      localities: Array.from(locCounts.values()).sort(
        (a, b) => b.count - a.count || a.locality.localeCompare(b.locality),
      ),
    };
  },
);

/** Single hotel detail by slug with rooms, rates, media, sources, and linked tours. */
export const getHotelDetailBySlug = cache(
  async (hotelSlug: string): Promise<HotelDetailDTO | null> => {
    const hotel = await prisma.hotelProperty.findUnique({
      where: { slug: hotelSlug },
      include: {
        location: true,
        media: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        roomTypes: {
          where: { active: true },
          orderBy: { sortOrder: "asc" },
          include: {
            ratePlans: {
              where: { active: true },
              orderBy: { createdAt: "asc" },
            },
          },
        },
        sources: { orderBy: { createdAt: "asc" } },
        tripHotelStops: {
          where: { adminApproved: true },
          include: {
            trip: {
              select: {
                id: true,
                slug: true,
                name: true,
                days: true,
                image: true,
                isPublished: true,
              },
            },
            routeStop: {
              select: { name: true },
            },
          },
          take: 8,
        },
      },
    });

    if (!hotel || !hotel.location) return null;
    const base = mapHotelCard(hotel);
    if (!base) return null;

    const seenTrips = new Set<string>();
    const relatedTours: HotelDetailDTO["relatedTours"] = [];
    for (const link of hotel.tripHotelStops) {
      if (!link.trip.isPublished) continue;
      if (seenTrips.has(link.trip.id)) continue;
      seenTrips.add(link.trip.id);
      relatedTours.push({
        tripId: link.trip.id,
        slug: link.trip.slug,
        name: link.trip.name,
        days: link.trip.days,
        stopName: link.routeStop.name,
        heroImage: link.trip.image,
      });
    }

    return {
      ...base,
      officialWebsite: hotel.officialWebsite,
      email: hotel.email,
      phone: hotel.phone,
      checkInTime: hotel.checkInTime,
      checkOutTime: hotel.checkOutTime,
      cancellationSummary: hotel.cancellationSummary,
      seasonalClosureNote: hotel.seasonalClosureNote,
      nearbyLandmarks: hotel.nearbyLandmarks,
      latitude: hotel.location.latitude,
      longitude: hotel.location.longitude,
      media: hotel.media.map((m) => ({
        id: m.id,
        imageUrl: m.imageUrl,
        altText: m.altText,
        category: m.category,
        sourceUrl: m.sourceUrl,
        provider: m.provider,
        licence: m.licence,
        attribution: m.attribution,
        verificationStatus: m.verificationStatus,
        isPrimary: m.isPrimary,
      })),
      roomTypes: hotel.roomTypes.map((rt) => ({
        id: rt.id,
        name: rt.name,
        description: rt.description,
        roomSize: rt.roomSize,
        bedType: rt.bedType,
        maxAdults: rt.maxAdults,
        maxChildren: rt.maxChildren,
        bathroomType: rt.bathroomType,
        roomView: rt.roomView,
        roomFacilities: rt.roomFacilities,
        ratePlans: rt.ratePlans.map((rp) => ({
          id: rp.id,
          name: rp.name,
          currency: rp.currency,
          basePrice: rp.basePrice,
          priceStatus: rp.priceStatus,
          taxIncluded: rp.taxIncluded,
          breakfastIncluded: rp.breakfastIncluded,
          mealPlan: rp.mealPlan,
          cancellationPolicy: rp.cancellationPolicy,
        })),
      })),
      sources: hotel.sources.map((s) => ({
        id: s.id,
        sourceName: s.sourceName,
        sourceUrl: s.sourceUrl,
        claim: s.claim,
        sourceType: s.sourceType,
        confidence: s.confidence,
      })),
      relatedTours,
    };
  },
);

/** Fetch exact-locality hotel stops attached to a trip for /destinations/[slug]. */
export const getTripAccommodationStops = cache(
  async (tripSlug: string): Promise<TripAccommodationStopDTO[]> => {
    const trip = await prisma.trip.findUnique({
      where: { slug: tripSlug },
      select: { id: true },
    });
    if (!trip) return [];

    const links = await prisma.tripHotelStop.findMany({
      where: {
        tripId: trip.id,
        adminApproved: true,
      },
      include: {
        routeStop: {
          select: {
            id: true,
            stopOrder: true,
            name: true,
            district: true,
            provinceSlug: true,
            isOvernight: true,
            stayNote: true,
          },
        },
        hotel: {
          include: {
            location: true,
            media: {
              orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
              take: 1,
            },
          },
        },
      },
      orderBy: [
        { routeStop: { stopOrder: "asc" } },
        { recommended: "desc" },
        { sortOrder: "asc" },
      ],
    });

    const stopMap = new Map<string, TripAccommodationStopDTO>();
    for (const link of links) {
      if (!link.hotel.location) continue;
      const rs = link.routeStop;
      if (!stopMap.has(rs.id)) {
        stopMap.set(rs.id, {
          routeStopId: rs.id,
          stopOrder: rs.stopOrder,
          stopName: rs.name,
          district: rs.district,
          provinceSlug: rs.provinceSlug,
          isOvernight: rs.isOvernight,
          stayNote: rs.stayNote,
          hotels: [],
        });
      }
      const primary = link.hotel.media[0];
      stopMap.get(rs.id)!.hotels.push({
        id: link.hotel.id,
        slug: link.hotel.slug,
        name: link.hotel.name,
        propertyType: link.hotel.propertyType,
        internalCategory: link.hotel.internalCategory,
        officialStarRating: link.hotel.officialStarRating,
        priceStatus: link.hotel.priceStatus,
        startingRateAmount: link.hotel.startingRateAmount,
        startingRateCurrency: link.hotel.startingRateCurrency,
        primaryImage: primary?.imageUrl || HOTEL_PLACEHOLDER_IMAGE,
        primaryImageAlt: primary?.altText || link.hotel.name,
        locality: link.hotel.location.locality,
        countrySlug: link.hotel.location.countrySlug,
        localitySlug: link.hotel.location.localitySlug,
        href: `/hotels/${link.hotel.location.countrySlug}/${link.hotel.location.localitySlug}/${link.hotel.slug}`,
        recommended: link.recommended,
      });
    }

    return Array.from(stopMap.values()).sort((a, b) => a.stopOrder - b.stopOrder);
  },
);

/** Dashboard stats & records for /admin/hotels. */
export async function getAdminHotelDashboardData() {
  const [
    hotels,
    providers,
    enquiries,
    tripStopLinkCount,
  ] = await Promise.all([
    prisma.hotelProperty.findMany({
      include: {
        location: true,
        media: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        },
        sources: true,
        _count: {
          select: { roomTypes: true, tripHotelStops: true, enquiries: true },
        },
      },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.hotelProvider.findMany({ orderBy: { code: "asc" } }),
    prisma.hotelEnquiry.findMany({
      include: {
        hotel: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.tripHotelStop.count(),
  ]);

  const mediaItems = hotels.flatMap((h) =>
    h.media.map((m) => ({
      id: m.id,
      hotelId: h.id,
      hotelName: h.name,
      hotelSlug: h.slug,
      countrySlug: h.location?.countrySlug ?? "",
      localitySlug: h.location?.localitySlug ?? "",
      locality: h.location?.locality ?? "",
      imageUrl: m.imageUrl,
      altText: m.altText,
      category: m.category,
      sourceUrl: m.sourceUrl,
      provider: m.provider,
      licence: m.licence,
      attribution: m.attribution,
      verificationStatus: m.verificationStatus,
      isPrimary: m.isPrimary,
    })),
  );

  const byCountry: Record<string, number> = {};
  let verifiedCount = 0;
  let publishedCount = 0;
  let verifiedPhotosCount = 0;
  let pendingPhotosCount = 0;

  for (const h of hotels) {
    const c = h.location?.countrySlug || "other";
    byCountry[c] = (byCountry[c] ?? 0) + 1;
    if (h.verificationStatus === "VERIFIED") verifiedCount += 1;
    if (h.publicationStatus === "PUBLISHED") publishedCount += 1;
    for (const m of h.media) {
      if (m.verificationStatus === "VERIFIED") verifiedPhotosCount += 1;
      else pendingPhotosCount += 1;
    }
  }

  return {
    stats: {
      totalHotels: hotels.length,
      publishedCount,
      draftCount: hotels.length - publishedCount,
      verifiedCount,
      pendingVerificationCount: hotels.length - verifiedCount,
      verifiedPhotosCount,
      pendingPhotosCount,
      tripStopLinkCount,
      totalEnquiries: enquiries.length,
      byCountry,
    },
    hotels: hotels.map((h) => ({
      id: h.id,
      slug: h.slug,
      name: h.name,
      propertyType: h.propertyType,
      internalCategory: h.internalCategory,
      officialStarRating: h.officialStarRating,
      priceStatus: h.priceStatus,
      verificationStatus: h.verificationStatus,
      publicationStatus: h.publicationStatus,
      isFeatured: h.isFeatured,
      countrySlug: h.location?.countrySlug ?? "",
      country: h.location?.country ?? "",
      locality: h.location?.locality ?? "",
      localitySlug: h.location?.localitySlug ?? "",
      primaryImage: h.media[0]?.imageUrl ?? HOTEL_PLACEHOLDER_IMAGE,
      mediaCount: h.media.length,
      verifiedMediaCount: h.media.filter((m) => m.verificationStatus === "VERIFIED").length,
      sourceCount: h.sources.length,
      roomTypeCount: h._count.roomTypes,
      tripLinkCount: h._count.tripHotelStops,
      enquiryCount: h._count.enquiries,
      officialWebsite: h.officialWebsite,
      updatedAt: h.updatedAt.toISOString(),
    })),
    providers: providers.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      docsUrl: p.docsUrl,
      isConnected: p.isConnected,
      isActive: p.isActive,
      statusNote: p.statusNote,
      capabilities: p.capabilities,
    })),
    enquiries: enquiries.map((e) => ({
      id: e.id,
      reference: e.reference,
      customerName: e.customerName,
      email: e.email,
      phone: e.phone,
      hotelName: e.hotel?.name ?? null,
      roomCategory: e.categoryPref,
      checkIn: e.checkIn ? e.checkIn.toISOString() : null,
      checkOut: e.checkOut ? e.checkOut.toISOString() : null,
      adults: e.adults,
      children: e.children,
      rooms: e.rooms,
      message: e.message,
      status: e.status,
      createdAt: e.createdAt.toISOString(),
    })),
    mediaItems,
  };
}
