import prisma from "../src/backend/lib/prisma";
import { RATE_VEHICLE_TYPES } from "../src/backend/lib/vehicle-rates/constants";

async function main() {
  const [serviceCount, fareCount, zeroKmCount, nullKmCount, settings, categories, regions] =
    await Promise.all([
      prisma.rateService.count(),
      prisma.rateFare.count(),
      prisma.rateService.count({ where: { distanceKm: 0 } }),
      prisma.rateService.count({ where: { distanceKm: null } }),
      prisma.rateSetting.findUnique({ where: { id: "default" } }),
      prisma.rateCategory.findMany({
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { services: true } } },
      }),
      prisma.rateService.groupBy({
        by: ["region"],
        where: { category: { slug: "day-return-trips" } },
        _count: { _all: true },
      }),
    ]);

  console.log("=== DATABASE TOTALS ===");
  console.log(`Total rate_services: ${serviceCount}`);
  console.log(`Total rate_fares:    ${fareCount}`);
  console.log(`Null distance_km:    ${nullKmCount} | Zero distance_km: ${zeroKmCount}`);
  console.log(
    `rate_settings:       prices_visible=${settings?.pricesVisible}, currency_label="${settings?.currencyLabel ?? ""}", last_verified_date=${settings?.lastVerifiedDate ?? "null"}`
  );

  console.log("\n=== CATEGORY COUNTS (DB) ===");
  for (const c of categories) {
    console.log(`  - ${c.name} (${c.slug}): ${c._count.services}`);
  }

  console.log("\n=== DAY RETURN REGION COUNTS (DB) ===");
  for (const r of regions) {
    console.log(`  - ${r.region}: ${r._count._all}`);
  }

  const spotQueries = [
    "Kathmandu to Pokhara Day Return",
    "Airport Arrival / Departure",
    "Per Km Rate",
    "Kathmandu to Phidim",
  ];

  console.log("\n=== SECTION 9 SPOT CHECKS (Car / Van / Hiace / Coaster / Bus) ===");
  for (const q of spotQueries) {
    const row = await prisma.rateService.findFirst({
      where: {
        OR: [
          { displayName: { equals: q, mode: "insensitive" } },
          { displayName: { startsWith: q, mode: "insensitive" } },
        ],
      },
      include: {
        category: true,
        fares: { include: { vehicleType: true } },
      },
      orderBy: { sortOrder: "asc" },
    });

    if (!row) {
      console.log(`  [MISSING] ${q}`);
      continue;
    }

    const fareByCode = new Map(row.fares.map((f) => [f.vehicleType.code, f.amount]));
    const orderedFares = RATE_VEHICLE_TYPES.map((vt) => fareByCode.get(vt.code) ?? "N/A").join(
      " / "
    );
    console.log(
      `  * ${row.displayName} (source: "${row.sourceName}") | Category: ${row.category.name}${
        row.region ? ` [${row.region}]` : ""
      } | Distance: ${row.distanceKm === null ? "NULL" : `${row.distanceKm} km`} | Fares: ${orderedFares}`
    );
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
