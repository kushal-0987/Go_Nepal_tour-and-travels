import { PrismaClient } from "@prisma/client";
import { KAILASH_ROUTES } from "../src/backend/data/kailash-mansarovar";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding 4 Kailash Mansarovar Yatra routes into PostgreSQL...");

  for (const r of KAILASH_ROUTES) {
    const tripName = `${r.code} — ${r.routeName} – ${r.durationLabel}`;
    const parsedDays = parseInt(r.durationLabel.replace(/[^\d]/g, ""), 10) || 12;

    const upserted = await prisma.trip.upsert({
      where: { slug: r.slug },
      update: {
        name: tripName,
        country: "nepal",
        categories: ["tours"],
        region: "kailash",
        area: `${r.startLocation} · ${r.borderTransport}`,
        image: r.heroImage,
        gallery: r.gallery.map((g) => g.src),
        days: parsedDays,
        maxAltitude: 5630,
        difficulty: r.grading,
        price: 0,
        priceUsd: null,
        groupMax: 25,
        seasonMonths: [5, 6, 7, 8, 9],
        startPoint: r.startLocation,
        endPoint: r.endLocation,
        tagline: r.shortDescription,
        overview: r.overviewParagraphs.join("\n\n"),
        highlights: r.highlights,
        includes: r.includes,
        excludes: r.excludes,
        accommodationSummary: r.accommodationDetails.summary,
        mealsSummary: r.mealsDetails.summary,
        transportSummary: r.transportDetails.summary,
        badge: `${r.code} Yatra`,
        isPublished: true,
        isFeatured: true,
      },
      create: {
        slug: r.slug,
        name: tripName,
        country: "nepal",
        categories: ["tours"],
        region: "kailash",
        area: `${r.startLocation} · ${r.borderTransport}`,
        image: r.heroImage,
        gallery: r.gallery.map((g) => g.src),
        days: parsedDays,
        maxAltitude: 5630,
        difficulty: r.grading,
        price: 0,
        priceUsd: null,
        groupMax: 25,
        seasonMonths: [5, 6, 7, 8, 9],
        startPoint: r.startLocation,
        endPoint: r.endLocation,
        tagline: r.shortDescription,
        overview: r.overviewParagraphs.join("\n\n"),
        highlights: r.highlights,
        includes: r.includes,
        excludes: r.excludes,
        accommodationSummary: r.accommodationDetails.summary,
        mealsSummary: r.mealsDetails.summary,
        transportSummary: r.transportDetails.summary,
        badge: `${r.code} Yatra`,
        isPublished: true,
        isFeatured: true,
      },
    });

    // Replace itinerary cleanly so re-running never duplicates days
    await prisma.tripItineraryDay.deleteMany({ where: { tripId: upserted.id } });
    if (r.itinerary.length > 0) {
      await prisma.tripItineraryDay.createMany({
        data: r.itinerary.map((d, idx) => ({
          tripId: upserted.id,
          dayOrder: idx + 1,
          dayLabel: `Day ${d.dayNumber}`,
          title: d.title,
          altitude: parseInt((d.maxAltitude || "0").replace(/[^\d]/g, ""), 10) || 0,
          note: d.programme,
          accommodation: d.accommodationDetail
            ? `${d.accommodationLocation} — ${d.accommodationDetail}`
            : d.accommodationLocation || null,
          durationHrs: d.duration || null,
          transport: d.transportMode || null,
        })),
      });
    }

    console.log(`✓ Synced ${r.code}: ${tripName} (${r.itinerary.length} itinerary days)`);
  }

  console.log("Done! All 4 Kailash routes are now in PostgreSQL under Tours.");
}

main()
  .catch((err) => {
    console.error("Failed to seed Kailash routes:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
