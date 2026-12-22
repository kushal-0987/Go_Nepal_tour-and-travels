import prisma from "@/backend/lib/prisma";
import {
  RATE_CATEGORIES,
  RATE_VEHICLE_TYPES,
  type RateCategorySlug,
  type RateVehicleCode,
} from "./constants";
import {
  parseVehicleRatesWorkbook,
  type ParsedRateRow,
} from "./xlsxParser";

export interface RateFieldChange {
  field: string;
  before: string | number | boolean | null;
  after: string | number | boolean | null;
}

export interface ChangedRateRowPreview {
  row: ParsedRateRow;
  existingId: string;
  changes: RateFieldChange[];
}

export interface VehicleRatesImportPreview {
  totalParsedServices: number;
  totalParsedFares: number;
  newRows: ParsedRateRow[];
  changedRows: ChangedRateRowPreview[];
  unchangedCount: number;
  categoryCounts: Record<string, number>;
  dayReturnRegionCounts: Record<string, number>;
}

export interface VehicleRatesImportResult {
  insertedServices: number;
  updatedServices: number;
  unchangedServices: number;
  insertedFares: number;
  updatedFares: number;
  totalServicesInDb: number;
  totalFaresInDb: number;
}

export async function previewVehicleRatesWorkbook(
  buffer: Buffer
): Promise<VehicleRatesImportPreview> {
  const parsed = parseVehicleRatesWorkbook(buffer);

  const categoryCounts: Record<string, number> = {};
  const dayReturnRegionCounts: Record<string, number> = {};
  for (const r of parsed) {
    const catMeta = RATE_CATEGORIES.find((c) => c.slug === r.categorySlug);
    const catLabel = catMeta ? catMeta.name : r.categorySlug;
    categoryCounts[catLabel] = (categoryCounts[catLabel] ?? 0) + 1;
    if (r.categorySlug === "day-return-trips" && r.region) {
      dayReturnRegionCounts[r.region] =
        (dayReturnRegionCounts[r.region] ?? 0) + 1;
    }
  }

  const existingServices = await prisma.rateService.findMany({
    include: {
      category: true,
      fares: {
        include: { vehicleType: true },
      },
    },
  });

  const existingByRef = new Map(
    existingServices.map((svc) => [svc.sourceRef, svc])
  );

  const newRows: ParsedRateRow[] = [];
  const changedRows: ChangedRateRowPreview[] = [];
  let unchangedCount = 0;

  for (const row of parsed) {
    const ex = existingByRef.get(row.sourceRef);
    if (!ex) {
      newRows.push(row);
      continue;
    }

    const changes: RateFieldChange[] = [];
    if (ex.sourceName !== row.sourceName) {
      changes.push({
        field: "sourceName",
        before: ex.sourceName,
        after: row.sourceName,
      });
    }
    if (ex.displayName !== row.displayName) {
      changes.push({
        field: "displayName",
        before: ex.displayName,
        after: row.displayName,
      });
    }
    if (ex.category.slug !== row.categorySlug) {
      changes.push({
        field: "category",
        before: ex.category.slug,
        after: row.categorySlug,
      });
    }
    if ((ex.region ?? null) !== (row.region ?? null)) {
      changes.push({
        field: "region",
        before: ex.region ?? null,
        after: row.region ?? null,
      });
    }
    if ((ex.distanceKm ?? null) !== (row.distanceKm ?? null)) {
      changes.push({
        field: "distanceKm",
        before: ex.distanceKm ?? null,
        after: row.distanceKm ?? null,
      });
    }
    if (ex.sourcePage !== row.sourcePage) {
      changes.push({
        field: "sourcePage",
        before: ex.sourcePage,
        after: row.sourcePage,
      });
    }
    if (ex.hasAsterisk !== row.hasAsterisk) {
      changes.push({
        field: "hasAsterisk",
        before: ex.hasAsterisk,
        after: row.hasAsterisk,
      });
    }

    const exFareMap = new Map<string, number>();
    for (const f of ex.fares) {
      exFareMap.set(f.vehicleType.code, f.amount);
    }

    for (const vt of RATE_VEHICLE_TYPES) {
      const prevAmt = exFareMap.get(vt.code) ?? null;
      const nextAmt = row.fares[vt.code];
      if (prevAmt !== nextAmt) {
        changes.push({
          field: `fare:${vt.code}`,
          before: prevAmt,
          after: nextAmt,
        });
      }
    }

    if (changes.length > 0) {
      changedRows.push({ row, existingId: ex.id, changes });
    } else {
      unchangedCount++;
    }
  }

  return {
    totalParsedServices: parsed.length,
    totalParsedFares: parsed.length * RATE_VEHICLE_TYPES.length,
    newRows,
    changedRows,
    unchangedCount,
    categoryCounts,
    dayReturnRegionCounts,
  };
}

