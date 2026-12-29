import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import { revalidatePublicCatalog } from "@/backend/lib/admin-cache";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  const collections = await prisma.destinationCollection.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { tripLinks: true } },
    },
  });

  return NextResponse.json({ ok: true, collections });
}

const patchCollectionSchema = z.object({
  slug: z.string().trim().min(1),
  title: z.string().trim().min(2).optional(),
  description: z.string().trim().min(5).optional(),
  heroHeading: z.string().trim().min(2).optional(),
  heroIntro: z.string().trim().optional(),
  heroImage: z.string().trim().min(1).optional(),
  navImage: z.string().trim().min(1).optional(),
  travelRequirementsNote: z.string().trim().nullable().optional(),
  imageRelevanceVerified: z.boolean().optional(),
  imageSourceVerified: z.boolean().optional(),
  imageLicenseVerified: z.boolean().optional(),
  imageAttribution: z.string().trim().nullable().optional(),
  featuredInNav: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
});

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = patchCollectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 },
      );
    }

    const { slug, ...updates } = parsed.data;
    const existing = await prisma.destinationCollection.findUnique({
      where: { slug },
    });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: `Unknown collection "${slug}"` },
        { status: 404 },
      );
    }

    const updated = await prisma.destinationCollection.update({
      where: { id: existing.id },
      data: updates,
    });

    revalidatePublicCatalog(["/", "/destinations", `/tours/${slug}`]);
    return NextResponse.json({ ok: true, collection: updated });
  } catch (err) {
    console.error("PATCH /api/admin/collections error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update collection settings" },
      { status: 500 },
    );
  }
}
