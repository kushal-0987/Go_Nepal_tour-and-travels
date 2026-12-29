import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import { revalidatePublicCatalog } from "@/backend/lib/admin-cache";
import { getAdminHotelDashboardData } from "@/backend/lib/hotels/queries";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  const data = await getAdminHotelDashboardData();
  return NextResponse.json({ ok: true, ...data });
}

const patchHotelSchema = z.union([
  z.object({
    action: z.enum(["APPROVE_ALL_PENDING_PHOTOS", "APPROVE_ALL_PENDING_PROPERTIES"]),
  }),
  z.object({
    mediaId: z.string().trim().min(1),
    verificationStatus: z.enum(["VERIFIED", "PENDING", "REJECTED"]),
  }),
  z.object({
    id: z.string().trim().min(1),
    publicationStatus: z
      .enum(["DRAFT", "PENDING_REVIEW", "APPROVED", "PUBLISHED", "ARCHIVED"])
      .optional(),
    verificationStatus: z
      .enum(["VERIFIED", "SOURCE_SUPPORTED", "PENDING_VERIFICATION", "CONFLICT", "INACTIVE"])
      .optional(),
    isFeatured: z.boolean().optional(),
    officialStarRating: z.number().int().min(1).max(5).nullable().optional(),
    internalCategory: z.string().trim().min(1).max(80).optional(),
  }),
]);

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = patchHotelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 },
      );
    }

    if ("action" in parsed.data) {
      if (parsed.data.action === "APPROVE_ALL_PENDING_PHOTOS") {
        const result = await prisma.hotelMediaAsset.updateMany({
          where: { verificationStatus: "PENDING" },
          data: { verificationStatus: "VERIFIED" },
        });
        revalidatePublicCatalog(["/", "/hotels"]);
        return NextResponse.json({ ok: true, count: result.count });
      }
      if (parsed.data.action === "APPROVE_ALL_PENDING_PROPERTIES") {
        const result = await prisma.hotelProperty.updateMany({
          where: {
            OR: [
              { verificationStatus: "PENDING_VERIFICATION" },
              { publicationStatus: "PENDING_REVIEW" },
            ],
          },
          data: {
            verificationStatus: "VERIFIED",
            publicationStatus: "APPROVED",
            lastVerifiedAt: new Date(),
            verifiedBy: auth.admin.email,
          },
        });
        revalidatePublicCatalog(["/", "/hotels"]);
        return NextResponse.json({ ok: true, count: result.count });
      }
      return NextResponse.json({ ok: false, error: "Unsupported bulk action." }, { status: 400 });
    }

    if ("mediaId" in parsed.data) {
      const { mediaId, verificationStatus } = parsed.data;
      const media = await prisma.hotelMediaAsset.findUnique({
        where: { id: mediaId },
        include: { hotel: { include: { location: true } } },
      });
      if (!media) {
        return NextResponse.json(
          { ok: false, error: "Photo asset not found." },
          { status: 404 },
        );
      }

      const updatedMedia = await prisma.hotelMediaAsset.update({
        where: { id: mediaId },
        data: { verificationStatus },
      });

      revalidatePublicCatalog(["/", "/hotels"]);
      if (media.hotel.location) {
        revalidatePublicCatalog([
          `/hotels/${media.hotel.location.countrySlug}`,
          `/hotels/${media.hotel.location.countrySlug}/${media.hotel.location.localitySlug}`,
          `/hotels/${media.hotel.location.countrySlug}/${media.hotel.location.localitySlug}/${media.hotel.slug}`,
        ]);
      }

      return NextResponse.json({ ok: true, media: updatedMedia });
    }

    const { id, ...updates } = parsed.data;
    const existing = await prisma.hotelProperty.findUnique({
      where: { id },
      include: { location: true },
    });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Hotel property not found." },
        { status: 404 },
      );
    }

    const updated = await prisma.hotelProperty.update({
      where: { id },
      data: {
        ...updates,
        ...(updates.verificationStatus === "VERIFIED"
          ? { lastVerifiedAt: new Date(), verifiedBy: auth.admin.email }
          : {}),
      },
    });

    revalidatePublicCatalog(["/", "/hotels"]);
    if (existing.location) {
      revalidatePublicCatalog([
        `/hotels/${existing.location.countrySlug}`,
        `/hotels/${existing.location.countrySlug}/${existing.location.localitySlug}`,
        `/hotels/${existing.location.countrySlug}/${existing.location.localitySlug}/${existing.slug}`,
      ]);
    }

    return NextResponse.json({ ok: true, hotel: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/hotels]", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update hotel property." },
      { status: 500 },
    );
  }
}
