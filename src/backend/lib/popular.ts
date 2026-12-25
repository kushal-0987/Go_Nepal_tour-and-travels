import { cacheLife, cacheTag } from "next/cache";
import prisma from "@/backend/lib/prisma";
import { inferPackageType } from "@/backend/lib/provinces";

export interface PopularItemDTO {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  area: string;
  image: string;
  days: number;
  durationNights: number | null;
  maxAltitude: number;
  altitudeApplies: boolean;
  difficulty: string;
  price: number;
  priceUsd: number | null;
  priceConfirmed: boolean;
  startPoint: string;
  seasonMonths: number[];
  provinceSlug: string | null;
  provinceLabel: string | null;
  packageType: "Tours" | "Treks" | "Pilgrimage" | "Wildlife" | "Adventure";
  group: "popular_tour" | "popular_trek" | "regional_favourite";
  trekTier?: "classic" | "accessible" | "specialist";
  priority: number;
  highlightNote?: string;
}

export interface PopularDiscoveryPayload {
  popularTours: PopularItemDTO[];
  popularTreks: PopularItemDTO[];
  regionalFavourites: PopularItemDTO[];
  provinces: { slug: string; officialName: string; shortLabel: string; routeCount: number }[];
}

export const POPULAR_TOURS_CONFIG: {
  slug: string;
  priority: number;
  highlightNote: string;
}[] = [
  {
    slug: "kathmandu-heritage-day-tour",
    priority: 1,
    highlightNote: "UNESCO Durbar Squares, Swayambhunath, Pashupatinath & Boudhanath",
  },
  {
    slug: "pokhara-sarangkot-tour",
    priority: 2,
    highlightNote: "Leading domestic leisure hub · Lakes, caves & Sarangkot sunrise",
  },
  {
    slug: "chitwan-jungle-safari",
    priority: 3,
    highlightNote: "272,923 visitors (FY 2025/26) · Jeep safari & Tharu heritage",
  },
  {
    slug: "lumbini-buddhist-circuit-tour",
    priority: 4,
    highlightNote: "1.1M+ visits (2025) · UNESCO birthplace of Lord Buddha",
  },
  {
    slug: "muktinath-via-jomsom-overland-tour",
    priority: 5,
    highlightNote: "Top ACAP destination · Hindu & Buddhist Mustang pilgrimage",
  },
  {
    slug: "janakpur-mithila-heritage-pilgrimage",
    priority: 6,
    highlightNote: "Key NTB destination · Janaki Mandir & Mithila culture",
  },
  {
    slug: "nepal-heritage-and-wildlife-tour",
    priority: 7,
    highlightNote: "Flagship combined circuit · Kathmandu, Pokhara & Chitwan",
  },
];

export const POPULAR_TREKS_CONFIG: {
  slug: string;
  priority: number;
  trekTier: "classic" | "accessible" | "specialist";
  highlightNote: string;
}[] = [
  {
    slug: "everest-base-camp-trek",
    priority: 1,
    trekTier: "classic",
    highlightNote: "47,524 foreign visitors (Sagarmatha NP, 2025) · Khumbu classic",
  },
  {
    slug: "annapurna-base-camp-trek",
    priority: 2,
    trekTier: "classic",
    highlightNote: "508,476 ACAP visitors (FY 2025/26) · Annapurna Sanctuary",
  },
  {
    slug: "annapurna-circuit-trek",
    priority: 3,
    trekTier: "classic",
    highlightNote: "Iconic high-pass circuit across Thorong La to Muktinath",
  },
  {
    slug: "ghorepani-poon-hill-trek",
    priority: 4,
    trekTier: "classic",
    highlightNote: "Best first-time Annapurna sunrise viewpoint trek",
  },
  {
    slug: "mardi-himal-trek",
    priority: 5,
    trekTier: "accessible",
    highlightNote: "Shorter high-ridge route beneath Machhapuchhre",
  },
  {
    slug: "langtang-valley-trek",
    priority: 6,
    trekTier: "accessible",
    highlightNote: "10,637 foreign visitors (2025) · Closest Himalayan valley to Kathmandu",
  },
  {
    slug: "gokyo-valley-trek",
    priority: 7,
    trekTier: "specialist",
    highlightNote: "Glacial turquoise lakes & Gokyo Ri panorama (Khumbu)",
  },
  {
    slug: "manaslu-circuit-trek",
    priority: 8,
    trekTier: "specialist",
    highlightNote: "Remote restricted-area circuit over Larkya La Pass",
  },
  {
    slug: "upper-mustang-trek",
    priority: 9,
    trekTier: "specialist",
    highlightNote: "Trans-Himalayan walled kingdom of Lo Manthang",
  },
];

