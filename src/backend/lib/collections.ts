import { cacheLife, cacheTag } from "next/cache";
import prisma from "@/backend/lib/prisma";
import { inferPackageType } from "@/backend/lib/provinces";

export interface CollectionFaqItem {
  question: string;
  answer: string;
}

export interface CollectionNavItemDTO {
  id: string;
  slug: string;
  title: string;
  shortLabel: string;
  description: string;
  navImage: string;
  sortOrder: number;
  publishedCount: number;
  draftCount: number;
  topLinks: {
    title: string;
    subtitle: string;
    href: string;
    isDraft?: boolean;
  }[];
}

export interface CollectionTripCardDTO {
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
  price: number;
  priceUsd: number | null;
  priceConfirmed: boolean;
  startPoint: string;
  endPoint: string;
  routeSummary: string | null;
  variantDifference: string | null;
  packageType: "Tours" | "Treks" | "Pilgrimage" | "Wildlife" | "Adventure";
  isPublished: boolean;
  sourceStatus: string | null;
  workflowStage: string;
  countries: string[];
  adminRegions: string[];
  primaryDestination: {
    name: string;
    country: string | null;
    adminRegion: string | null;
    prefectureDistrict: string | null;
    locality: string | null;
    accessHub: string | null;
  } | null;
}

export interface CollectionPageDataDTO {
  id: string;
  slug: string;
  title: string;
  shortLabel: string;
  description: string;
  heroHeading: string;
  heroIntro: string;
  heroImage: string;
  navImage: string;
  imageRelevanceVerified: boolean;
  imageSourceVerified: boolean;
  imageLicenseVerified: boolean;
  imageAttribution: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  travelRequirementsNote: string | null;
  highlights: string[];
  faqs: CollectionFaqItem[];
  sortOrder: number;
  publishedTrips: CollectionTripCardDTO[];
  draftTrips: CollectionTripCardDTO[];
  countries: string[];
  adminRegions: string[];
}

function parseFaqs(raw: unknown): CollectionFaqItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (x): x is { question?: unknown; answer?: unknown } =>
        Boolean(x) && typeof x === "object",
    )
    .map((x) => ({
      question: typeof x.question === "string" ? x.question : "",
      answer: typeof x.answer === "string" ? x.answer : "",
    }))
    .filter((x) => x.question.trim().length > 0 && x.answer.trim().length > 0);
}

export async function getNavCollections(): Promise<CollectionNavItemDTO[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", "provinces", "collections");

  try {
    const rows = await prisma.destinationCollection.findMany({
      where: { isActive: true, featuredInNav: true },
      orderBy: { sortOrder: "asc" },
      include: {
        tripLinks: {
          orderBy: { sortOrder: "asc" },
          include: {
            trip: {
              select: {
                id: true,
                slug: true,
                name: true,
                area: true,
                days: true,
                isPublished: true,
                isFeatured: true,
                featuredOrder: true,
              },
            },
          },
        },
      },
    });

    return rows.map((col) => {
      const published = col.tripLinks
        .map((l) => l.trip)
        .filter((t) => t.isPublished)
        .sort((a, b) => {
          if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
          return a.featuredOrder - b.featuredOrder;
        });
      const drafts = col.tripLinks.map((l) => l.trip).filter((t) => !t.isPublished);

      const sourceList = published.length > 0 ? published : drafts;
      const topLinks = sourceList.slice(0, 4).map((t) => ({
        title: t.name,
        subtitle: `${t.days} ${t.days === 1 ? "Day" : "Days"}`,
        href: t.isPublished ? `/destinations/${t.slug}` : `/tours/${col.slug}`,
        isDraft: !t.isPublished,
      }));

      return {
        id: col.id,
        slug: col.slug,
        title: col.title,
        shortLabel: col.shortLabel,
        description: col.description,
        navImage: col.navImage,
        sortOrder: col.sortOrder,
        publishedCount: published.length,
        draftCount: drafts.length,
        topLinks,
      };
    });
  } catch (err) {
    console.warn("[collections] Unable to load nav collections:", err);
    return [];
  }
}

