import { PrismaClient } from "@prisma/client";
import {
  NEPAL_PROVINCES,
  SOURCE_REGISTER,
  VERIFIED_DESTINATIONS,
} from "../src/backend/data/province-sources";
import {
  CATALOGUE_DRAFT_PACKAGES,
  EXISTING_TRIP_PROVINCE_MAP,
} from "../src/backend/data/province-catalogue";

function assertLocalDatabaseOnly() {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) {
    throw new Error("DATABASE_URL is not set.");
  }
  const parsed = new URL(rawUrl);
  const host = parsed.hostname.toLowerCase();
  const dbName = parsed.pathname.replace(/^\//, "");
  if (host !== "localhost" && host !== "127.0.0.1") {
    throw new Error(
      `SAFETY BLOCK: Refusing to run province seed against non-local host "${host}".`,
    );
  }
  if (dbName !== "go_nepal_expedition" && !(process.env.ALLOW_PROD_SEED === "1" && dbName === "gonepal_db")) {
    throw new Error(
      `SAFETY BLOCK: Unexpected local database name "${dbName}". Expected "go_nepal_expedition" (or set ALLOW_PROD_SEED=1 for "gonepal_db").`,
    );
  }
  console.log(
    `[Safety OK] Verified local PostgreSQL target -> host=${host} port=${parsed.port || "5432"} db=${dbName}`,
  );
}

const prisma = new PrismaClient();

