import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import {
  RATE_CATEGORIES,
  RATE_VEHICLE_TYPES,
  type RateVehicleCode,
} from "@/backend/lib/vehicle-rates/constants";
import { serializeAdminRatePayload } from "../route";

const patchRateServiceSchema = z.object({
  categorySlug: z
    .enum([
      "airport-other-charges",
      "kathmandu-half-day",
      "kathmandu-full-day",
      "pokhara-local",
      "multi-day-tours",
      "day-return-trips",
    ])
    .optional(),
  region: z.string().trim().max(120).nullable().optional(),
  sourceName: z.string().trim().min(2).max(240).optional(),
  displayName: z.string().trim().min(2).max(240).optional(),
  distanceKm: z.number().int().min(1).max(20000).nullable().optional(),
  sourcePage: z.number().int().min(0).max(999).optional(),
  hasAsterisk: z.boolean().optional(),
  isActive: z.boolean().optional(),
  fares: z
    .object({
      CAR: z.number().int().min(0),
      VAN: z.number().int().min(0),
      HIACE: z.number().int().min(0),
      COASTER: z.number().int().min(0),
      BUS: z.number().int().min(0),
    })
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.rateService.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Vehicle rate service not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = patchRateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid update payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const targetCatSlug = d.categorySlug ?? existing.category.slug;

    await prisma.$transaction(async (tx) => {
      let categoryId = existing.categoryId;
      if (d.categorySlug && d.categorySlug !== existing.category.slug) {
        const catMeta = RATE_CATEGORIES.find((c) => c.slug === d.categorySlug)!;
        const catRec = await tx.rateCategory.upsert({
          where: { slug: catMeta.slug },
          update: {},
          create: {
            slug: catMeta.slug,
            name: catMeta.name,
            sortOrder: catMeta.sortOrder,
          },
        });
        categoryId = catRec.id;
      }

      const nextRegion =
        targetCatSlug !== "day-return-trips"
          ? null
          : d.region !== undefined
          ? (d.region ?? "").trim() || null
          : existing.region;

      await tx.rateService.update({
        where: { id },
        data: {
          categoryId,
          region: nextRegion,
          ...(d.sourceName !== undefined ? { sourceName: d.sourceName } : {}),
          ...(d.displayName !== undefined ? { displayName: d.displayName } : {}),
          ...(d.distanceKm !== undefined ? { distanceKm: d.distanceKm } : {}),
          ...(d.sourcePage !== undefined ? { sourcePage: d.sourcePage } : {}),
          ...(d.hasAsterisk !== undefined ? { hasAsterisk: d.hasAsterisk } : {}),
          ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        },
      });

      if (d.fares) {
        const vtRows = await tx.rateVehicleType.findMany();
        const vtByCode = new Map<RateVehicleCode, string>(
          vtRows.map((v) => [v.code as RateVehicleCode, v.id])
        );

        for (const vt of RATE_VEHICLE_TYPES) {
          const vtId = vtByCode.get(vt.code);
          if (!vtId) continue;
          await tx.rateFare.upsert({
            where: {
              serviceId_vehicleTypeId: {
                serviceId: id,
                vehicleTypeId: vtId,
              },
            },
            update: { amount: d.fares[vt.code] },
            create: {
              serviceId: id,
              vehicleTypeId: vtId,
              amount: d.fares[vt.code],
            },
          });
        }
      }
    });

    const payload = await serializeAdminRatePayload();
    const service = payload.services.find((s) => s.id === id) ?? null;

    return NextResponse.json({ ok: true, service, ...payload });
  } catch (err) {
    console.error("PATCH /api/admin/vehicle-rates/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not update vehicle rate service." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.rateService.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Vehicle rate service not found." },
        { status: 404 }
      );
    }

    await prisma.rateService.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/vehicle-rates/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not deactivate vehicle rate service." },
      { status: 500 }
    );
  }
}