export async function getCollectionPageData(
  slug: string,
): Promise<CollectionPageDataDTO | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", "provinces", "collections");

  try {
    const col = await prisma.destinationCollection.findUnique({
      where: { slug },
      include: {
        tripLinks: {
          orderBy: { sortOrder: "asc" },
          include: {
            trip: {
              include: {
                routeStops: {
                  orderBy: { stopOrder: "asc" },
                },
              },
            },
          },
        },
      },
    });

    if (!col || !col.isActive) return null;

    const publishedTrips: CollectionTripCardDTO[] = [];
    const draftTrips: CollectionTripCardDTO[] = [];
    const countrySet = new Set<string>();
    const regionSet = new Set<string>();

    for (const link of col.tripLinks) {
      const t = link.trip;
      const stopCountries = Array.from(
        new Set(t.routeStops.map((s) => s.country).filter((x): x is string => Boolean(x))),
      );
      const stopRegions = Array.from(
        new Set(
          t.routeStops.map((s) => s.adminRegion).filter((x): x is string => Boolean(x)),
        ),
      );
      stopCountries.forEach((c) => countrySet.add(c));
      stopRegions.forEach((r) => regionSet.add(r));

      const primaryStop =
        t.routeStops.find((s) => s.destinationRole === "PRIMARY") ??
        t.routeStops.find((s) => !s.isStart && !s.isEnd) ??
        t.routeStops[0] ??
        null;

      const card: CollectionTripCardDTO = {
        id: t.id,
        slug: t.slug,
        name: t.name,
        tagline: t.tagline.replace(/\*\*/g, "").trim(),
        area: t.area.replace(/\*\*/g, "").trim(),
        image: t.image || "/images/provinces/image-pending-verification.svg",
        imageVerified: t.imageVerified,
        days: t.days,
        durationNights: t.durationNights ?? (t.days > 1 ? t.days - 1 : 0),
        maxAltitude: t.maxAltitude,
        altitudeApplies: t.altitudeApplies,
        difficulty: t.difficulty,
        price: t.price,
        priceUsd: t.priceUsd,
        priceConfirmed: t.priceConfirmed,
        startPoint: t.startPoint,
        endPoint: t.endPoint,
        routeSummary: t.routeSummary,
        variantDifference: t.variantDifference,
        packageType: inferPackageType(t),
        isPublished: t.isPublished,
        sourceStatus: t.sourceStatus,
        workflowStage: t.workflowStage,
        countries: stopCountries,
        adminRegions: stopRegions,
        primaryDestination: primaryStop
          ? {
              name: primaryStop.name,
              country: primaryStop.country,
              adminRegion: primaryStop.adminRegion,
              prefectureDistrict: primaryStop.prefectureDistrict ?? primaryStop.district,
              locality: primaryStop.locality,
              accessHub: primaryStop.accessHub,
            }
          : null,
      };

      if (t.isPublished) {
        publishedTrips.push(card);
      } else {
        draftTrips.push(card);
      }
    }

    return {
      id: col.id,
      slug: col.slug,
      title: col.title,
      shortLabel: col.shortLabel,
      description: col.description,
      heroHeading: col.heroHeading,
      heroIntro: col.heroIntro,
      heroImage: col.heroImage,
      navImage: col.navImage,
      imageRelevanceVerified: col.imageRelevanceVerified,
      imageSourceVerified: col.imageSourceVerified,
      imageLicenseVerified: col.imageLicenseVerified,
      imageAttribution: col.imageAttribution,
      metaTitle: col.metaTitle,
      metaDescription: col.metaDescription,
      travelRequirementsNote: col.travelRequirementsNote,
      highlights: col.highlights,
      faqs: parseFaqs(col.faqs),
      sortOrder: col.sortOrder,
      publishedTrips,
      draftTrips,
      countries: Array.from(countrySet),
      adminRegions: Array.from(regionSet),
    };
  } catch (err) {
    console.warn(`[collections] Unable to load collection "${slug}":`, err);
    return null;
  }
}