async function main() {
  assertLocalDatabaseOnly();

  // 1. Upsert Source Evidence Register (S01..S41)
  const evidenceMap = new Map<string, string>();
  for (const src of SOURCE_REGISTER) {
    const row = await prisma.sourceEvidence.upsert({
      where: { code: src.code },
      create: {
        code: src.code,
        title: src.title,
        url: src.url,
        publisher: src.publisher,
        sourceType: src.sourceType,
        accessDate: "2026-12-24",
        notes: src.notes,
      },
      update: {
        title: src.title,
        url: src.url,
        publisher: src.publisher,
        sourceType: src.sourceType,
        notes: src.notes,
      },
    });
    evidenceMap.set(src.code, row.id);
  }

  // 2. Upsert 7 Official Provinces
  const provinceIdBySlug = new Map<string, string>();
  for (const prov of NEPAL_PROVINCES) {
    const row = await prisma.province.upsert({
      where: { slug: prov.slug },
      create: {
        slug: prov.slug,
        officialName: prov.officialName,
        shortLabel: prov.shortLabel,
        legacyNames: prov.legacyNames,
        shortDescription: prov.shortDescription,
        identitySummary: prov.identitySummary,
        thumbnailImage: prov.thumbnailImage,
        thumbnailSubject: prov.thumbnailSubject,
        sortOrder: prov.sortOrder,
        isActive: true,
        sourceCodes: prov.sourceCodes,
      },
      update: {
        officialName: prov.officialName,
        shortLabel: prov.shortLabel,
        legacyNames: prov.legacyNames,
        shortDescription: prov.shortDescription,
        identitySummary: prov.identitySummary,
        thumbnailImage: prov.thumbnailImage,
        thumbnailSubject: prov.thumbnailSubject,
        sortOrder: prov.sortOrder,
        sourceCodes: prov.sourceCodes,
      },
    });
    provinceIdBySlug.set(prov.slug, row.id);
  }

  // 3. Upsert Verified Destinations & Research Leads (KOS-08, SUD-06)
  for (const dest of VERIFIED_DESTINATIONS) {
    const provinceId = provinceIdBySlug.get(dest.provinceSlug);
    if (!provinceId) {
      throw new Error(`Unknown provinceSlug "${dest.provinceSlug}" on destination "${dest.slug}"`);
    }
    await prisma.provinceDestination.upsert({
      where: { slug: dest.slug },
      create: {
        slug: dest.slug,
        name: dest.name,
        district: dest.district,
        provinceId,
        additionalProvSlugs: dest.additionalProvSlugs ?? [],
        latitude: dest.latitude,
        longitude: dest.longitude,
        elevationM: dest.elevationM ?? null,
        category: dest.category,
        summary: dest.summary,
        routeNotes: dest.routeNotes ?? null,
        isResearchLead: Boolean(dest.isResearchLead),
        sourceCodes: dest.sourceCodes,
      },
      update: {
        name: dest.name,
        district: dest.district,
        provinceId,
        additionalProvSlugs: dest.additionalProvSlugs ?? [],
        latitude: dest.latitude,
        longitude: dest.longitude,
        elevationM: dest.elevationM ?? null,
        category: dest.category,
        summary: dest.summary,
        routeNotes: dest.routeNotes ?? null,
        isResearchLead: Boolean(dest.isResearchLead),
        sourceCodes: dest.sourceCodes,
      },
    });
  }

  // 4. Preserve existing published trips' workflowStage without altering isPublished
  await prisma.trip.updateMany({
    where: {
      isPublished: true,
      catalogueCode: null,
      workflowStage: "DRAFT",
    },
    data: {
      workflowStage: "PUBLISHED",
    },
  });

  // 5. Map existing published Nepal trips to Provinces, Families & Source Evidence
  let mappedExistingCount = 0;
  for (const assign of EXISTING_TRIP_PROVINCE_MAP) {
    const existingTrip = await prisma.trip.findUnique({
      where: { slug: assign.slug },
      select: { id: true, days: true, isPublished: true },
    });
    if (!existingTrip) {
      console.warn(`[Warn] Existing trip slug "${assign.slug}" not found; skipping.`);
      continue;
    }
    const primaryProvinceId = provinceIdBySlug.get(assign.primaryProvinceSlug);
    if (!primaryProvinceId) continue;

    await prisma.trip.update({
      where: { id: existingTrip.id },
      data: {
        primaryProvinceId,
        packageType: assign.packageType,
        packageFamilySlug: assign.packageFamilySlug ?? null,
        variantDifference: assign.variantDifference ?? null,
        altitudeApplies: assign.altitudeApplies ?? true,
        durationNights: existingTrip.days > 1 ? existingTrip.days - 1 : 0,
      },
    });

    await prisma.tripProvince.upsert({
      where: {
        tripId_provinceId: {
          tripId: existingTrip.id,
          provinceId: primaryProvinceId,
        },
      },
      create: {
        tripId: existingTrip.id,
        provinceId: primaryProvinceId,
        relationType: "PRIMARY",
        sortOrder: 0,
      },
      update: {
        relationType: "PRIMARY",
        sortOrder: 0,
      },
    });

    if (assign.additionalProvinces) {
      for (let idx = 0; idx < assign.additionalProvinces.length; idx++) {
        const extra = assign.additionalProvinces[idx];
        const extraProvId = provinceIdBySlug.get(extra.provinceSlug);
        if (!extraProvId) continue;
        await prisma.tripProvince.upsert({
          where: {
            tripId_provinceId: {
              tripId: existingTrip.id,
              provinceId: extraProvId,
            },
          },
          create: {
            tripId: existingTrip.id,
            provinceId: extraProvId,
            relationType: extra.relationType,
            sortOrder: idx + 1,
          },
          update: {
            relationType: extra.relationType,
            sortOrder: idx + 1,
          },
        });
      }
    }

    for (const code of assign.sourceCodes) {
      const evidenceId = evidenceMap.get(code);
      if (!evidenceId) continue;
      await prisma.tripSourceEvidence.upsert({
        where: {
          tripId_evidenceId: {
            tripId: existingTrip.id,
            evidenceId,
          },
        },
        create: {
          tripId: existingTrip.id,
          evidenceId,
        },
        update: {},
      });
    }
    mappedExistingCount++;
  }

  // 6. Set deterministic featured published trip on each province (only if not already set)
  const defaultFeaturedSlugByProvince: Record<string, string> = {
    koshi: "everest-base-camp-trek",
    bagmati: "langtang-valley-trek",
    gandaki: "annapurna-base-camp-trek",
    lumbini: "bardia-wildlife-safari",
  };
  for (const [provSlug, tripSlug] of Object.entries(defaultFeaturedSlugByProvince)) {
    const prov = await prisma.province.findUnique({
      where: { slug: provSlug },
      select: { id: true, featuredTripId: true },
    });
    if (prov && !prov.featuredTripId) {
      const ft = await prisma.trip.findFirst({
        where: { slug: tripSlug, isPublished: true },
        select: { id: true },
      });
      if (ft) {
        await prisma.province.update({
          where: { id: prov.id },
          data: { featuredTripId: ft.id },
        });
      }
    }
  }

  // 7. Upsert Section 2 Draft Route Catalogue (NEVER auto-publish!)
  let seededDraftsCount = 0;
  for (const pkg of CATALOGUE_DRAFT_PACKAGES) {
    const primaryProvinceId = provinceIdBySlug.get(pkg.primaryProvinceSlug);
    if (!primaryProvinceId) {
      throw new Error(`Missing primary province "${pkg.primaryProvinceSlug}" for ${pkg.catalogueCode}`);
    }

    const existing = await prisma.trip.findUnique({
      where: { slug: pkg.slug },
      select: { id: true, isPublished: true, workflowStage: true, priceConfirmed: true },
    });

    const trip = existing
      ? await prisma.trip.update({
          where: { id: existing.id },
          data: {
            catalogueCode: pkg.catalogueCode,
            name: pkg.name,
            region: null,
            packageType: pkg.packageType,
            categories: pkg.categories,
            primaryProvinceId,
            packageFamilySlug: pkg.packageFamilySlug ?? null,
            variantDifference: pkg.variantDifference ?? null,
            // Preserve admin approval if manually published later; otherwise keep draft
            workflowStage: existing.isPublished ? existing.workflowStage : pkg.workflowStage,
            sourceStatus: pkg.sourceStatus,
            durationNights: pkg.durationNights,
            days: pkg.days,
            clientDurationNote: pkg.clientDurationNote ?? null,
            validationNotes: pkg.validationNotes,
            routeSummary: pkg.routeSummary,
            startPoint: pkg.startPoint,
            endPoint: pkg.endPoint,
            area: pkg.area,
            tagline: pkg.tagline,
            overview: pkg.overview,
            maxAltitude: pkg.maxAltitude,
            altitudeApplies: pkg.altitudeApplies,
            difficulty: pkg.difficulty,
            difficultyApproved: pkg.difficultyApproved,
            image: pkg.image,
            imageVerified: pkg.imageVerified,
            imageSourceUrl: pkg.imageSourceUrl ?? null,
            imageProvider: pkg.imageProvider ?? null,
            imageLicense: pkg.imageLicense ?? null,
            imageCheckedAt: pkg.imageVerified ? "2026-12-24" : null,
          },
        })
      : await prisma.trip.create({
          data: {
            catalogueCode: pkg.catalogueCode,
            slug: pkg.slug,
            name: pkg.name,
            country: "nepal",
            region: null,
            categories: pkg.categories,
            packageType: pkg.packageType,
            primaryProvinceId,
            packageFamilySlug: pkg.packageFamilySlug ?? null,
            variantDifference: pkg.variantDifference ?? null,
            isPublished: false,
            isFeatured: false,
            workflowStage: pkg.workflowStage,
            sourceStatus: pkg.sourceStatus,
            price: 0,
            priceUsd: 0,
            priceConfirmed: false,
            durationNights: pkg.durationNights,
            days: pkg.days,
            clientDurationNote: pkg.clientDurationNote ?? null,
            validationNotes: pkg.validationNotes,
            routeSummary: pkg.routeSummary,
            startPoint: pkg.startPoint,
            endPoint: pkg.endPoint,
            area: pkg.area,
            tagline: pkg.tagline,
            overview: pkg.overview,
            maxAltitude: pkg.maxAltitude,
            altitudeApplies: pkg.altitudeApplies,
            difficulty: pkg.difficulty,
            difficultyApproved: pkg.difficultyApproved,
            image: pkg.image,
            imageVerified: pkg.imageVerified,
            imageSourceUrl: pkg.imageSourceUrl ?? null,
            imageProvider: pkg.imageProvider ?? null,
            imageLicense: pkg.imageLicense ?? null,
            imageCheckedAt: pkg.imageVerified ? "2026-12-24" : null,
          },
        });

    // Sync TripProvince links (Primary + Cross-Province / Includes-Stop)
    const desiredProvinces: { provinceId: string; relationType: "PRIMARY" | "INCLUDES_STOP" | "CROSS_PROVINCE"; sortOrder: number }[] = [
      { provinceId: primaryProvinceId, relationType: "PRIMARY", sortOrder: 0 },
    ];
    if (pkg.additionalProvinces) {
      pkg.additionalProvinces.forEach((ap, idx) => {
        const pid = provinceIdBySlug.get(ap.provinceSlug);
        if (pid && !desiredProvinces.some((d) => d.provinceId === pid)) {
          desiredProvinces.push({
            provinceId: pid,
            relationType: ap.relationType,
            sortOrder: idx + 1,
          });
        }
      });
    }
    await prisma.tripProvince.deleteMany({
      where: {
        tripId: trip.id,
        provinceId: { notIn: desiredProvinces.map((d) => d.provinceId) },
      },
    });
    for (const dp of desiredProvinces) {
      await prisma.tripProvince.upsert({
        where: {
          tripId_provinceId: {
            tripId: trip.id,
            provinceId: dp.provinceId,
          },
        },
        create: {
          tripId: trip.id,
          provinceId: dp.provinceId,
          relationType: dp.relationType,
          sortOrder: dp.sortOrder,
        },
        update: {
          relationType: dp.relationType,
          sortOrder: dp.sortOrder,
        },
      });
    }

    // Sync ordered TripRouteStop rows
    await prisma.tripRouteStop.deleteMany({ where: { tripId: trip.id } });
    if (pkg.stops.length > 0) {
      await prisma.tripRouteStop.createMany({
        data: pkg.stops.map((st, idx) => ({
          tripId: trip.id,
          stopOrder: idx + 1,
          name: st.name,
          district: st.district ?? null,
          provinceSlug: st.provinceSlug,
          latitude: st.latitude ?? null,
          longitude: st.longitude ?? null,
          elevationM: st.elevationM ?? null,
          segmentMode: st.segmentMode,
          isStart: Boolean(st.isStart),
          isEnd: Boolean(st.isEnd),
          isOvernight: Boolean(st.isOvernight),
          stayNote: st.stayNote ?? null,
        })),
      });
    }

    // Sync TripItineraryDay rows for draft catalogue package
    await prisma.tripItineraryDay.deleteMany({ where: { tripId: trip.id } });
    if (pkg.itinerary.length > 0) {
      await prisma.tripItineraryDay.createMany({
        data: pkg.itinerary.map((day, idx) => ({
          tripId: trip.id,
          dayOrder: idx + 1,
          dayLabel: day.dayLabel,
          title: day.title,
          altitude: day.altitude ?? 0,
          note: day.note,
          accommodation: day.accommodation ?? null,
          transport: day.transport ?? null,
          durationHrs: day.durationHrs ?? null,
        })),
      });
    }

    // Sync TripFaq rows (all unapproved until admin reviews)
    await prisma.tripFaq.deleteMany({ where: { tripId: trip.id } });
    if (pkg.faqs.length > 0) {
      await prisma.tripFaq.createMany({
        data: pkg.faqs.map((faq, idx) => ({
          tripId: trip.id,
          question: faq.question,
          answer: faq.answer,
          sortOrder: idx + 1,
          adminApproved: false,
          evidenceCodes: faq.evidenceCodes,
        })),
      });
    }

    // Sync TripSourceEvidence links
    for (const code of pkg.sourceCodes) {
      const evidenceId = evidenceMap.get(code);
      if (!evidenceId) continue;
      await prisma.tripSourceEvidence.upsert({
        where: {
          tripId_evidenceId: {
            tripId: trip.id,
            evidenceId,
          },
        },
        create: {
          tripId: trip.id,
          evidenceId,
        },
        update: {},
      });
    }

    seededDraftsCount++;
  }

  // Final Verification Counts
  const [
    provCount,
    destCount,
    researchLeadCount,
    sourceCount,
    publishedTrips,
    draftTrips,
    tripProvinceLinks,
    routeStopCount,
  ] = await Promise.all([
    prisma.province.count(),
    prisma.provinceDestination.count(),
    prisma.provinceDestination.count({ where: { isResearchLead: true } }),
    prisma.sourceEvidence.count(),
    prisma.trip.count({ where: { isPublished: true } }),
    prisma.trip.count({ where: { isPublished: false } }),
    prisma.tripProvince.count(),
    prisma.tripRouteStop.count(),
  ]);

  console.log("────────────────────────────────────────────────────────");
  console.log("[Province Seed Summary]");
  console.log(`  Provinces:                   ${provCount} (expected 7)`);
  console.log(`  Destinations:                ${destCount} (${researchLeadCount} research leads)`);
  console.log(`  Source Evidence (S01..S41):  ${sourceCount} (expected 41)`);
  console.log(`  Existing Nepal Trips Mapped: ${mappedExistingCount}`);
  console.log(`  Published Trips Intact:      ${publishedTrips} (expected 53)`);
  console.log(`  Catalogue Drafts Seeded:     ${seededDraftsCount} (unpublished total: ${draftTrips})`);
  console.log(`  Trip-Province Links:         ${tripProvinceLinks}`);
  console.log(`  Ordered Route Stops:         ${routeStopCount}`);
  console.log("────────────────────────────────────────────────────────");
}

main()
  .catch((err) => {
    console.error("[Province Seed Failed]", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
