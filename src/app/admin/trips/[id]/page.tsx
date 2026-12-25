import { Suspense } from "react";
import { notFound } from "next/navigation";
import prisma from "@/backend/lib/prisma";
import {
  parseCustomSections,
  parsePriceTiers,
  parseServiceGroups,
} from "@/backend/lib/weather-locations";
import { hasAdminPermission, requireAdmin } from "@/backend/lib/auth/guards";
import AdminTripEditorClient, {
  type AdminTripEditorDTO,
} from "@/backend/admin/AdminTripEditorClient";

async function AdminEditTripGate({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWrite = hasAdminPermission(auth.admin.role, "trips:write");
  const [{ id }, resolvedSearch] = await Promise.all([params, searchParams]);
  const justCreated = resolvedSearch?.saved === "1";

  const [trip, countries, categories, regions] = await Promise.all([
    prisma.trip.findUnique({
      where: { id },
      include: {
        itinerary: { orderBy: { dayOrder: "asc" } },
        departures: {
          orderBy: { startDate: "asc" },
          include: {
            _count: { select: { bookings: true } },
          },
        },
        faqs: { orderBy: { sortOrder: "asc" } },
        reviews: { orderBy: { createdAt: "desc" } },
        primaryProvince: {
          select: { slug: true, shortLabel: true, officialName: true },
        },
        provinces: {
          orderBy: { sortOrder: "asc" },
          include: {
            province: { select: { slug: true, shortLabel: true, officialName: true } },
          },
        },
        routeStops: { orderBy: { stopOrder: "asc" } },
        evidenceLinks: {
          include: {
            evidence: { select: { code: true } },
          },
        },
      },
    }),
    prisma.destinationCountry.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, slug: true, name: true, isActive: true },
    }),
    prisma.tripCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        groupByRegion: true,
        isActive: true,
      },
    }),
    prisma.destinationRegion.findMany({
      orderBy: [{ countrySlug: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        countrySlug: true,
        isActive: true,
      },
    }),
  ]);

  if (!trip) {
    notFound();
  }

  const siblings = trip.packageFamilySlug
    ? await prisma.trip.findMany({
        where: {
          packageFamilySlug: trip.packageFamilySlug,
          id: { not: trip.id },
        },
        orderBy: [{ days: "asc" }, { name: "asc" }],
        select: {
          id: true,
          slug: true,
          name: true,
          days: true,
          durationNights: true,
          isPublished: true,
          workflowStage: true,
          sourceStatus: true,
          variantDifference: true,
        },
      })
    : [];

  const serializedTrip: AdminTripEditorDTO = {
    id: trip.id,
    updatedAt: trip.updatedAt.toISOString(),
    slug: trip.slug,
    name: trip.name,
    country: trip.country,
    categories: trip.categories,
    region: trip.region,
    area: trip.area,
    image: trip.image,
    gallery: trip.gallery,
    mapImage: trip.mapImage,
    videoUrl: trip.videoUrl,
    days: trip.days,
    maxAltitude: trip.maxAltitude,
    difficulty: trip.difficulty,
    price: trip.price,
    priceUsd: trip.priceUsd,
    groupMax: trip.groupMax,
    seasonMonths: trip.seasonMonths,
    startPoint: trip.startPoint,
    endPoint: trip.endPoint,
    tagline: trip.tagline,
    overview: trip.overview,
    itineraryIntro: trip.itineraryIntro,
    highlights: trip.highlights,
    includes: trip.includes,
    excludes: trip.excludes,
    gearList: trip.gearList,
    accommodationSummary: trip.accommodationSummary,
    mealsSummary: trip.mealsSummary,
    transportSummary: trip.transportSummary,
    weatherLocation: trip.weatherLocation,
    weatherLat: trip.weatherLat,
    weatherLon: trip.weatherLon,
    customSections: parseCustomSections(trip.customSections),
    includeGroups: parseServiceGroups(trip.includeGroups),
    excludeGroups: parseServiceGroups(trip.excludeGroups),
    priceTiers: parsePriceTiers(trip.priceTiers),
    badge: trip.badge,
    isPublished: trip.isPublished,
    isFeatured: trip.isFeatured,
    isTopTrek: Boolean(trip.isTopTrek),
    featuredOrder: trip.featuredOrder,
    workflowStage: trip.workflowStage,
    sourceStatus: trip.sourceStatus,
    catalogueCode: trip.catalogueCode,
    packageType: trip.packageType,
    durationNights: trip.durationNights,
    clientDurationNote: trip.clientDurationNote,
    validationNotes: trip.validationNotes,
    routeSummary: trip.routeSummary,
    primaryProvinceSlug: trip.primaryProvince?.slug ?? null,
    additionalProvinces: trip.provinces
      .filter((tp) => tp.relationType !== "PRIMARY")
      .map((tp) => ({
        provinceSlug: tp.province.slug,
        relationType:
          tp.relationType === "CROSS_PROVINCE" ? "CROSS_PROVINCE" : "INCLUDES_STOP",
      })),
    packageFamilySlug: trip.packageFamilySlug,
    variantDifference: trip.variantDifference,
    priceConfirmed: trip.priceConfirmed,
    altitudeApplies: trip.altitudeApplies,
    difficultyApproved: trip.difficultyApproved,
    imageVerified: trip.imageVerified,
    imageSourceUrl: trip.imageSourceUrl,
    imageProvider: trip.imageProvider,
    imageLicense: trip.imageLicense,
    imageCheckedAt: trip.imageCheckedAt,
    routeStops: trip.routeStops.map((st) => ({
      name: st.name,
      district: st.district ?? "",
      provinceSlug: st.provinceSlug ?? "",
      destinationId: st.destinationId ?? "",
      latitude: st.latitude !== null ? String(st.latitude) : "",
      longitude: st.longitude !== null ? String(st.longitude) : "",
      elevationM: st.elevationM !== null ? String(st.elevationM) : "",
      segmentMode: st.segmentMode,
      isStart: st.isStart,
      isEnd: st.isEnd,
      isOvernight: st.isOvernight,
      stayNote: st.stayNote ?? "",
    })),
    sourceCodes: trip.evidenceLinks.map((el) => el.evidence.code),
    metaTitle: trip.metaTitle,
    metaDescription: trip.metaDescription,
    itinerary: trip.itinerary.map((d) => ({
      id: d.id,
      dayLabel: d.dayLabel,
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
    departures: trip.departures.map((dep) => ({
      id: dep.id,
      startDate: dep.startDate.toISOString(),
      endDate: dep.endDate ? dep.endDate.toISOString() : null,
      priceOverride: dep.priceOverride,
      seatsTotal: dep.seatsTotal,
      seatsBooked: dep.seatsBooked,
      status: dep.status,
      notes: dep.notes,
      bookingCount: dep._count.bookings,
    })),
    faqs: trip.faqs.map((f) => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
    })),
    reviews: trip.reviews.map((r) => ({
      id: r.id,
      authorName: r.authorName,
      authorCountry: r.authorCountry,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      tripDate: r.tripDate ? r.tripDate.toISOString() : null,
      verified: r.verified,
      isPublished: r.isPublished,
    })),
  };

  return (
    <AdminTripEditorClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      canWrite={canWrite}
      mode="edit"
      justCreated={justCreated}
      initialTrip={serializedTrip}
      siblings={siblings}
      countries={countries}
      categories={categories}
      regions={regions}
    />
  );
}

export default function AdminEditTripPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#0f766e]">
          Loading expedition editor...
        </div>
      }
    >
      <AdminEditTripGate params={params} searchParams={searchParams} />
    </Suspense>
  );
}
