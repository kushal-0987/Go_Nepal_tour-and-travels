import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import {
  evaluatePublishGate,
  validateDurationConsistency,
  validateRouteStopsQA,
} from "../src/backend/lib/route-qa";

const rawUrl = process.env.DATABASE_URL;
if (!rawUrl) {
  throw new Error("DATABASE_URL is missing");
}
const parsed = new URL(rawUrl);
if (parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
  throw new Error(`Refusing non-local DB host "${parsed.hostname}"`);
}

const prisma = new PrismaClient();

async function runTests() {
  let passed = 0;
  async function check(name: string, fn: () => Promise<void> | void) {
    await fn();
    passed++;
    console.log(`  PASS: ${name}`);
  }

  console.log("\nRunning Province-Wise Tours & Treks Verification Suite...\n");

  await check("1. All 7 official provinces exist in order", async () => {
    const provs = await prisma.province.findMany({ orderBy: { sortOrder: "asc" } });
    assert.equal(provs.length, 7);
    assert.deepEqual(
      provs.map((p) => p.slug),
      ["koshi", "madhesh", "bagmati", "gandaki", "lumbini", "karnali", "sudurpashchim"],
    );
  });

  await check("2. All 41 source evidence records (S01..S41) exist", async () => {
    const count = await prisma.sourceEvidence.count();
    assert.equal(count, 41);
  });

  await check("3. Research leads KOS-08 & SUD-06 stay in ProvinceDestination without fake Trips", async () => {
    const leads = await prisma.provinceDestination.findMany({
      where: { isResearchLead: true },
    });
    assert.equal(leads.length, 2);
    const fakeTrips = await prisma.trip.findMany({
      where: { catalogueCode: { in: ["KOS-08", "SUD-06"] } },
    });
    assert.equal(fakeTrips.length, 0);
  });

  await check("4. Existing 53 trips + 19 verified Nepal tours published; zero CONFLICT_HOLD/RESEARCH_LEAD published", async () => {
    const publishedCount = await prisma.trip.count({ where: { isPublished: true } });
    assert.equal(publishedCount, 72);
    const unsafePublished = await prisma.trip.count({
      where: {
        isPublished: true,
        sourceStatus: { in: ["CONFLICT_HOLD", "RESEARCH_LEAD"] },
      },
    });
    assert.equal(unsafePublished, 0);
    const unpublishedDraftTreks = await prisma.trip.count({
      where: {
        catalogueCode: { in: ["BAG-05", "BAG-06", "BAG-06A", "BAG-07A", "GAN-06", "KAR-02", "KAR-03", "KAR-04", "SUD-01", "SUD-02"] },
        isPublished: true,
      },
    });
    assert.equal(unpublishedDraftTreks, 0);
  });

  await check("5. Cross-province BAG-09 appears in both Bagmati & Lumbini without duplicate Trip row", async () => {
    const matches = await prisma.trip.findMany({
      where: { catalogueCode: "BAG-09" },
      include: { provinces: { include: { province: true } } },
    });
    assert.equal(matches.length, 1);
    const slugs = matches[0].provinces.map((tp) => tp.province.slug).sort();
    assert.deepEqual(slugs, ["bagmati", "lumbini"]);
    assert.equal(matches[0].sourceStatus, "CONFLICT_HOLD");
    assert.equal(matches[0].isPublished, false);
  });

  await check("6. Chitwan is strictly in Bagmati (never primary in Madhesh or Lumbini)", async () => {
    const chitwanTrips = await prisma.trip.findMany({
      where: { slug: { in: ["chitwan-jungle-safari", "chitwan-lumbini-combined-circuit"] } },
      include: { primaryProvince: true },
    });
    assert.ok(chitwanTrips.length >= 2);
    for (const t of chitwanTrips) {
      assert.equal(t.primaryProvince?.slug, "bagmati");
    }
  });

  await check("7. Manakamana + Chhabdi Barahi (GAN-03) links Gandaki (primary) and Bagmati (stop)", async () => {
    const gan03 = await prisma.trip.findUniqueOrThrow({
      where: { catalogueCode: "GAN-03" },
      include: { provinces: { include: { province: true } } },
    });
    const primary = gan03.provinces.find((p) => p.relationType === "PRIMARY");
    const stop = gan03.provinces.find((p) => p.relationType === "INCLUDES_STOP");
    assert.equal(primary?.province.slug, "gandaki");
    assert.equal(stop?.province.slug, "bagmati");
  });

  await check("8. Kalinchowk & Dolakha Bhimsen (BAG-03) contains ZERO mentions of 'Jiri'", async () => {
    const bag03 = await prisma.trip.findUniqueOrThrow({
      where: { catalogueCode: "BAG-03" },
      include: { itinerary: true, routeStops: true, faqs: true },
    });
    const combined = JSON.stringify(bag03).toLowerCase();
    assert.equal(combined.includes("jiri"), false);
  });

  await check("9. Sibling route variants remain separate records in shared family slugs", async () => {
    const families: [string, string[]][] = [
      ["pathibhara-family", ["KOS-01", "KOS-02"]],
      ["rara-family", ["KAR-01", "KAR-02"]],
      ["khaptad-family", ["SUD-01", "SUD-02"]],
      ["khumai-family", ["GAN-04", "GAN-05", "GAN-06"]],
    ];
    for (const [familySlug, expectedCodes] of families) {
      const rows = await prisma.trip.findMany({
        where: { packageFamilySlug: familySlug },
        select: { catalogueCode: true },
      });
      const codes = rows.map((r) => r.catalogueCode).sort();
      assert.deepEqual(codes, expectedCodes.sort());
    }
  });

  await check("10. No catalogue draft marked imageVerified=true references a missing file", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const verifiedDrafts = await prisma.trip.findMany({
      where: { catalogueCode: { not: null }, imageVerified: true },
      select: { catalogueCode: true, image: true },
    });
    assert.ok(verifiedDrafts.length > 0);
    for (const d of verifiedDrafts) {
      const diskPath = path.join(process.cwd(), "public", d.image.replace(/^\//, ""));
      assert.equal(
        fs.existsSync(diskPath),
        true,
        `Missing verified image on disk for ${d.catalogueCode}: ${d.image}`,
      );
    }
  });

  await check("11. Safe Publish Gate blocks CONFLICT_HOLD and RESEARCH_LEAD packages", () => {
    const conflictGate = evaluatePublishGate({
      wantsPublished: true,
      workflowStage: "APPROVED",
      sourceStatus: "CONFLICT_HOLD",
      itineraryDayCount: 5,
    });
    assert.equal(conflictGate.allowed, false);
    assert.ok(conflictGate.blockingErrors.length > 0);

    const researchGate = evaluatePublishGate({
      wantsPublished: true,
      workflowStage: "DRAFT",
      sourceStatus: "RESEARCH_LEAD",
      itineraryDayCount: 0,
    });
    assert.equal(researchGate.allowed, false);

    const validGate = evaluatePublishGate({
      wantsPublished: true,
      workflowStage: "PUBLISHED",
      sourceStatus: "CLIENT_CONFIRMED",
      itineraryDayCount: 2,
      imageVerified: true,
    });
    assert.equal(validGate.allowed, true);
  });

  await check("12. Duration & Route QA validators catch mismatches and duplicate consecutive stops", () => {
    const durWarn = validateDurationConsistency({
      days: 5,
      durationNights: 2,
      itineraryDayCount: 5,
      overnightStopCount: 2,
    });
    assert.equal(durWarn.valid, false);

    const routeWarn = validateRouteStopsQA({
      stops: [
        { name: "Kathmandu", provinceSlug: "bagmati", latitude: 27.7, longitude: 85.3, isStart: true },
        { name: "Kathmandu", provinceSlug: "bagmati", latitude: 27.7, longitude: 85.3, isEnd: true },
      ],
      startPoint: "Kathmandu",
      endPoint: "Pokhara",
      durationNights: 1,
    });
    assert.equal(routeWarn.valid, false);
    assert.ok(routeWarn.warnings.length >= 2);
  });

  console.log(`\nALL ${passed} VERIFICATION CHECKS PASSED.\n`);
}

runTests()
  .catch((err) => {
    console.error("\nTEST FAILED:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
