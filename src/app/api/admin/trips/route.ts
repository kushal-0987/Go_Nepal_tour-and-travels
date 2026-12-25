import { NextResponse } from "next/server";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import { revalidatePublicCatalog, slugify } from "@/backend/lib/admin-cache";
import { tripCreateSchema, tripDraftSchema } from "@/backend/lib/admin-trip-schemas";
import { evaluatePublishGate } from "@/backend/lib/route-qa";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  const trips = await prisma.trip.findMany({
    orderBy: [{ isFeatured: "desc" }, { featuredOrder: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      country: true,
      categories: true,
      region: true,
      area: true,
      image: true,
      days: true,
      durationNights: true,
      maxAltitude: true,
      difficulty: true,
      price: true,
      priceConfirmed: true,
      groupMax: true,
      isPublished: true,
      isFeatured: true,
      isTopTrek: true,
      featuredOrder: true,
      isPopular: true,
      popularGroup: true,
      popularTier: true,
      popularOrder: true,
      isPriorityTour: true,
      workflowStage: true,
      sourceStatus: true,
      catalogueCode: true,
      packageType: true,
      packageFamilySlug: true,
      imageVerified: true,
      primaryProvince: {
        select: { slug: true, shortLabel: true, officialName: true },
      },
      provinces: {
        orderBy: { sortOrder: "asc" },
        select: {
          relationType: true,
          province: { select: { slug: true, shortLabel: true } },
        },
      },
      updatedAt: true,
      _count: {
        select: {
          itinerary: true,
          departures: true,
          bookings: true,
          faqs: true,
          reviews: true,
          routeStops: true,
        },
      },
    },
  });

  return NextResponse.json({ ok: true, trips });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const wantsPublish = (body as { isPublished?: unknown })?.isPublished === true;
    const parsed = (wantsPublish ? tripCreateSchema : tripDraftSchema).safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const fieldPrefix =
        issue?.path && issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
      return NextResponse.json(
        {
          ok: false,
          error: `${fieldPrefix}${issue?.message || "Invalid trip payload"}`,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const gate = evaluatePublishGate({
      wantsPublished: Boolean(d.isPublished),
      workflowStage: d.workflowStage,
      sourceStatus: d.sourceStatus ?? null,
      imageVerified: d.imageVerified,
      itineraryDayCount: d.itinerary.length,
    });
    if (!gate.allowed) {
      return NextResponse.json(
        { ok: false, error: gate.blockingErrors.join(" ") },
        { status: 400 }
      );
    }

    const normalizedSlug = slugify(d.slug || d.name);
    if (!normalizedSlug) {
      return NextResponse.json(
        { ok: false, error: "Could not derive a valid trip slug." },
        { status: 400 }
      );
    }

    const countryRow = await prisma.destinationCountry.findUnique({
      where: { slug: d.country },
      select: { slug: true },
    });
    if (!countryRow) {
      return NextResponse.json(
        { ok: false, error: `Unknown country "${d.country}". Add it in Taxonomy first.` },
        { status: 400 }
      );
    }

    const cleanRegion = d.region?.trim() || null;
    if (cleanRegion) {
      const regionRow = await prisma.destinationRegion.findUnique({
        where: { slug: cleanRegion },
        select: { slug: true, countrySlug: true },
      });
      if (!regionRow) {
        return NextResponse.json(
          { ok: false, error: `Unknown region "${cleanRegion}". Add it in Taxonomy first.` },
          { status: 400 }
        );
      }
      if (regionRow.countrySlug !== countryRow.slug) {
        return NextResponse.json(
          {
            ok: false,
            error: `Region "${cleanRegion}" belongs to country "${regionRow.countrySlug}", not "${countryRow.slug}".`,
          },
          { status: 400 }
        );
      }
    }

    const existingSlug = await prisma.trip.findUnique({
      where: { slug: normalizedSlug },
      select: { id: true },
    });
    if (existingSlug) {
      return NextResponse.json(
        { ok: false, error: `A trip with slug "${normalizedSlug}" already exists.` },
        { status: 409 }
      );
    }

    const gallery =
      d.gallery.length > 0
        ? Array.from(new Set([d.image, ...d.gallery]))
        : [d.image];
    const seasonMonths =
      d.seasonMonths.length > 0 ? d.seasonMonths : [3, 4, 5, 10, 11];

    const defaultMetaTitle = `${d.name} (${d.days} ${d.days === 1 ? "Day" : "Days"}) | Go Nepal Expedition`;
    const defaultMetaDescription = `${d.tagline} Max altitude ${d.maxAltitude.toLocaleString("en-US")}m.`.slice(
      0,
      160
    );

    const allProvinces = await prisma.province.findMany({
      select: { id: true, slug: true },
    });
    const provMap = new Map(allProvinces.map((p) => [p.slug, p.id]));
    const primaryProvinceId = d.primaryProvinceSlug
      ? provMap.get(d.primaryProvinceSlug) ?? null
      : null;

    const provinceLinksToCreate: {
      provinceId: string;
      relationType: "PRIMARY" | "INCLUDES_STOP" | "CROSS_PROVINCE";
      sortOrder: number;
    }[] = [];
    if (primaryProvinceId) {
      provinceLinksToCreate.push({
        provinceId: primaryProvinceId,
        relationType: "PRIMARY",
        sortOrder: 0,
      });
    }
    for (const extra of d.additionalProvinces ?? []) {
      const pid = provMap.get(extra.provinceSlug);
      if (pid && !provinceLinksToCreate.some((x) => x.provinceId === pid)) {
        provinceLinksToCreate.push({
          provinceId: pid,
          relationType:
            extra.relationType === "PRIMARY" ? "INCLUDES_STOP" : extra.relationType,
          sortOrder: provinceLinksToCreate.length,
        });
      }
    }

    const sourceRows =
      d.sourceCodes && d.sourceCodes.length > 0
        ? await prisma.sourceEvidence.findMany({
            where: { code: { in: d.sourceCodes } },
            select: { id: true },
          })
        : [];

    const effectiveWorkflowStage = d.isPublished
      ? "PUBLISHED"
      : d.workflowStage || "DRAFT";

    const created = await prisma.trip.create({
      data: {
        slug: normalizedSlug,
        name: d.name,
        country: countryRow.slug,
        categories: Array.from(new Set(d.categories)),
        region: cleanRegion,
        area: d.area,
        image: d.image,
        gallery,
        mapImage: d.mapImage || null,
        videoUrl: d.videoUrl || null,
        days: d.days,
        maxAltitude: d.maxAltitude,
        difficulty: d.difficulty,
        price: d.price,
        priceUsd: d.priceUsd ?? null,
        groupMax: d.groupMax,
        seasonMonths,
        startPoint: d.startPoint,
        endPoint: d.endPoint,
        tagline: d.tagline,
        overview: d.overview,
        itineraryIntro: d.itineraryIntro || null,
        highlights: d.highlights,
        includes: d.includes,
        excludes: d.excludes,
        gearList: d.gearList,
        accommodationSummary: d.accommodationSummary || null,
        mealsSummary: d.mealsSummary || null,
        transportSummary: d.transportSummary || null,
        weatherLocation: d.weatherLocation || null,
        weatherLat: d.weatherLat ?? null,
        weatherLon: d.weatherLon ?? null,
        customSections: d.customSections,
        includeGroups: d.includeGroups,
        excludeGroups: d.excludeGroups,
        priceTiers: d.priceTiers,
        badge: d.badge || null,
        isPublished: d.isPublished,
        isFeatured: d.isFeatured,
        isTopTrek: d.isTopTrek,
        featuredOrder: d.featuredOrder,
        isPopular: d.isPopular,
        popularGroup: d.popularGroup ?? null,
        popularTier: d.popularTier ?? null,
        popularOrder: d.popularOrder,
        popularNote: d.popularNote ?? null,
        isPriorityTour: d.isPriorityTour,
        workflowStage: effectiveWorkflowStage,
        sourceStatus: d.sourceStatus ?? null,
        catalogueCode: d.catalogueCode || null,
        packageType: d.packageType || null,
        durationNights: d.durationNights ?? (d.days > 1 ? d.days - 1 : 0),
        clientDurationNote: d.clientDurationNote || null,
        validationNotes: d.validationNotes || null,
        routeSummary: d.routeSummary || null,
        primaryProvinceId,
        packageFamilySlug: d.packageFamilySlug || null,
        variantDifference: d.variantDifference || null,
        priceConfirmed: d.priceConfirmed ?? d.price > 0,
        altitudeApplies: d.altitudeApplies ?? true,
        difficultyApproved: d.difficultyApproved ?? false,
        imageVerified: d.imageVerified ?? false,
        imageSourceUrl: d.imageSourceUrl || null,
        imageProvider: d.imageProvider || null,
        imageLicense: d.imageLicense || null,
        imageCheckedAt: d.imageCheckedAt || null,
        metaTitle: d.metaTitle || defaultMetaTitle,
        metaDescription: d.metaDescription || defaultMetaDescription,
        ogImage: d.image,
        provinces:
          provinceLinksToCreate.length > 0
            ? { create: provinceLinksToCreate }
            : undefined,
        routeStops:
          d.routeStops && d.routeStops.length > 0
            ? {
                create: d.routeStops.map((st, idx) => ({
                  stopOrder: idx + 1,
                  name: st.name,
                  district: st.district || null,
                  provinceSlug: st.provinceSlug || null,
                  destinationId: st.destinationId || null,
                  latitude: st.latitude ?? null,
                  longitude: st.longitude ?? null,
                  elevationM: st.elevationM ?? null,
                  segmentMode: st.segmentMode || "ROAD",
                  isStart: Boolean(st.isStart),
                  isEnd: Boolean(st.isEnd),
                  isOvernight: Boolean(st.isOvernight),
                  stayNote: st.stayNote || null,
                })),
              }
            : undefined,
        evidenceLinks:
          sourceRows.length > 0
            ? {
                create: sourceRows.map((sr) => ({
                  evidenceId: sr.id,
                })),
              }
            : undefined,
        auditLogs: {
          create: {
            adminUserId: auth.admin.id,
            adminEmail: auth.admin.email,
            action: "CREATE",
            changedFields: ["slug", "name", "workflowStage", "isPublished"],
            nextSnapshot: {
              slug: normalizedSlug,
              name: d.name,
              isPublished: d.isPublished,
              workflowStage: effectiveWorkflowStage,
              sourceStatus: d.sourceStatus ?? null,
            },
          },
        },
        itinerary:
          d.itinerary.length > 0
            ? {
                create: d.itinerary.map((day, idx) => ({
                  dayOrder: idx + 1,
                  dayLabel: day.dayLabel,
                  title: day.title,
                  altitude: day.altitude,
                  note: day.note || null,
                  meals: day.meals || null,
                  accommodation: day.accommodation || null,
                  distanceKm: day.distanceKm ?? null,
                  durationHrs: day.durationHrs || null,
                  transport: day.transport || null,
                  image: day.image || null,
                  guideLabel: day.guideLabel || null,
                  guideUrl: day.guideUrl || null,
                  tips: day.tips ?? [],
                })),
              }
            : undefined,
        departures:
          d.departures.length > 0
            ? {
                create: d.departures.map((dep) => ({
                  startDate: new Date(dep.startDate),
                  endDate: dep.endDate ? new Date(dep.endDate) : null,
                  priceOverride: dep.priceOverride ?? null,
                  seatsTotal: dep.seatsTotal,
                  seatsBooked: dep.seatsBooked,
                  status: dep.status,
                  notes: dep.notes || null,
                })),
              }
            : undefined,
        faqs:
          d.faqs.length > 0
            ? {
                create: d.faqs.map((f, idx) => ({
                  question: f.question,
                  answer: f.answer,
                  sortOrder: idx + 1,
                  adminApproved: f.adminApproved ?? true,
                  evidenceCodes: f.evidenceCodes ?? [],
                })),
              }
            : undefined,
        reviews:
          d.reviews.length > 0
            ? {
                create: d.reviews.map((r) => ({
                  authorName: r.authorName,
                  authorCountry: r.authorCountry || null,
                  rating: r.rating,
                  title: r.title || null,
                  comment: r.comment,
                  tripDate: r.tripDate ? new Date(r.tripDate) : null,
                  verified: r.verified,
                  isPublished: r.isPublished,
                })),
              }
            : undefined,
      },
      include: {
        _count: {
          select: {
            itinerary: true,
            departures: true,
            bookings: true,
            faqs: true,
            reviews: true,
          },
        },
      },
    });

    revalidatePublicCatalog([`/destinations/${created.slug}`]);
    return NextResponse.json({ ok: true, trip: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/trips error:", err);
    const errMsg = err instanceof Error ? err.message : "";
    if (errMsg.includes("Unknown argument")) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Prisma schema updated — please restart your dev server (Ctrl+C then npm run dev) and save again.",
        },
        { status: 500 }
      );
    }
    const devDetail =
      process.env.NODE_ENV !== "production" && errMsg
        ? `: ${errMsg.split(/\r?\n/)[0]}`
        : "";
    return NextResponse.json(
      { ok: false, error: `Unable to create trip right now${devDetail}` },
      { status: 500 }
    );
  }
}
