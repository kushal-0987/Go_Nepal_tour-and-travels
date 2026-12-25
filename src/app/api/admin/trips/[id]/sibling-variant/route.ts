import { NextResponse } from "next/server";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import { revalidatePublicCatalog, slugify } from "@/backend/lib/admin-cache";

async function findAvailableVariantSlug(baseSlug: string): Promise<string> {
  const firstCandidate = `${baseSlug}-variant`.slice(0, 96);
  const existingFirst = await prisma.trip.findUnique({
    where: { slug: firstCandidate },
    select: { id: true },
  });
  if (!existingFirst) return firstCandidate;

  for (let i = 2; i <= 50; i += 1) {
    const suffix = `-variant-${i}`;
    const candidate = `${baseSlug.slice(0, 96 - suffix.length)}${suffix}`;
    const clash = await prisma.trip.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!clash) return candidate;
  }

  return `${baseSlug.slice(0, 80)}-${Date.now().toString(36)}`;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.trip.findUnique({
      where: { id },
      include: {
        provinces: { orderBy: { sortOrder: "asc" } },
        routeStops: { orderBy: { stopOrder: "asc" } },
        evidenceLinks: true,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Trip not found" },
        { status: 404 },
      );
    }

    const familySlug =
      existing.packageFamilySlug || `${slugify(existing.slug)}-family`;

    // Ensure the parent trip is also linked to the shared packageFamilySlug
    if (!existing.packageFamilySlug) {
      await prisma.trip.update({
        where: { id: existing.id },
        data: { packageFamilySlug: familySlug },
      });
    }

    const nextSlug = await findAvailableVariantSlug(existing.slug);
    const nextName = `${existing.name} (Route Variant)`;

    // Copy ONLY safe shared metadata — never copy unconfirmed prices or auto-publish
    const created = await prisma.trip.create({
      data: {
        slug: nextSlug,
        name: nextName,
        country: existing.country,
        categories: existing.categories,
        region: existing.region,
        area: existing.area,
        packageType: existing.packageType,
        primaryProvinceId: existing.primaryProvinceId,
        packageFamilySlug: familySlug,
        variantDifference:
          "Describe how this sibling variant differs in route stops, transport mode, or duration.",
        workflowStage: "DRAFT",
        sourceStatus: "PROPOSED",
        isPublished: false,
        isFeatured: false,
        isTopTrek: false,
        featuredOrder: 0,
        price: 0,
        priceUsd: 0,
        priceConfirmed: false,
        days: existing.days,
        durationNights: existing.durationNights,
        maxAltitude: existing.maxAltitude,
        altitudeApplies: existing.altitudeApplies,
        difficulty: existing.difficulty,
        difficultyApproved: false,
        groupMax: existing.groupMax,
        seasonMonths: existing.seasonMonths,
        startPoint: existing.startPoint,
        endPoint: existing.endPoint,
        tagline: existing.tagline,
        overview: existing.overview,
        image: existing.imageVerified
          ? existing.image
          : "/images/provinces/image-pending-verification.svg",
        gallery: existing.imageVerified ? [existing.image] : [],
        imageVerified: existing.imageVerified,
        imageSourceUrl: existing.imageSourceUrl,
        imageProvider: existing.imageProvider,
        imageLicense: existing.imageLicense,
        imageCheckedAt: existing.imageCheckedAt,
        provinces:
          existing.provinces.length > 0
            ? {
                create: existing.provinces.map((tp) => ({
                  provinceId: tp.provinceId,
                  relationType: tp.relationType,
                  sortOrder: tp.sortOrder,
                })),
              }
            : undefined,
        routeStops:
          existing.routeStops.length > 0
            ? {
                create: existing.routeStops.map((st) => ({
                  stopOrder: st.stopOrder,
                  name: st.name,
                  district: st.district,
                  provinceSlug: st.provinceSlug,
                  destinationId: st.destinationId,
                  latitude: st.latitude,
                  longitude: st.longitude,
                  elevationM: st.elevationM,
                  segmentMode: st.segmentMode,
                  isStart: st.isStart,
                  isEnd: st.isEnd,
                  isOvernight: st.isOvernight,
                  stayNote: st.stayNote,
                })),
              }
            : undefined,
        evidenceLinks:
          existing.evidenceLinks.length > 0
            ? {
                create: existing.evidenceLinks.map((el) => ({
                  evidenceId: el.evidenceId,
                })),
              }
            : undefined,
        auditLogs: {
          create: {
            adminUserId: auth.admin.id,
            adminEmail: auth.admin.email,
            action: "CREATE_SIBLING_VARIANT",
            changedFields: ["slug", "packageFamilySlug", "workflowStage"],
            nextSnapshot: {
              parentTripId: existing.id,
              parentSlug: existing.slug,
              slug: nextSlug,
              packageFamilySlug: familySlug,
            },
          },
        },
      },
      select: { id: true, slug: true, name: true },
    });

    revalidatePublicCatalog();
    return NextResponse.json({ ok: true, trip: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/trips/[id]/sibling-variant error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create sibling variant right now" },
      { status: 500 },
    );
  }
}
