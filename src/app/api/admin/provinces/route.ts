import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import { revalidatePublicCatalog } from "@/backend/lib/admin-cache";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  const [provinces, destinations, sources] = await Promise.all([
    prisma.province.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        featuredTrip: {
          select: { id: true, slug: true, name: true, isPublished: true },
        },
        _count: {
          select: { tripLinks: true, destinations: true },
        },
      },
    }),
    prisma.provinceDestination.findMany({
      orderBy: [{ isResearchLead: "asc" }, { name: "asc" }],
      include: {
        province: { select: { slug: true, shortLabel: true, officialName: true } },
      },
    }),
    prisma.sourceEvidence.findMany({
      orderBy: { code: "asc" },
      select: {
        id: true,
        code: true,
        title: true,
        url: true,
        publisher: true,
        sourceType: true,
        notes: true,
      },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    provinces,
    destinations,
    sources,
  });
}

const patchProvinceSchema = z.object({
  provinceSlug: z.string().trim().min(1),
  featuredTripId: z.string().trim().nullable().optional(),
  shortDescription: z.string().trim().min(5).optional(),
  thumbnailImage: z.string().trim().min(1).optional(),
  cardTagline: z.string().trim().nullable().optional(),
  toursCoverImage: z.string().trim().nullable().optional(),
  treksCoverImage: z.string().trim().nullable().optional(),
});

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = patchProvinceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 },
      );
    }

    const {
      provinceSlug,
      featuredTripId,
      shortDescription,
      thumbnailImage,
      cardTagline,
      toursCoverImage,
      treksCoverImage,
    } = parsed.data;
    const province = await prisma.province.findUnique({
      where: { slug: provinceSlug },
    });
    if (!province) {
      return NextResponse.json(
        { ok: false, error: `Unknown province "${provinceSlug}"` },
        { status: 404 },
      );
    }

    if (featuredTripId) {
      const ft = await prisma.trip.findUnique({
        where: { id: featuredTripId },
        select: { id: true, isPublished: true },
      });
      if (!ft || !ft.isPublished) {
        return NextResponse.json(
          {
            ok: false,
            error: "Featured province route must be an existing published package.",
          },
          { status: 400 },
        );
      }
    }

    const updated = await prisma.province.update({
      where: { id: province.id },
      data: {
        ...(featuredTripId !== undefined ? { featuredTripId } : {}),
        ...(shortDescription !== undefined ? { shortDescription } : {}),
        ...(thumbnailImage !== undefined ? { thumbnailImage } : {}),
        ...(cardTagline !== undefined ? { cardTagline } : {}),
        ...(toursCoverImage !== undefined ? { toursCoverImage } : {}),
        ...(treksCoverImage !== undefined ? { treksCoverImage } : {}),
      },
    });

    revalidatePublicCatalog(["/", "/provinces", "/popular", `/provinces/${province.slug}`]);
    return NextResponse.json({ ok: true, province: updated });
  } catch (err) {
    console.error("PATCH /api/admin/provinces error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update province settings" },
      { status: 500 },
    );
  }
}