export async function applyVehicleRatesWorkbook(
  buffer: Buffer,
  options?: {
    overwriteChanged?: boolean;
    allowedChangedRefs?: string[];
  }
): Promise<VehicleRatesImportResult> {
  const preview = await previewVehicleRatesWorkbook(buffer);
  const overwriteChanged = options?.overwriteChanged ?? true;
  const allowedSet = options?.allowedChangedRefs
    ? new Set(options.allowedChangedRefs)
    : null;

  let insertedServices = 0;
  let updatedServices = 0;
  let insertedFares = 0;
  let updatedFares = 0;

  await prisma.$transaction(
    async (tx) => {
      // 1. Ensure 5 rate vehicle types exist
      const vehicleIdByCode = new Map<RateVehicleCode, string>();
      for (const vt of RATE_VEHICLE_TYPES) {
        const record = await tx.rateVehicleType.upsert({
          where: { code: vt.code },
          update: { label: vt.label, sortOrder: vt.sortOrder },
          create: {
            code: vt.code,
            label: vt.label,
            sortOrder: vt.sortOrder,
            isActive: true,
          },
        });
        vehicleIdByCode.set(vt.code, record.id);
      }

      // 2. Ensure 6 rate categories exist
      const categoryIdBySlug = new Map<RateCategorySlug, string>();
      for (const cat of RATE_CATEGORIES) {
        const record = await tx.rateCategory.upsert({
          where: { slug: cat.slug },
          update: { name: cat.name, sortOrder: cat.sortOrder },
          create: {
            slug: cat.slug,
            name: cat.name,
            sortOrder: cat.sortOrder,
          },
        });
        categoryIdBySlug.set(cat.slug, record.id);
      }

      // 3. Ensure default RateSetting row exists (pricesVisible = FALSE, currencyLabel = "")
      const existingSetting = await tx.rateSetting.findUnique({
        where: { id: "default" },
      });
      if (!existingSetting) {
        await tx.rateSetting.create({
          data: {
            id: "default",
            pricesVisible: false,
            currencyLabel: "",
            lastVerifiedDate: null,
          },
        });
      }

      // 4. Insert genuinely new rows
      for (const row of preview.newRows) {
        const categoryId = categoryIdBySlug.get(row.categorySlug)!;
        const created = await tx.rateService.create({
          data: {
            categoryId,
            region: row.region,
            sourceRef: row.sourceRef,
            sourceName: row.sourceName,
            displayName: row.displayName,
            distanceKm: row.distanceKm,
            sourcePage: row.sourcePage,
            hasAsterisk: row.hasAsterisk,
            sortOrder: row.sortOrder,
            isActive: true,
          },
        });
        insertedServices++;

        for (const vt of RATE_VEHICLE_TYPES) {
          await tx.rateFare.create({
            data: {
              serviceId: created.id,
              vehicleTypeId: vehicleIdByCode.get(vt.code)!,
              amount: row.fares[vt.code],
            },
          });
          insertedFares++;
        }
      }

      // 5. Update changed rows only when approved
      if (overwriteChanged) {
        for (const item of preview.changedRows) {
          if (allowedSet && !allowedSet.has(item.row.sourceRef)) {
            continue;
          }
          const row = item.row;
          const categoryId = categoryIdBySlug.get(row.categorySlug)!;

          await tx.rateService.update({
            where: { id: item.existingId },
            data: {
              categoryId,
              region: row.region,
              sourceName: row.sourceName,
              displayName: row.displayName,
              distanceKm: row.distanceKm,
              sourcePage: row.sourcePage,
              hasAsterisk: row.hasAsterisk,
              sortOrder: row.sortOrder,
            },
          });
          updatedServices++;

          for (const vt of RATE_VEHICLE_TYPES) {
            const vehicleTypeId = vehicleIdByCode.get(vt.code)!;
            const existingFare = await tx.rateFare.findUnique({
              where: {
                serviceId_vehicleTypeId: {
                  serviceId: item.existingId,
                  vehicleTypeId,
                },
              },
            });
            if (!existingFare) {
              await tx.rateFare.create({
                data: {
                  serviceId: item.existingId,
                  vehicleTypeId,
                  amount: row.fares[vt.code],
                },
              });
              insertedFares++;
            } else if (existingFare.amount !== row.fares[vt.code]) {
              await tx.rateFare.update({
                where: { id: existingFare.id },
                data: { amount: row.fares[vt.code] },
              });
              updatedFares++;
            }
          }
        }
      }
    },
    { timeout: 30000 }
  );

  const [totalServicesInDb, totalFaresInDb] = await Promise.all([
    prisma.rateService.count(),
    prisma.rateFare.count(),
  ]);

  const skippedChanged = preview.changedRows.length - updatedServices;

  return {
    insertedServices,
    updatedServices,
    unchangedServices: preview.unchangedCount + skippedChanged,
    insertedFares,
    updatedFares,
    totalServicesInDb,
    totalFaresInDb,
  };
}
