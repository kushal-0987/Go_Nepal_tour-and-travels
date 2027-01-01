import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import prisma from "@/backend/lib/prisma";
import { absoluteUrl, getSiteUrl } from "@/backend/lib/seo";

async function getSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("trips", "treks", "journal", "taxonomy", "seo", "provinces", "collections", "hotels");

  const base = getSiteUrl();
  let countries: { slug: string; heroImage: string; updatedAt: Date }[] = [];
  let regions: { slug: string; heroImage: string; updatedAt: Date }[] = [];
  let categories: { slug: string; heroImage: string; updatedAt: Date }[] = [];
  let collections: { slug: string; heroImage: string; updatedAt: Date }[] = [];
  let provinces: { slug: string; thumbnailImage: string; updatedAt: Date }[] = [];
  let trips: {
    slug: string;
    image: string;
    gallery: string[];
    mapImage: string | null;
    updatedAt: Date;
  }[] = [];
  let hotels: {
    slug: string;
    updatedAt: Date;
    location: { countrySlug: string; localitySlug: string } | null;
    media: { imageUrl: string }[];
  }[] = [];
  let posts: { slug: string; image: string; updatedAt: Date }[] = [];
  let guides: { slug: string; heroImage: string; updatedAt: Date }[] = [];

  try {
    [
      countries,
      regions,
      categories,
      collections,
      provinces,
      trips,
      hotels,
      posts,
      guides,
    ] = await Promise.all([
      prisma.destinationCountry.findMany({
        where: { isActive: true },
        select: { slug: true, heroImage: true, updatedAt: true },
      }),
      prisma.destinationRegion.findMany({
        where: { isActive: true },
        select: { slug: true, heroImage: true, updatedAt: true },
      }),
      prisma.tripCategory.findMany({
        where: { isActive: true },
        select: { slug: true, heroImage: true, updatedAt: true },
      }),
      prisma.destinationCollection.findMany({
        where: { isActive: true },
        select: { slug: true, heroImage: true, updatedAt: true },
      }),
      prisma.province.findMany({
        where: { isActive: true },
        select: { slug: true, thumbnailImage: true, updatedAt: true },
      }),
      prisma.trip.findMany({
        where: { isPublished: true },
        select: {
          slug: true,
          image: true,
          gallery: true,
          mapImage: true,
          updatedAt: true,
        },
      }),
      prisma.hotelProperty.findMany({
        where: {
          publicationStatus: { in: ["PUBLISHED", "APPROVED", "DRAFT", "PENDING_REVIEW"] },
          location: { isNot: null },
        },
        select: {
          slug: true,
          updatedAt: true,
          location: { select: { countrySlug: true, localitySlug: true } },
          media: {
            where: { isPrimary: true },
            select: { imageUrl: true },
            take: 1,
          },
        },
      }),
      prisma.journalPost.findMany({
        where: { isPublished: true },
        select: { slug: true, image: true, updatedAt: true },
      }),
      prisma.travelGuide.findMany({
        where: { isPublished: true },
        select: { slug: true, heroImage: true, updatedAt: true },
      }),
    ]);
  } catch {
    // Graceful static sitemap fallback when DB is not yet reachable during build
  }

  // Verified live static routes only (zero 404s!)
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/destinations`, changeFrequency: "weekly", priority: 0.95 },
    { url: `${base}/popular`, changeFrequency: "weekly", priority: 0.95 },
    { url: `${base}/treks`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/provinces`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/hotels`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/vehicle-rental`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/compare`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/journal`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/guides`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/reviews`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/gallery`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/team`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/vision`, changeFrequency: "monthly", priority: 0.65 },
    { url: `${base}/legal-documents`, changeFrequency: "monthly", priority: 0.65 },
    { url: `${base}/why-go-nepal`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/responsible-travel`, changeFrequency: "monthly", priority: 0.65 },
    { url: `${base}/payment-details`, changeFrequency: "monthly", priority: 0.55 },
    { url: `${base}/terms`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/privacy`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const collectionRoutes: MetadataRoute.Sitemap = collections.map((col) => ({
    url: `${base}/tours/${col.slug}`,
    lastModified: col.updatedAt,
    changeFrequency: "weekly",
    priority: 0.92,
    images: col.heroImage ? [absoluteUrl(col.heroImage)] : undefined,
  }));

  const provinceRoutes: MetadataRoute.Sitemap = provinces.map((prov) => ({
    url: `${base}/provinces/${prov.slug}`,
    lastModified: prov.updatedAt,
    changeFrequency: "weekly",
    priority: 0.88,
    images: prov.thumbnailImage ? [absoluteUrl(prov.thumbnailImage)] : undefined,
  }));

  const countryRoutes: MetadataRoute.Sitemap = countries.map((c) => ({
    url: `${base}/destinations/country/${c.slug}`,
    lastModified: c.updatedAt,
    changeFrequency: "weekly",
    priority: 0.9,
    images: c.heroImage ? [absoluteUrl(c.heroImage)] : undefined,
  }));

  const regionRoutes: MetadataRoute.Sitemap = regions.map((r) => ({
    url: `${base}/destinations/region/${r.slug}`,
    lastModified: r.updatedAt,
    changeFrequency: "weekly",
    priority: 0.9,
    images: r.heroImage ? [absoluteUrl(r.heroImage)] : undefined,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${base}/destinations/category/${cat.slug}`,
    lastModified: cat.updatedAt,
    changeFrequency: "weekly",
    priority: 0.85,
    images: cat.heroImage ? [absoluteUrl(cat.heroImage)] : undefined,
  }));

  const tripRoutes: MetadataRoute.Sitemap = trips.map((trip) => {
    const imgs = Array.from(
      new Set(
        [
          trip.image,
          ...(trip.gallery ?? []),
          ...(trip.mapImage ? [trip.mapImage] : []),
        ].filter(Boolean)
      )
    ).map((img) => absoluteUrl(img));

    return {
      url: `${base}/destinations/${trip.slug}`,
      lastModified: trip.updatedAt,
      changeFrequency: "weekly",
      priority: 0.9,
      images: imgs.length > 0 ? imgs : undefined,
    };
  });

  // Deduplicated hotel country & locality landing pages + every hotel detail page
  const hotelCountrySet = new Set<string>();
  const hotelLocalitySet = new Set<string>();
  const hotelDetailRoutes: MetadataRoute.Sitemap = [];

  for (const h of hotels) {
    if (!h.location) continue;
    const { countrySlug, localitySlug } = h.location;
    hotelCountrySet.add(countrySlug);
    hotelLocalitySet.add(`${countrySlug}/${localitySlug}`);
    hotelDetailRoutes.push({
      url: `${base}/hotels/${countrySlug}/${localitySlug}/${h.slug}`,
      lastModified: h.updatedAt,
      changeFrequency: "weekly",
      priority: 0.78,
      images: h.media[0]?.imageUrl ? [absoluteUrl(h.media[0].imageUrl)] : undefined,
    });
  }

  const hotelCountryRoutes: MetadataRoute.Sitemap = Array.from(hotelCountrySet).map(
    (cs) => ({
      url: `${base}/hotels/${cs}`,
      changeFrequency: "weekly",
      priority: 0.85,
    })
  );

  const hotelLocalityRoutes: MetadataRoute.Sitemap = Array.from(hotelLocalitySet).map(
    (path) => ({
      url: `${base}/hotels/${path}`,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  const journalRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${base}/journal/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "monthly",
    priority: 0.8,
    images: post.image ? [absoluteUrl(post.image)] : undefined,
  }));

  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: `${base}/guides/${guide.slug}`,
    lastModified: guide.updatedAt,
    changeFrequency: "monthly",
    priority: 0.85,
    images: guide.heroImage ? [absoluteUrl(guide.heroImage)] : undefined,
  }));

  return [
    ...staticRoutes,
    ...collectionRoutes,
    ...provinceRoutes,
    ...countryRoutes,
    ...regionRoutes,
    ...categoryRoutes,
    ...tripRoutes,
    ...hotelCountryRoutes,
    ...hotelLocalityRoutes,
    ...hotelDetailRoutes,
    ...journalRoutes,
    ...guideRoutes,
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return getSitemapEntries();
}
