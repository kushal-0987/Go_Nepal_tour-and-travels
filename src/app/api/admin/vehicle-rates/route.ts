import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import {
  cleanRateDisplayName,
  DAY_RETURN_REGIONS,
  RATE_CATEGORIES,
  RATE_VEHICLE_TYPES,
  type RateVehicleCode,
} from "@/backend/lib/vehicle-rates/constants";

const faresSchema = z.object({
  CAR: z.number().int("CAR fare must be a whole number.").min(0),
  VAN: z.number().int("VAN fare must be a whole number.").min(0),
  HIACE: z.number().int("HIACE fare must be a whole number.").min(0),
  COASTER: z.number().int("COASTER fare must be a whole number.").min(0),
  BUS: z.number().int("BUS fare must be a whole number.").min(0),
});

const createRateServiceSchema = z.object({
  categorySlug: z.enum([
    "airport-other-charges",
    "kathmandu-half-day",
    "kathmandu-full-day",
    "pokhara-local",
    "multi-day-tours",
    "day-return-trips",
  ]),
  region: z.string().trim().max(120).nullable().optional(),
  sourceName: z.string().trim().min(2, "Route / service name is required.").max(240),
  displayName: z.string().trim().max(240).optional(),
  distanceKm: z.number().int().min(1).max(20000).nullable().optional(),
  sourcePage: z.number().int().min(0).max(999).default(0),
  hasAsterisk: z.boolean().default(false),
  isActive: z.boolean().default(true),
  fares: faresSchema,
});

const updateSettingsSchema = z.object({
  pricesVisible: z.boolean(),
  currencyLabel: z.string().trim().max(24),
  lastVerifiedDate: z.string().trim().max(40).nullable().optional(),
});

export async function serializeAdminRatePayload() {
  const [settingRow, vehicleTypes, categories, services] = await Promise.all([
    prisma.rateSetting.findUnique({ where: { id: "default" } }),
    prisma.rateVehicleType.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.rateCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.rateService.findMany({
      orderBy: [{ sortOrder: "asc" }, { displayName: "asc" }],
      include: {
        category: true,
        fares: { include: { vehicleType: true } },
      },
    }),
  ]);

  return {
    settings: {
      pricesVisible: settingRow?.pricesVisible ?? false,
      currencyLabel: settingRow?.currencyLabel ?? "",
      lastVerifiedDate: settingRow?.lastVerifiedDate ?? null,
      updatedAt: settingRow?.updatedAt?.toISOString() ?? null,
    },
    vehicleTypes: vehicleTypes.map((vt) => ({
      id: vt.id,
      code: vt.code as RateVehicleCode,
      label: vt.label,
      sortOrder: vt.sortOrder,
      isActive: vt.isActive,
    })),
    categories: categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      sortOrder: c.sortOrder,
    })),
    regions: [...DAY_RETURN_REGIONS],
    services: services.map((s) => {
      const fareMap: Record<RateVehicleCode, number> = {
        CAR: 0,
        VAN: 0,
        HIACE: 0,
        COASTER: 0,
        BUS: 0,
      };
      for (const f of s.fares) {
        const code = f.vehicleType.code as RateVehicleCode;
        if (code in fareMap) {
          fareMap[code] = f.amount;
        }
      }
      return {
        id: s.id,
        categoryId: s.categoryId,
        categorySlug: s.category.slug,
        categoryName: s.category.name,
        region: s.region,
        sourceRef: s.sourceRef,
        sourceName: s.sourceName,
        displayName: s.displayName,
        distanceKm: s.distanceKm,
        sourcePage: s.sourcePage,
        hasAsterisk: s.hasAsterisk,
        sortOrder: s.sortOrder,
        isActive: s.isActive,
        updatedAt: s.updatedAt.toISOString(),
        fares: fareMap,
      };
    }),
  };
}

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  try {
    const payload = await serializeAdminRatePayload();
    return NextResponse.json({ ok: true, ...payload });
  } catch (err) {
    console.error("GET /api/admin/vehicle-rates failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not load vehicle rates." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createRateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid vehicle rate payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const displayName =
      (d.displayName ?? "").trim() || cleanRateDisplayName(d.sourceName);
    const region =
      d.categorySlug === "day-return-trips" ? (d.region ?? "").trim() || null : null;

    const createdId = await prisma.$transaction(async (tx) => {
      // Ensure vehicle types & category exist
      const vtMap = new Map<RateVehicleCode, string>();
      for (const vt of RATE_VEHICLE_TYPES) {
        const rec = await tx.rateVehicleType.upsert({
          where: { code: vt.code },
          update: {},
          create: {
            code: vt.code,
            label: vt.label,
            sortOrder: vt.sortOrder,
            isActive: true,
          },
        });
        vtMap.set(vt.code, rec.id);
      }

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

      const maxSort = await tx.rateService.aggregate({
        _max: { sortOrder: true },
      });
      const nextSort = (maxSort._max.sortOrder ?? 0) + 1;

      const sourceRef = `Manual::${d.categorySlug}::${Date.now()}-${crypto
        .randomBytes(2)
        .toString("hex")}`;

      const svc = await tx.rateService.create({
        data: {
          categoryId: catRec.id,
          region,
          sourceRef,
          sourceName: d.sourceName,
          displayName,
          distanceKm: d.distanceKm ?? null,
          sourcePage: d.sourcePage,
          hasAsterisk: d.hasAsterisk || d.sourceName.includes("*"),
          sortOrder: nextSort,
          isActive: d.isActive,
        },
      });

      for (const vt of RATE_VEHICLE_TYPES) {
        await tx.rateFare.create({
          data: {
            serviceId: svc.id,
            vehicleTypeId: vtMap.get(vt.code)!,
            amount: d.fares[vt.code],
          },
        });
      }

      return svc.id;
    });

    const payload = await serializeAdminRatePayload();
    const service = payload.services.find((s) => s.id === createdId) ?? null;

    return NextResponse.json({ ok: true, service, ...payload }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/vehicle-rates failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not create vehicle rate service." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid rate settings payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.rateSetting.upsert({
      where: { id: "default" },
      update: {
        pricesVisible: d.pricesVisible,
        currencyLabel: d.currencyLabel,
        lastVerifiedDate: (d.lastVerifiedDate ?? "").trim() || null,
      },
      create: {
        id: "default",
        pricesVisible: d.pricesVisible,
        currencyLabel: d.currencyLabel,
        lastVerifiedDate: (d.lastVerifiedDate ?? "").trim() || null,
      },
    });

    return NextResponse.json({
      ok: true,
      settings: {
        pricesVisible: updated.pricesVisible,
        currencyLabel: updated.currencyLabel,
        lastVerifiedDate: updated.lastVerifiedDate,
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/vehicle-rates failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not update vehicle rate settings." },
      { status: 500 }
    );
  }
}
