import prisma from "@/backend/lib/prisma";
import {
  DAY_RETURN_REGIONS,
  requiresMountainSuitabilityNote,
  type RateCategorySlug,
  type RateVehicleCode,
} from "./constants";

export interface PublicRateVehicleTypeDTO {
  code: RateVehicleCode;
  label: string;
  sortOrder: number;
}

export interface PublicRateCategoryDTO {
  slug: RateCategorySlug;
  name: string;
  sortOrder: number;
  count: number;
}

export interface PublicRateServiceDTO {
  id: string;
  categorySlug: RateCategorySlug;
  categoryName: string;
  region: string | null;
  sourceName: string;
  displayName: string;
  distanceKm: number | null;
  hasAsterisk: boolean;
  requiresSuitabilityNote: boolean;
  /** Null whenever prices_visible is false so unpublished amounts are never sent to the browser */
  fares: Partial<Record<RateVehicleCode, number>> | null;
}

export interface PublicVehicleRatesPayload {
  settings: {
    pricesVisible: boolean;
    currencyLabel: string;
    lastVerifiedDate: string | null;
  };
  vehicleTypes: PublicRateVehicleTypeDTO[];
  categories: PublicRateCategoryDTO[];
  dayReturnRegions: { name: string; count: number }[];
  services: PublicRateServiceDTO[];
}

export async function getPublicVehicleRatesPayload(): Promise<PublicVehicleRatesPayload> {
  const [settingRow, vehicleTypeRows, categoryRows, serviceRows] =
    await Promise.all([
      prisma.rateSetting.findUnique({ where: { id: "default" } }),
      prisma.rateVehicleType.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.rateCategory.findMany({
        orderBy: { sortOrder: "asc" },
      }),
      prisma.rateService.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { displayName: "asc" }],
        include: {
          category: true,
          fares: {
            include: { vehicleType: true },
          },
        },
      }),
    ]);

  const pricesVisible = settingRow?.pricesVisible ?? false;
  const currencyLabel = (settingRow?.currencyLabel ?? "").trim();
  const lastVerifiedDate = settingRow?.lastVerifiedDate ?? null;

  const activeCodes = new Set(
    vehicleTypeRows.map((vt) => vt.code as RateVehicleCode)
  );

  const countByCategory = new Map<string, number>();
  const countByRegion = new Map<string, number>();

  const services: PublicRateServiceDTO[] = serviceRows.map((svc) => {
    const catSlug = svc.category.slug as RateCategorySlug;
    countByCategory.set(catSlug, (countByCategory.get(catSlug) ?? 0) + 1);
    if (catSlug === "day-return-trips" && svc.region) {
      countByRegion.set(svc.region, (countByRegion.get(svc.region) ?? 0) + 1);
    }

    let fares: Partial<Record<RateVehicleCode, number>> | null = null;
    if (pricesVisible) {
      fares = {};
      for (const f of svc.fares) {
        const code = f.vehicleType.code as RateVehicleCode;
        if (activeCodes.has(code)) {
          fares[code] = f.amount;
        }
      }
    }

    return {
      id: svc.id,
      categorySlug: catSlug,
      categoryName: svc.category.name,
      region: svc.region,
      sourceName: svc.sourceName,
      displayName: svc.displayName,
      distanceKm: svc.distanceKm,
      hasAsterisk: svc.hasAsterisk,
      requiresSuitabilityNote: requiresMountainSuitabilityNote(
        svc.displayName,
        svc.sourceName
      ),
      fares,
    };
  });

  const categories: PublicRateCategoryDTO[] = categoryRows.map((c) => ({
    slug: c.slug as RateCategorySlug,
    name: c.name,
    sortOrder: c.sortOrder,
    count: countByCategory.get(c.slug) ?? 0,
  }));

  const dayReturnRegions = DAY_RETURN_REGIONS.map((name) => ({
    name,
    count: countByRegion.get(name) ?? 0,
  })).filter((r) => r.count > 0);

  const vehicleTypes: PublicRateVehicleTypeDTO[] = vehicleTypeRows.map((vt) => ({
    code: vt.code as RateVehicleCode,
    label: vt.label,
    sortOrder: vt.sortOrder,
  }));

  return {
    settings: {
      pricesVisible,
      currencyLabel,
      lastVerifiedDate,
    },
    vehicleTypes,
    categories,
    dayReturnRegions,
    services,
  };
}
