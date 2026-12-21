import { CATEGORIES, COUNTRIES, REGIONS, TRIPS } from "@/backend/data/trips";
import { JOURNAL_STORIES } from "@/backend/data/journal";
import { upcomingDepartures, nprToUsd } from "@/backend/lib/booking";
import type {
  DestinationTaxonomyDTO,
  JournalPostDTO,
  TripDTO,
} from "@/backend/lib/types";

const FEATURED_SLUGS = [
  "everest-base-camp-trek",
  "annapurna-base-camp-trek",
  "manaslu-circuit-trek",
  "langtang-valley-trek",
  "mardi-himal-trek",
  "upper-mustang-trek",
];

export function getFallbackTaxonomy(): DestinationTaxonomyDTO {
  return {
    countries: COUNTRIES.map((c, idx) => ({
      id: c.id,
      slug: c.id,
      name: c.label,
      blurb: c.blurb,
      heroImage: c.image,
      sortOrder: idx + 1,
      isActive: true,
    })),
    categories: CATEGORIES.map((cat, idx) => ({
      id: cat.id,
      slug: cat.id,
      name: cat.label,
      blurb: cat.blurb,
      heroImage: cat.image,
      groupByRegion: cat.id === "trekking",
      sortOrder: idx + 1,
      isActive: true,
    })),
    regions: REGIONS.map((r, idx) => ({
      id: r.id,
      slug: r.id,
      name: r.label,
      countryId: "nepal",
      countrySlug: "nepal",
      blurb: `Guided Himalayan expeditions and teahouse trails across ${r.label}.`,
      heroImage: r.image,
      seoContent: "",
      metaTitle: `${r.label} Treks | Go Nepal Expedition`,
      metaDescription: `Explore certified Sherpa-guided treks across ${r.label} with Go Nepal Expedition.`,
      focusKeyword: r.label,
      sortOrder: idx + 1,
      isActive: true,
    })),
  };
}

export function getFallbackTrips(): TripDTO[] {
  const now = new Date("2027-01-01T00:00:00.000Z");
  const nowIso = "2027-01-01T00:00:00.000Z";
  return TRIPS.map((t, index) => {
    const featIdx = FEATURED_SLUGS.indexOf(t.slug);
    const depDates = upcomingDepartures(now, t.seasonMonths, 4);
    const usd = nprToUsd(t.price);
    return {
      id: t.slug,
      slug: t.slug,
      name: t.name,
      country: t.country,
      categories: [...t.categories],
      region: t.region ?? null,
      area: t.area,
      image: t.image,
      gallery: t.gallery,
      mapImage: null,
      videoUrl: null,
      days: t.days,
      maxAltitude: t.maxAltitude,
      difficulty: t.difficulty,
      price: t.price,
      priceUsd: usd,
      groupMax: t.groupMax,
      seasonMonths: t.seasonMonths,
      start: t.start,
      end: t.end,
      tagline: t.tagline,
      overview: t.overview,
      itineraryIntro: null,
      highlights: t.highlights,
      includes: t.includes,
      excludes: t.excludes,
      gearList: [],
      accommodationSummary: "Handpicked mountain teahouses & Kathmandu hotel",
      mealsSummary: "Full board (Breakfast, Lunch & Dinner) on the trail",
      transportSummary: "Airport transfers & domestic mountain flights / 4WD",
      weatherLocation: t.area,
      weatherLat: null,
      weatherLon: null,
      customSections: [],
      includeGroups: [],
      excludeGroups: [],
      priceTiers: [],
      badge: featIdx !== -1 ? "Best Seller" : null,
      isPublished: true,
      isFeatured: featIdx !== -1,
      isTopTrek: featIdx !== -1,
      featuredOrder: featIdx !== -1 ? featIdx + 1 : index + 20,
      metaTitle: `${t.name} (${t.days} Days) | Go Nepal Expedition`,
      metaDescription: t.tagline,
      metaKeywords: [t.name, t.area, "Nepal trekking", "Go Nepal Expedition"],
      focusKeyword: t.name,
      ogImage: t.image,
      canonicalUrl: null,
      updatedAt: nowIso,
      itinerary: t.itinerary.map((d, di) => ({
        id: `${t.slug}-day-${di + 1}`,
        dayOrder: di + 1,
        day: d.day,
        title: d.title,
        altitude: d.altitude,
        note: d.note ?? null,
      })),
      departures: depDates.map((d, di) => {
        const end = new Date(d.getTime() + t.days * 24 * 60 * 60 * 1000);
        return {
          id: `${t.slug}-dep-${di + 1}`,
          startDate: d.toISOString(),
          endDate: end.toISOString(),
          priceOverride: null,
          seatsTotal: t.groupMax,
          seatsBooked: di === 0 ? Math.min(2, t.groupMax) : 0,
          status: "OPEN",
          notes: null,
        };
      }),
      faqs: [],
      reviews: [],
    };
  });
}

export function getFallbackJournalPosts(): JournalPostDTO[] {
  const nowIso = "2027-01-01T00:00:00.000Z";
  return JOURNAL_STORIES.map((s, idx) => ({
    id: s.id,
    slug: s.slug,
    dispatchNo: s.dispatchNo,
    title: s.title,
    subtitle: s.subtitle,
    excerpt: s.description,
    description: s.description,
    content: `<p>${s.description}</p>`,
    image: s.image,
    authorName: "Go Nepal Sherpa Team",
    authorRole: "Lead Himalayan Guide",
    category: s.badge,
    tags: ["Himalaya", "Nepal Trekking"],
    badge: s.badge,
    badgeType: s.badgeType,
    rating: s.rating,
    ratingCount: s.ratingCount,
    duration: s.duration,
    metricLabel: s.metricLabel,
    metricValue: s.metricValue,
    tariff: s.tariff,
    logisticsBadge: s.logisticsBadge,
    telemetryWarning: s.telemetryWarning ?? null,
    telemetryIcon: s.telemetryIcon ?? null,
    telemetryColor: s.telemetryColor ?? null,
    mirrored: Boolean(s.mirrored),
    readingTimeMin: 6,
    isFeatured: idx < 4,
    sortOrder: idx + 1,
    publishedAt: nowIso,
    updatedAt: nowIso,
    focusKeyword: s.title,
    metaTitle: `${s.title} | Go Nepal Expedition Blog`,
    metaDescription: s.description,
    metaKeywords: [s.title, "Nepal trekking blog"],
    ogImage: s.image,
    canonicalUrl: null,
  }));
}
