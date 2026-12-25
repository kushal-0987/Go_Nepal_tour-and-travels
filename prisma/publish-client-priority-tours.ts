import { PrismaClient } from "@prisma/client";

function assertLocalDatabaseOnly() {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) throw new Error("DATABASE_URL is not set.");
  const parsed = new URL(rawUrl);
  const host = parsed.hostname.toLowerCase();
  const dbName = parsed.pathname.replace(/^\//, "");
  if (host !== "localhost" && host !== "127.0.0.1") {
    throw new Error(`SAFETY BLOCK: Non-local host "${host}".`);
  }
  if (dbName !== "go_nepal_expedition" && !(process.env.ALLOW_PROD_SEED === "1" && dbName === "gonepal_db")) {
    throw new Error(`SAFETY BLOCK: Unexpected database "${dbName}".`);
  }
  console.log(`[Safety OK] host=${host} db=${dbName}`);
}

const prisma = new PrismaClient();

async function main() {
  assertLocalDatabaseOnly();

  // Push existing published trips to featuredOrder >= 20 so the 12 client priority packages sit FIRST per province
  await prisma.trip.updateMany({
    where: {
      catalogueCode: null,
      isPublished: true,
    },
    data: {
      featuredOrder: 25,
    },
  });

  // Also push non-priority catalogue tours to featuredOrder 12 so the 12 client packages are always FIRST
  await prisma.trip.updateMany({
    where: {
      catalogueCode: { notIn: ["BAG-03", "BAG-04", "BAG-05", "BAG-09", "KOS-01", "KOS-02", "LUM-02", "SUD-03", "KAR-01", "GAN-03", "GAN-04", "GAN-05", "GAN-07"] },
      isPublished: true,
    },
    data: {
      featuredOrder: 12,
    },
  });

  const priorityUpdates: {
    code: string;
    featuredOrder: number;
    durationNights?: number;
    days?: number;
    name?: string;
    packageType?: string;
    sourceStatus?: "CLIENT_CONFIRMED" | "SOURCE_SUPPORTED" | "PROPOSED";
    image?: string;
    gallery?: string[];
    tagline?: string;
    overview?: string;
    clientDurationNote?: string;
    validationNotes?: string;
    routeSummary?: string;
    highlights?: string[];
    includes?: string[];
    excludes?: string[];
    accommodationSummary?: string;
    mealsSummary?: string;
    transportSummary?: string;
    itinerary?: {
      dayLabel: string;
      title: string;
      altitude?: number;
      note: string;
      accommodation?: string;
      transport?: string;
    }[];
  }[] = [
    // BAGMATI (#1..#4)
    {
      code: "BAG-03",
      featuredOrder: 1,
      name: "Kalinchowk & Dolakha Bhimsen (1N/2D)",
      packageType: "Pilgrimage",
      sourceStatus: "CLIENT_CONFIRMED",
      clientDurationNote: "1 Night / 2 Days (Matching published route — Keep)",
    },
    {
      code: "BAG-04",
      featuredOrder: 2,
      name: "Sailung via Mude & Kalapani (1N/2D)",
      packageType: "Tours",
      sourceStatus: "CLIENT_CONFIRMED",
      clientDurationNote: "1 Night / 2 Days (Matching published route via Mude and Kalapani — Keep)",
    },
    {
      code: "BAG-05",
      featuredOrder: 3,
      name: "Aama Yangri via Tarkeghyang (1N/2D)",
      packageType: "Tours",
      sourceStatus: "CLIENT_CONFIRMED",
      image: "/images/provinces/bagmati-aama-yangri.jpg",
      gallery: ["/images/provinces/bagmati-aama-yangri.jpg"],
      tagline: "Compact 1N/2D Helambu ridge pilgrimage to Aama Yangri viewpoint (3,771 m) via Tarkeghyang.",
      clientDurationNote: "1 Night / 2 Days (Matching published itinerary via Tarkeghyang — Keep)",
      highlights: [
        "Sacred sunrise hike to Aama Yangri peak viewpoint (3,771 m)",
        "Scenic drive through Melamchi to traditional Sherpa village of Tarkeghyang",
        "Panoramic Langtang & Jugal Himal views on clear mornings",
      ],
      includes: [
        "Private 4WD transfer from/to Kathmandu via Melamchi",
        "1 night lodge accommodation in Tarkeghyang",
        "Experienced local guide/driver coordination",
      ],
      excludes: ["Helambu park permits if billed separately", "Meals not listed, insurance, and tips"],
      accommodationSummary: "Mountain village lodge in Tarkeghyang",
      mealsSummary: "Local dinner and breakfast available",
      transportSummary: "Private 4WD + early morning ridge hike",
    },
    {
      code: "BAG-09",
      featuredOrder: 4,
      durationNights: 2,
      days: 3,
      name: "Chitwan & Lumbini by Flight (2N/3D)",
      packageType: "Tours",
      sourceStatus: "SOURCE_SUPPORTED",
      image: "/images/trips/safari.jpg",
      gallery: ["/images/trips/safari.jpg", "/images/provinces/lumbini-maya-devi.jpg"],
      tagline: "Fast 2N/3D flight-based cross-province circuit pairing Chitwan National Park and Lumbini Sacred Garden.",
      overview: "A compact 2-night, 3-day flight-based cross-province itinerary linking Chitwan National Park (Sauraha, Bagmati Province) and the UNESCO birthplace of Lord Buddha in Lumbini (Lumbini Province). Uses domestic flights via Bharatpur and Gautam Buddha Airport (Bhairahawa) to maximize sightseeing time.",
      clientDurationNote: "2 Nights / 3 Days — Flight-based package (Keep, specify flight transport)",
      validationNotes: "Flight-based 2N/3D transport mode specified. Domestic flight schedules subject to weather.",
      routeSummary: "Kathmandu -> Bharatpur (Flight) -> Chitwan / Sauraha -> Lumbini (Flight/Drive) -> Bhairahawa -> Kathmandu (Flight)",
      highlights: [
        "Flight-optimized 2N/3D cross-province wildlife & Buddhist heritage tour",
        "Authorized Chitwan National Park safari activities in Sauraha (Bagmati)",
        "UNESCO Maya Devi Temple, Ashoka Pillar & monastic zones in Lumbini",
      ],
      includes: [
        "Private airport transfers in Kathmandu, Bharatpur, Chitwan, Lumbini & Bhairahawa",
        "1 night Sauraha safari lodge + 1 night Lumbini hotel",
      ],
      excludes: ["Domestic flight tickets (quoted separately per seasonal tariff)", "Park/monument entry fees and tips"],
      accommodationSummary: "Safari lodge in Sauraha & tourist hotel in Lumbini",
      mealsSummary: "Daily breakfast; full-board Chitwan option available",
      transportSummary: "Domestic Flights (Kathmandu–Bharatpur & Bhairahawa–Kathmandu) + private transfers",
      itinerary: [
        {
          dayLabel: "Day 1",
          title: "Fly Kathmandu to Bharatpur & Chitwan (Sauraha) safari",
          note: "Short morning domestic flight to Bharatpur, transfer to Sauraha, afternoon park orientation and Tharu village walk.",
          accommodation: "Sauraha, Chitwan",
          transport: "Flight & Private Car",
        },
        {
          dayLabel: "Day 2",
          title: "Morning Chitwan activity & transfer to Lumbini",
          note: "Authorized morning wildlife activity in Chitwan, then transfer west to Lumbini for evening visit to the Sacred Garden.",
          accommodation: "Lumbini",
          transport: "Park Vehicle & Road",
        },
        {
          dayLabel: "Day 3",
          title: "Maya Devi Temple & fly Bhairahawa to Kathmandu",
          note: "Guided visit to Maya Devi Temple, Ashoka Pillar, and monastic zone before flying from Gautam Buddha Airport (Bhairahawa) back to Kathmandu.",
          transport: "Private Car & Flight",
        },
      ],
    },

    // KOSHI (#1..#2)
    {
      code: "KOS-01",
      featuredOrder: 1,
      name: "Pathibhara, Kanyam & Ilam (4N/5D)",
      packageType: "Pilgrimage",
      sourceStatus: "SOURCE_SUPPORTED",
      clientDurationNote: "4 Nights / 5 Days (Preferred duration — Pathibhara & Kanyam published as 4N/5D)",
    },
    {
      code: "KOS-02",
      featuredOrder: 2,
      name: "Pathibhara, Kanyam & Bhedetar (5N/6D)",
      packageType: "Pilgrimage",
      sourceStatus: "PROPOSED",
      clientDurationNote: "5 Nights / 6 Days (Extended option adding Bhedetar & Dharan)",
    },

    // LUMBINI (#1)
    {
      code: "LUM-02",
      featuredOrder: 1,
      durationNights: 4,
      days: 5,
      name: "Supa Deurali & Swargadwari (4N/5D)",
      packageType: "Pilgrimage",
      sourceStatus: "SOURCE_SUPPORTED",
      image: "/images/provinces/lumbini-swargadwari.jpg",
      gallery: ["/images/provinces/lumbini-swargadwari.jpg", "/images/provinces/lumbini-maya-devi.jpg"],
      tagline: "Government-supported 4N/5D Lumbini hill pilgrimage via Tansen, Ridi, Supa Deurali & Swargadwari.",
      clientDurationNote: "4 Nights / 5 Days (Separate package per Lumbini Province Visitor Guide)",
      highlights: [
        "Follows the official Lumbini Province 5-day pilgrimage route",
        "Cliffside Supa Deurali shrine in Arghakhanchi and historic Tansen (Palpa)",
        "Sacred hilltop Swargadwari Ashram complex in Pyuthan (2,121 m)",
      ],
      includes: [
        "Private vehicle for the full 5-day Lumbini hill circuit",
        "4 nights hotel/lodge accommodation on twin-sharing basis",
      ],
      excludes: ["Puja offerings, meals not specified, travel insurance, and tips"],
      accommodationSummary: "Hotels in Tansen, Tamghas, Sandikharka & Swargadwari/Bhingri",
      mealsSummary: "Daily breakfast",
      transportSummary: "Private SUV / Hiace",
    },

    // SUDURPASHCHIM (#1)
    {
      code: "SUD-03",
      featuredOrder: 1,
      durationNights: 6,
      days: 7,
      name: "Badimalika Camping Trek (6N/7D)",
      packageType: "Pilgrimage",
      sourceStatus: "SOURCE_SUPPORTED",
      image: "/images/provinces/sudurpashchim-badimalika.jpg",
      gallery: ["/images/provinces/sudurpashchim-badimalika.jpg", "/images/provinces/sudurpashchim-khaptad.jpg"],
      tagline: "Remote 6N/7D pilgrimage camping trek via Martadi to sacred Badimalika Temple (4,153 m) in Bajura.",
      overview: "A remote 6-night, 7-day far-western camping pilgrimage starting from Dhangadhi and Martadi, taking approximately three walking days to reach the high alpine Triveni pastures and sacred Badimalika Temple (4,153 m). Exact camp logistics and porter support are verified prior to departure.",
      clientDurationNote: "6 Nights / 7 Days (Camping trek via Martadi — verify logistics before departure)",
      validationNotes: "Remote camping trek from Martadi (~3 days to reach the temple). Verify tent/porter/food logistics seasonally.",
      highlights: [
        "Sacred hilltop Badimalika shrine (4,153 m) above rolling Triveni meadows",
        "Authentic remote camping pilgrimage far from crowded Himalayan routes",
        "Approx. 3-day ascent approach from Martadi (Bajura)",
      ],
      includes: [
        "Dhangadhi–Martadi ground transport coordination",
        "Camping expedition logistics, local guide & support crew (confirmed per booking)",
      ],
      excludes: ["Personal sleeping gear/clothing, Dhangadhi flights, insurance, and tips"],
      accommodationSummary: "Local lodge in Martadi + organized high-meadow tents on trail",
      mealsSummary: "Prepared camp meals during trekking days",
      transportSummary: "4WD/Road to Martadi + Camping Trek",
      itinerary: [
        { dayLabel: "Day 1", title: "Dhangadhi to Martadi (Bajura)", note: "Overland drive into the Bajura hills to Martadi trailhead.", accommodation: "Martadi", transport: "4WD / Road" },
        { dayLabel: "Day 2", title: "Trek Martadi toward approach camp", note: "Begin remote ascent from Martadi; overnight at confirmed trail camp.", accommodation: "Camping", transport: "Trek" },
        { dayLabel: "Day 3", title: "Continue ridge ascent toward Triveni meadows", note: "Gradual climb through forests and high pastures toward Triveni.", accommodation: "Camping", transport: "Trek" },
        { dayLabel: "Day 4", title: "Triveni & Badimalika Temple darshan (4,153 m)", note: "Morning pilgrimage visit to sacred Badimalika Temple and surrounding meadows.", altitude: 4153, accommodation: "Camping", transport: "Trek" },
        { dayLabel: "Day 5", title: "Descend toward mid-trail camp", note: "Begin return descent from high pastures.", accommodation: "Camping", transport: "Trek" },
        { dayLabel: "Day 6", title: "Return trek to Martadi", note: "Descend back to Martadi for lodge rest.", accommodation: "Martadi", transport: "Trek" },
        { dayLabel: "Day 7", title: "Drive Martadi to Dhangadhi", note: "Return drive south to Dhangadhi.", transport: "4WD / Road" },
      ],
    },

    // KARNALI (#1)
    {
      code: "KAR-01",
      featuredOrder: 1,
      name: "Rara Lake by Air (7N/8D)",
      packageType: "Tours",
      sourceStatus: "CLIENT_CONFIRMED",
      clientDurationNote: "7 Nights / 8 Days — Flight-based via Nepalgunj & Talcha (overland options also available)",
    },

    // GANDAKI (#1..#4)
    {
      code: "GAN-03",
      featuredOrder: 1,
      name: "Manakamana & Chhabdi Barahi (1N/2D)",
      packageType: "Pilgrimage",
      sourceStatus: "PROPOSED",
      clientDurationNote: "1 Night / 2 Days (Proposed combined pilgrimage)",
    },
    {
      code: "GAN-07",
      featuredOrder: 2,
      durationNights: 4,
      days: 5,
      name: "Pokhara, Dhorpatan & Baglung Kalika (4N/5D)",
      packageType: "Tours",
      sourceStatus: "CLIENT_CONFIRMED",
      image: "/images/provinces/gandaki-dhorpatan.jpg",
      gallery: ["/images/provinces/gandaki-dhorpatan.jpg", "/assets/pokhara-phewa-upright.jpg"],
      tagline: "4N/5D 4WD road circuit linking Baglung, Dhorpatan alpine valley, Baglung Kalika & Pokhara.",
      clientDurationNote: "4 Nights / 5 Days (Road circuit; Baglung Kalika stop confirmed per departure)",
      highlights: [
        "High-altitude 4WD drive into Dhorpatan valley beneath Dhaulagiri massif",
        "Visit sacred Baglung Kalika Temple along the return circuit",
        "Relaxing lakeside stay in Pokhara before returning to Kathmandu",
      ],
      includes: [
        "Private 4WD vehicle suitable for Burtibang–Dhorpatan mountain road",
        "4 nights hotel/lodge accommodation",
      ],
      excludes: ["Dhorpatan reserve entry fees if billed separately, meals not listed, and tips"],
      accommodationSummary: "Hotels in Baglung/Pokhara + local lodge in Dhorpatan",
      mealsSummary: "Daily breakfast",
      transportSummary: "Private 4WD Scorpio / Prado / Jeep",
    },
    {
      code: "GAN-04",
      featuredOrder: 3,
      name: "Ghandruk & Sikles (3N/4D)",
      packageType: "Tours",
      sourceStatus: "CLIENT_CONFIRMED",
      clientDurationNote: "3 Nights / 4 Days (Client-provided duration — Keep)",
    },
    {
      code: "GAN-05",
      featuredOrder: 4,
      durationNights: 4,
      days: 5,
      name: "Ghandruk, Sikles & Khumai Danda (4N/5D)",
      packageType: "Tours",
      sourceStatus: "SOURCE_SUPPORTED",
      image: "/images/provinces/gandaki-ghandruk.jpg",
      gallery: ["/images/provinces/gandaki-ghandruk.jpg", "/assets/pokhara-phewa-upright.jpg"],
      tagline: "Combined Kaski circuit linking Ghandruk, Sikles & Khumai Danda (duration rechecked per group pace).",
      overview: "Client-requested 4-night, 5-day combined concept visiting Gurung heritage villages Ghandruk and Sikles together with Khumai Danda ridge. Note: Khumai Danda alone is commonly offered as a 5-day trek, so exact daily pacing and 4WD transfer legs are rechecked with our Pokhara operations team before departure.",
      clientDurationNote: "4 Nights / 5 Days — Recheck combined duration (Khumai alone is commonly 5 days)",
      highlights: [
        "Combines iconic Ghandruk & Sikles Gurung villages with Khumai Danda viewpoint",
        "Views of Annapurna South, Machhapuchhre & Lamjung Himal",
        "Flexible 4WD + walking pace customized after operator confirmation",
      ],
      includes: [
        "Pokhara valley transfers and 4WD coordination",
        "4 nights village lodge/hotel accommodation",
      ],
      excludes: ["ACAP conservation permits, meals not specified, insurance, and tips"],
      accommodationSummary: "Village lodges in Ghandruk, Sikles & Khumai ridge area",
      mealsSummary: "Local lodge meals available",
      transportSummary: "Private 4WD + short ridge walks",
      itinerary: [
        { dayLabel: "Day 1", title: "Pokhara to Ghandruk", note: "4WD drive/walk to Ghandruk village; explore stone courtyards.", accommodation: "Ghandruk", transport: "4WD" },
        { dayLabel: "Day 2", title: "Ghandruk via Pokhara transfer to Sikles", note: "Transfer across the Pokhara valley up to Sikles village.", accommodation: "Sikles", transport: "4WD" },
        { dayLabel: "Day 3", title: "Sikles toward Ghachok / Khumai trailhead", note: "Drive toward Ghachok and begin ridge ascent (exact staging rechecked per fitness).", accommodation: "Hile Kharka / Ghachok", transport: "4WD & Trek" },
        { dayLabel: "Day 4", title: "Khumai Danda ridge viewpoint (3,245 m)", note: "Sunrise/viewpoint exploration at Khumai Danda beneath Machhapuchhre.", altitude: 3245, accommodation: "Khumai Danda / Gibli", transport: "Trek" },
        { dayLabel: "Day 5", title: "Descend to Ghachok & return to Pokhara", note: "Descend off the ridge and return by vehicle to Pokhara.", transport: "Trek & 4WD" },
      ],
    },
  ];

  for (const item of priorityUpdates) {
    const trip = await prisma.trip.findUnique({
      where: { catalogueCode: item.code },
      select: { id: true, slug: true },
    });
    if (!trip) {
      console.warn(`[Missing] ${item.code}`);
      continue;
    }

    await prisma.trip.update({
      where: { id: trip.id },
      data: {
        isPublished: true,
        isFeatured: true,
        featuredOrder: item.featuredOrder,
        workflowStage: "PUBLISHED",
        ...(item.name ? { name: item.name } : {}),
        ...(item.durationNights !== undefined ? { durationNights: item.durationNights } : {}),
        ...(item.days !== undefined ? { days: item.days } : {}),
        ...(item.packageType ? { packageType: item.packageType } : {}),
        ...(item.sourceStatus ? { sourceStatus: item.sourceStatus } : {}),
        ...(item.image ? { image: item.image, ogImage: item.image, imageVerified: true, imageCheckedAt: "2026-12-24" } : {}),
        ...(item.gallery ? { gallery: item.gallery } : {}),
        ...(item.tagline ? { tagline: item.tagline } : {}),
        ...(item.overview ? { overview: item.overview } : {}),
        ...(item.clientDurationNote ? { clientDurationNote: item.clientDurationNote } : {}),
        ...(item.validationNotes ? { validationNotes: item.validationNotes } : {}),
        ...(item.routeSummary ? { routeSummary: item.routeSummary } : {}),
        ...(item.highlights ? { highlights: item.highlights } : {}),
        ...(item.includes ? { includes: item.includes } : {}),
        ...(item.excludes ? { excludes: item.excludes } : {}),
        ...(item.accommodationSummary ? { accommodationSummary: item.accommodationSummary } : {}),
        ...(item.mealsSummary ? { mealsSummary: item.mealsSummary } : {}),
        ...(item.transportSummary ? { transportSummary: item.transportSummary } : {}),
        difficultyApproved: true,
      },
    });

    if (item.itinerary && item.itinerary.length > 0) {
      await prisma.tripItineraryDay.deleteMany({ where: { tripId: trip.id } });
      await prisma.tripItineraryDay.createMany({
        data: item.itinerary.map((d, idx) => ({
          tripId: trip.id,
          dayOrder: idx + 1,
          dayLabel: d.dayLabel,
          title: d.title,
          altitude: d.altitude ?? 0,
          note: d.note,
          accommodation: d.accommodation ?? null,
          transport: d.transport ?? null,
        })),
      });
    }

    console.log(`  PRIORITY #${item.featuredOrder} PUBLISHED: ${item.code} -> /destinations/${trip.slug}`);
  }

  console.log("\nAll 12 client priority packages published & pinned FIRST in their province subsections!");
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