export const REGIONAL_FAVOURITES_CONFIG: {
  slug: string;
  priority: number;
  highlightNote: string;
}[] = [
  { slug: "ghandruk-sikles-gurung-villages-tour", priority: 1, highlightNote: "Gurung heritage villages · 3N / 4D" },
  { slug: "ghandruk-sikles-khumai-danda-combined-draft", priority: 2, highlightNote: "Combined Kaski ridge route · 4N / 5D" },
  { slug: "aama-yangri-helambu-short-trek", priority: 3, highlightNote: "Short Helambu ridge escape · 1N / 2D" },
  { slug: "sailung-ridge-short-tour", priority: 4, highlightNote: "Weekend hundred-hill ridge · 1N / 2D" },
  { slug: "rara-lake-by-air-tour", priority: 5, highlightNote: "Remote alpine lake by air · 7N / 8D" },
  { slug: "badimalika-pilgrimage-trek", priority: 6, highlightNote: "Far-west camping pilgrimage · 6N / 7D" },
  { slug: "ilam-kanyam-fikkal-antu-danda-tour", priority: 7, highlightNote: "Eastern tea hills & sunrise · 3N / 4D" },
  { slug: "kalinchowk-dolakha-bhimsen-tour", priority: 8, highlightNote: "Seasonal winter favourite · 1N / 2D" },
];

export async function getPopularDiscoveryData(): Promise<PopularDiscoveryPayload> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", "provinces");

  const allSlugs = Array.from(
    new Set([
      ...POPULAR_TOURS_CONFIG.map((x) => x.slug),
      ...POPULAR_TREKS_CONFIG.map((x) => x.slug),
      ...REGIONAL_FAVOURITES_CONFIG.map((x) => x.slug),
    ]),
  );

  try {
    const [trips, provinces] = await Promise.all([
      prisma.trip.findMany({
        where: {
          slug: { in: allSlugs },
          isPublished: true,
        },
        include: {
          primaryProvince: {
            select: { slug: true, officialName: true, shortLabel: true },
          },
        },
      }),
      prisma.province.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          _count: {
            select: {
              tripLinks: {
                where: { trip: { isPublished: true } },
              },
            },
          },
        },
      }),
    ]);

    const bySlug = new Map(trips.map((t) => [t.slug, t]));

    const toDto = (
      slug: string,
      group: PopularItemDTO["group"],
      priority: number,
      highlightNote: string,
      trekTier?: PopularItemDTO["trekTier"],
    ): PopularItemDTO | null => {
      const t = bySlug.get(slug);
      if (!t) return null;
      return {
        id: t.id,
        slug: t.slug,
        name: t.name,
        tagline: t.tagline.replace(/\*\*/g, "").trim(),
        area: t.area.replace(/\*\*/g, "").trim(),
        image: t.imageVerified ? t.image : "/images/provinces/image-pending-verification.svg",
        days: t.days,
        durationNights: t.durationNights ?? (t.days > 1 ? t.days - 1 : 0),
        maxAltitude: t.maxAltitude,
        altitudeApplies: t.altitudeApplies,
        difficulty: t.difficulty,
        price: t.price,
        priceUsd: t.priceUsd,
        priceConfirmed: t.priceConfirmed,
        startPoint: t.startPoint,
        seasonMonths: t.seasonMonths,
        provinceSlug: t.primaryProvince?.slug ?? null,
        provinceLabel: t.primaryProvince?.shortLabel ?? null,
        packageType: inferPackageType(t),
        group,
        trekTier,
        priority,
        highlightNote,
      };
    };

    const popularTours = POPULAR_TOURS_CONFIG.map((cfg) =>
      toDto(cfg.slug, "popular_tour", cfg.priority, cfg.highlightNote),
    ).filter((x): x is PopularItemDTO => Boolean(x));

    const popularTreks = POPULAR_TREKS_CONFIG.map((cfg) =>
      toDto(cfg.slug, "popular_trek", cfg.priority, cfg.highlightNote, cfg.trekTier),
    ).filter((x): x is PopularItemDTO => Boolean(x));

    const regionalFavourites = REGIONAL_FAVOURITES_CONFIG.map((cfg) =>
      toDto(cfg.slug, "regional_favourite", cfg.priority, cfg.highlightNote),
    ).filter((x): x is PopularItemDTO => Boolean(x));

    return {
      popularTours,
      popularTreks,
      regionalFavourites,
      provinces: provinces.map((p) => ({
        slug: p.slug,
        officialName: p.officialName,
        shortLabel: p.shortLabel,
        routeCount: p._count.tripLinks,
      })),
    };
  } catch (err) {
    console.warn("[popular] Unable to load popular discovery data:", err);
    return {
      popularTours: [],
      popularTreks: [],
      regionalFavourites: [],
      provinces: [],
    };
  }
}
