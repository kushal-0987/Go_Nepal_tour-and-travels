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
  provinces: {
    slug: string;
    officialName: string;
    shortLabel: string;
    routeCount: number;
  }[];
}

function normalizeGroup(
  raw: string | null | undefined,
): PopularItemDTO["group"] {
  if (raw === "popular_tour") return "popular_tour";
  if (raw === "popular_trek") return "popular_trek";
  return "regional_favourite";
}

function normalizeTier(
  raw: string | null | undefined,
): PopularItemDTO["trekTier"] {
  if (raw === "classic" || raw === "accessible" || raw === "specialist") {
    return raw;
  }
  return undefined;
}

export async function getPopularDiscoveryData(): Promise<PopularDiscoveryPayload> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", "provinces");

  try {
    const [trips, provinces] = await Promise.all([
      prisma.trip.findMany({
        where: {
          isPublished: true,
          isPopular: true,
        },
        orderBy: [{ popularOrder: "asc" }, { name: "asc" }],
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

    const popularTours: PopularItemDTO[] = [];
    const popularTreks: PopularItemDTO[] = [];
    const regionalFavourites: PopularItemDTO[] = [];

    for (const t of trips) {
      const group = normalizeGroup(t.popularGroup);
      const item: PopularItemDTO = {
        id: t.id,
        slug: t.slug,
        name: t.name,
        tagline: t.tagline.replace(/\*\*/g, "").trim(),
        area: t.area.replace(/\*\*/g, "").trim(),
        image: t.imageVerified
          ? t.image
          : "/images/provinces/image-pending-verification.svg",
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
        trekTier: normalizeTier(t.popularTier),
        priority: t.popularOrder,
        highlightNote: t.popularNote ?? undefined,
      };

      if (group === "popular_tour") {
        popularTours.push(item);
      } else if (group === "popular_trek") {
        popularTreks.push(item);
      } else {
        regionalFavourites.push(item);
      }
    }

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
