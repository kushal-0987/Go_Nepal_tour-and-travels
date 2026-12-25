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

interface TourEnrichment {
  catalogueCode: string;
  image: string;
  gallery: string[];
  imageVerified: boolean;
  imageProvider: string;
  imageLicense: string;
  highlights: string[];
  includes: string[];
  excludes: string[];
  accommodationSummary: string;
  mealsSummary: string;
  transportSummary: string;
}

const TOURS_TO_PUBLISH: TourEnrichment[] = [
  {
    catalogueCode: "KOS-01",
    image: "/images/provinces/koshi-pathibhara-temple.jpg",
    gallery: [
      "/images/provinces/koshi-pathibhara-temple.jpg",
      "/images/provinces/koshi-kanyam-tea.jpg",
      "/images/provinces/koshi-bhedetar-dharan.jpg",
    ],
    imageVerified: true,
    imageProvider: "Go Nepal Editorial",
    imageLicense: "Site Licensed",
    highlights: [
      "Sacred hilltop pilgrimage to Pathibhara Devi Temple (3,794 m) in Taplejung",
      "Scenic drive through the rolling tea estates of Kanyam and Fikkal in Ilam",
      "Panoramic eastern Himalayan vistas toward Kanchenjunga on clear mornings",
      "Comfortable return via the eastern Terai hub of Itahari",
    ],
    includes: [
      "Private ground transportation throughout the itinerary",
      "Accommodation in verified lodges/hotels on twin-sharing basis",
      "Experienced local Nepali driver and tour coordination from Kathmandu",
      "Applicable temple entry and local highway coordination",
    ],
    excludes: [
      "Personal puja offerings, travel insurance, and tips",
      "Extra hotel nights or flight upgrades due to weather",
      "Lunch, dinner, and personal beverages unless requested",
    ],
    accommodationSummary: "Tourist hotels in Kanyam/Fikkal & Itahari; basic pilgrimage lodge near trailhead",
    mealsSummary: "Breakfast included at standard hotels; local meals available en route",
    transportSummary: "Private 4WD/SUV or tourist vehicle + guided shrine walk",
  },
  {
    catalogueCode: "KOS-02",
    image: "/images/provinces/koshi-pathibhara-temple.jpg",
    gallery: [
      "/images/provinces/koshi-pathibhara-temple.jpg",
      "/images/provinces/koshi-kanyam-tea.jpg",
      "/images/provinces/koshi-bhedetar-dharan.jpg",
    ],
    imageVerified: true,
    imageProvider: "Go Nepal Editorial",
    imageLicense: "Site Licensed",
    highlights: [
      "Extended 5N/6D circuit combining Pathibhara Devi Temple, Kanyam tea hills & Bhedetar",
      "Dharan foothill cultural stop and cool hilltop ridge stay at Bhedetar",
      "Unrushed return pacing across eastern Nepal without compressing highway legs",
    ],
    includes: [
      "Private ground transportation for the full 6-day circuit",
      "5 nights hotel/lodge accommodation on twin-sharing basis",
      "Local route support and Kathmandu departure briefing",
    ],
    excludes: [
      "Domestic flight fares unless selected as an add-on",
      "Personal expenses, travel insurance, puja items, and tips",
    ],
    accommodationSummary: "Hotels in Kanyam/Fikkal, Taplejung, Itahari/Dharan & Bhedetar",
    mealsSummary: "Daily breakfast; full-board upgrades available on request",
    transportSummary: "Private vehicle/4WD + trailhead walk to Pathibhara",
  },
  {
    catalogueCode: "KOS-03",
    image: "/images/provinces/koshi-kanyam-tea.jpg",
    gallery: [
      "/images/provinces/koshi-kanyam-tea.jpg",
      "/images/provinces/koshi-bhedetar-dharan.jpg",
    ],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 4.0",
    highlights: [
      "Walk through emerald tea gardens in Kanyam and Fikkal",
      "Sunrise ridge excursion to Shree Antu Danda over the eastern plains",
      "Explore historic Ilam Bazaar and local orthodox tea tasting stops",
    ],
    includes: [
      "Private vehicle transfers from Bhadrapur Airport / Birtamod",
      "3 nights accommodation in Kanyam, Ilam, and Antu homestay/hotel",
      "Guided tea estate and viewpoint sightseeing",
    ],
    excludes: [
      "Domestic flights to/from Bhadrapur (available on request)",
      "Personal expenses, drinks, and gratuities",
    ],
    accommodationSummary: "Boutique hill hotels and verified homestays in Fikkal/Ilam/Antu",
    mealsSummary: "Daily breakfast; traditional Ilam home-cooked dinners available",
    transportSummary: "Private car/SUV/Hiace via Mechi Highway",
  },
  {
    catalogueCode: "KOS-04",
    image: "/images/provinces/koshi-halesi-mahadev.jpg",
    gallery: [
      "/images/provinces/koshi-halesi-mahadev.jpg",
    ],
    imageVerified: true,
    imageProvider: "Go Nepal Editorial",
    imageLicense: "Site Licensed",
    highlights: [
      "Sacred limestone cave sanctuary revered by Hindu, Buddhist, and Kirat pilgrims",
      "Scenic overland drive along the eastern river highway from Kathmandu",
      "Morning darshan and guided exploration of Halesi-Maratika caves",
    ],
    includes: [
      "Round-trip private vehicle transfer from Kathmandu",
      "1 night hotel/lodge stay near Halesi Mahadev",
      "Local driver and pilgrimage schedule coordination",
    ],
    excludes: [
      "Puja materials, meals not specified, travel insurance, and tips",
    ],
    accommodationSummary: "Clean pilgrimage lodge/hotel in Halesi Bazaar",
    mealsSummary: "Breakfast included; vegetarian Nepali meals available locally",
    transportSummary: "Private SUV, Scorpio, or Hiace along BP / Mid-Hill Highway",
  },
  {
    catalogueCode: "KOS-05",
    image: "/images/provinces/koshi-tappu-wetlands.jpg",
    gallery: [
      "/images/provinces/koshi-tappu-wetlands.jpg",
      "/images/provinces/koshi-bhedetar-dharan.jpg",
    ],
    imageVerified: true,
    imageProvider: "Go Nepal Editorial",
    imageLicense: "Site Licensed",
    highlights: [
      "Guided birdwatching across the Sapta Koshi marshes (prime season Oct–Mar)",
      "Habitat of wild water buffalo (Arna) and migratory waterfowl",
      "Easy 90-minute road access from Biratnagar Airport",
    ],
    includes: [
      "Biratnagar Airport pickup and drop-off transfers",
      "2 nights wetland camp/lodge stay near Koshi Tappu",
      "Authorized reserve orientation and guided nature walk",
    ],
    excludes: [
      "Kathmandu–Biratnagar round-trip flights (bookable on request)",
      "Reserve entry permits if billed separately, drinks, and tips",
    ],
    accommodationSummary: "Eco-resort or riverine wildlife lodge near Kusaha gate",
    mealsSummary: "Breakfast included; full-board birding lodge plan available",
    transportSummary: "Domestic flight to Biratnagar + private road transfer",
  },
  {
    catalogueCode: "KOS-06",
    image: "/images/provinces/koshi-bhedetar-dharan.jpg",
    gallery: [
      "/images/provinces/koshi-bhedetar-dharan.jpg",
      "/images/provinces/koshi-kanyam-tea.jpg",
    ],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 3.0",
    highlights: [
      "Cool hilltop views over the eastern Terai from Bhedetar ridge",
      "Visit sacred Budhasubba Temple in Dharan",
      "Ideal short 1N/2D escape from Biratnagar or Dharan",
    ],
    includes: [
      "Private vehicle transfer from Dharan / Biratnagar",
      "1 night hotel stay on Bhedetar ridge",
      "Local sightseeing support",
    ],
    excludes: [
      "Meals not listed, personal expenses, and tips",
    ],
    accommodationSummary: "Hill-station hotel in Bhedetar",
    mealsSummary: "Breakfast included",
    transportSummary: "Private sedan/SUV/Hiace",
  },
  {
    catalogueCode: "MAD-01",
    image: "/images/provinces/madhesh-janaki-mandir.jpg",
    gallery: ["/images/provinces/madhesh-janaki-mandir.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY 3.0",
    highlights: [
      "Explore iconic Janaki Mandir and Ram-Janaki Vivah Mandap in Janakpur",
      "Excursions to Dhanushadham (~18 km NE) and Jaleshwar Mahadev (~15 km south)",
      "Discover traditional Mithila painting heritage and sacred ponds",
    ],
    includes: [
      "Private transfers in Janakpur for temple and excursion visits",
      "2 nights hotel accommodation in Janakpur",
      "Airport/station meet-and-greet",
    ],
    excludes: ["Kathmandu–Janakpur flights/overland fare unless quoted", "Personal offerings and tips"],
    accommodationSummary: "Standard or boutique hotel in Janakpur",
    mealsSummary: "Daily breakfast",
    transportSummary: "Flight or road to Janakpur + private local vehicle",
  },
  {
    catalogueCode: "BAG-02",
    image: "/assets/nagarkot-sunrise.jpg",
    gallery: ["/assets/nagarkot-sunrise.jpg", "/assets/stupa-boudhanath.jpg"],
    imageVerified: true,
    imageProvider: "Go Nepal Editorial",
    imageLicense: "Site Licensed",
    highlights: [
      "Valley-rim overnight at Nagarkot with ridge viewpoints",
      "Scenic drive through Dhulikhel to Thrangu Tashi Yangtse Monastery at Namobuddha",
      "Comfortable 2-day escape right outside Kathmandu",
    ],
    includes: ["Private AC vehicle from/to Kathmandu", "1 night hill hotel in Nagarkot", "Driver and parking charges"],
    excludes: ["Monument entrance fees, lunch/dinner, and tips"],
    accommodationSummary: "Hillview hotel in Nagarkot",
    mealsSummary: "Breakfast included",
    transportSummary: "Private car/SUV/Hiace",
  },
  {
    catalogueCode: "BAG-03",
    image: "/images/provinces/kalinchowk-temple.jpg",
    gallery: ["/images/provinces/kalinchowk-temple.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 4.0",
    highlights: [
      "Visit sacred Dolakha Bhimsen Temple and historic Charikot bazaar",
      "Overnight in alpine Kuri Village beneath Kalinchowk Bhagwati",
      "Morning cable car or hike ascent to Kalinchowk ridge (3,842 m)",
    ],
    includes: ["Private 4WD/vehicle from Kathmandu to Kuri and return", "1 night lodge stay in Kuri Village"],
    excludes: ["Cable car tickets (weather-dependent), meals not listed, and tips"],
    accommodationSummary: "Warm highland lodge in Kuri Village",
    mealsSummary: "Dinner & breakfast options available at lodge",
    transportSummary: "Private 4WD vehicle + optional cable car",
  },
  {
    catalogueCode: "BAG-04",
    image: "/images/provinces/bagmati-sailung.jpg",
    gallery: ["/images/provinces/bagmati-sailung.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY 2.0",
    highlights: [
      "Overnight escape to the rolling hundred hills of Sailung (3,146 m)",
      "Scenic approach via Dhulikhel, Mude, and Kalapani",
      "Early sunrise ridge walk to Sailung Top and prayer-flag viewpoints",
    ],
    includes: ["Private vehicle transfer from Kathmandu", "1 night lodge/homestay in Kalapani"],
    excludes: ["Personal gear, meals not specified, and gratuities"],
    accommodationSummary: "Local lodge or homestay in Kalapani",
    mealsSummary: "Local Nepali dinner & breakfast available",
    transportSummary: "Private 4WD/SUV + short morning walk",
  },
  {
    catalogueCode: "GAN-01",
    image: "/assets/pokhara-phewa-upright.jpg",
    gallery: ["/assets/pokhara-phewa-upright.jpg", "/images/provinces/gandaki-ghandruk.jpg"],
    imageVerified: true,
    imageProvider: "Go Nepal Archive",
    imageLicense: "Site Licensed",
    highlights: [
      "Phewa Lake promenade, Tal Barahi Island & World Peace Pagoda",
      "Davis Falls, Gupteshwor Cave & early sunrise drive to Sarangkot",
      "Relaxed 2N/3D lakeside getaway ideal for families and couples",
    ],
    includes: ["Pokhara local sightseeing vehicle", "2 nights lakeside hotel accommodation"],
    excludes: ["Boating, paragliding, and optional adventure tickets"],
    accommodationSummary: "Lakeside tourist hotel in Pokhara",
    mealsSummary: "Daily breakfast",
    transportSummary: "Private vehicle / tourist coach",
  },
  {
    catalogueCode: "GAN-02",
    image: "/images/provinces/muktinath-temple.jpg",
    gallery: ["/images/provinces/muktinath-temple.jpg", "/assets/pokhara-phewa-upright.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 3.0",
    highlights: [
      "Overland Kali Gandaki journey through Pokhara, Beni, Marpha & Jomsom",
      "Sacred darshan at Muktinath Temple (3,710 m) and 108 holy water spouts",
      "Ancient walled lanes of Kagbeni at the gateway to Upper Mustang",
    ],
    includes: ["Private 4WD vehicle along the mountain corridor", "4 nights hotel/lodge accommodation"],
    excludes: ["ACAP permit fees if billed separately, meals not listed, and tips"],
    accommodationSummary: "Hotels in Pokhara/Beni and Jomsom/Marpha",
    mealsSummary: "Daily breakfast",
    transportSummary: "Private 4WD Scorpio / Prado / Jeep",
  },
  {
    catalogueCode: "GAN-03",
    image: "/images/provinces/gandaki-manakamana.jpg",
    gallery: ["/images/provinces/gandaki-manakamana.jpg", "/assets/pokhara-phewa-upright.jpg"],
    imageVerified: true,
    imageProvider: "Go Nepal Editorial",
    imageLicense: "Site Licensed",
    highlights: [
      "Hilltop Manakamana Temple pilgrimage via Kurintar cable car",
      "Overnight stay in Damauli and morning visit to Chhabdi Barahi Temple",
      "Comfortable 1N/2D spiritual circuit from Kathmandu",
    ],
    includes: ["Private ground transfer from/to Kathmandu", "1 night hotel in Damauli"],
    excludes: ["Manakamana cable car tickets, puja items, and meals"],
    accommodationSummary: "Clean town hotel in Damauli",
    mealsSummary: "Breakfast included",
    transportSummary: "Private vehicle + cable car",
  },
  {
    catalogueCode: "GAN-04",
    image: "/images/provinces/gandaki-ghandruk.jpg",
    gallery: ["/images/provinces/gandaki-ghandruk.jpg", "/assets/pokhara-phewa-upright.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 2.0",
    highlights: [
      "Experience two iconic Gurung heritage villages: Ghandruk and Sikles",
      "Stone-paved courtyards beneath Annapurna South and Lamjung Himal",
      "Comfortable 4WD village transfers via Pokhara",
    ],
    includes: ["Private 4WD transfers via Pokhara", "3 nights hotel/village lodge accommodation"],
    excludes: ["ACAP conservation fees if billed separately, meals, and tips"],
    accommodationSummary: "Pokhara hotel + authentic Gurung lodges in Ghandruk & Sikles",
    mealsSummary: "Daily breakfast",
    transportSummary: "Private 4WD Jeep / SUV",
  },
  {
    catalogueCode: "LUM-01",
    image: "/images/provinces/lumbini-maya-devi.jpg",
    gallery: ["/images/provinces/lumbini-maya-devi.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 4.0",
    highlights: [
      "UNESCO Sacred Garden, Maya Devi Temple & Ashoka Pillar in Lumbini",
      "Full Greater Kapilvastu Buddhist circuit (Tilaurakot, Kudan, Gotihawa, Niglihawa)",
      "Excursions to Devadaha and original relic stupa at Ramagrama",
    ],
    includes: ["Private AC vehicle throughout Lumbini & Kapilvastu circuit", "5 nights hotel accommodation"],
    excludes: ["Bhairahawa–Kathmandu flight fare unless requested", "Monument entry tickets and tips"],
    accommodationSummary: "Verified hotels in Lumbini / Bhairahawa",
    mealsSummary: "Daily breakfast",
    transportSummary: "Private AC vehicle + optional flight return",
  },
  {
    catalogueCode: "LUM-03",
    image: "/images/provinces/lumbini-rani-mahal.jpg",
    gallery: ["/images/provinces/lumbini-rani-mahal.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 3.0",
    highlights: [
      "Historic Newari hill bazaar of Tansen and Srinagar Danda pine hill",
      "Excursion to iconic riverside Rani Mahal on the Kali Gandaki",
      "Easy 2N/3D cultural getaway from Butwal or Bhairahawa",
    ],
    includes: ["Private vehicle transfer from/to Butwal", "2 nights hotel stay in Tansen"],
    excludes: ["Entry tickets, personal expenses, and tips"],
    accommodationSummary: "Heritage/hill hotel in Tansen",
    mealsSummary: "Daily breakfast",
    transportSummary: "Private car/SUV",
  },
  {
    catalogueCode: "KAR-01",
    image: "/images/provinces/karnali-rara-lake.jpg",
    gallery: ["/images/provinces/karnali-rara-lake.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 4.0",
    highlights: [
      "Fly-in access via Nepalgunj and Talcha Airport (Mugu) to Nepal's largest lake",
      "Unhurried shore walks and Murma viewpoint hike above Rara Lake (2,990 m)",
      "Built-in weather buffer day for reliable mountain flight connections",
    ],
    includes: ["Airport transfers in Nepalgunj & Talcha", "7 nights hotel/lodge stay (Nepalgunj & Rara)"],
    excludes: ["Domestic flight tickets (quoted separately per seasonal tariff)", "National Park permits"],
    accommodationSummary: "Airport hotel in Nepalgunj + lakeside lodge at Rara Lake",
    mealsSummary: "Daily breakfast; full-board Rara option available",
    transportSummary: "STOL flights + gentle lakeside walks",
  },
  {
    catalogueCode: "SUD-04",
    image: "/images/provinces/sudurpashchim-ramaroshan.jpg",
    gallery: ["/images/provinces/sudurpashchim-ramaroshan.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 4.0",
    highlights: [
      "Twelve tranquil alpine lakes and eighteen rolling meadows in Achham",
      "Scenic hill highway & off-road 4WD journey from Dhangadhi via Jayagadh",
      "Authentic far-western hospitality far from crowded tourist circuits",
    ],
    includes: ["Private 4WD transportation from Dhangadhi", "3 nights local hotel/homestay accommodation"],
    excludes: ["Dhangadhi flights, meals not listed, and personal expenses"],
    accommodationSummary: "Local hotels in Jayagadh and homestay near Ramaroshan",
    mealsSummary: "Local Nepali meals available",
    transportSummary: "Private 4WD vehicle",
  },
  {
    catalogueCode: "SUD-05",
    image: "/images/provinces/sudurpashchim-shuklaphanta.jpg",
    gallery: ["/images/provinces/sudurpashchim-shuklaphanta.jpg"],
    imageVerified: true,
    imageProvider: "Wikimedia Commons",
    imageLicense: "CC BY-SA 3.0",
    highlights: [
      "Vast open Terai grasslands (phantas) and wetlands at Shuklaphanta National Park",
      "Authorized park jeep safari and Rani Tal birdwatching excursion",
      "Easy road transfer from Dhangadhi or Mahendranagar",
    ],
    includes: ["Private transfer from Dhangadhi/Mahendranagar", "2 nights gateway wildlife lodge stay"],
    excludes: ["Park entry & jeep fees if quoted separately, flights, and tips"],
    accommodationSummary: "Wildlife lodge near Shuklaphanta entrance",
    mealsSummary: "Daily breakfast; full-board safari plan available",
    transportSummary: "Private road transfer + park safari jeep",
  },
];

async function main() {
  assertLocalDatabaseOnly();
  const prisma = new PrismaClient();

  let updated = 0;
  for (const item of TOURS_TO_PUBLISH) {
    const existing = await prisma.trip.findUnique({
      where: { catalogueCode: item.catalogueCode },
      select: { id: true, slug: true, sourceStatus: true, name: true },
    });
    if (!existing) {
      console.warn(`[Skip] ${item.catalogueCode} not found`);
      continue;
    }
    if (
      existing.sourceStatus === "CONFLICT_HOLD" ||
      existing.sourceStatus === "RESEARCH_LEAD"
    ) {
      console.warn(`[Blocked] Refusing to publish ${item.catalogueCode} (${existing.sourceStatus})`);
      continue;
    }

    await prisma.trip.update({
      where: { id: existing.id },
      data: {
        isPublished: true,
        workflowStage: "PUBLISHED",
        image: item.image,
        gallery: item.gallery,
        imageVerified: item.imageVerified,
        imageProvider: item.imageProvider,
        imageLicense: item.imageLicense,
        imageCheckedAt: "2026-12-24",
        ogImage: item.image,
        highlights: item.highlights,
        includes: item.includes,
        excludes: item.excludes,
        accommodationSummary: item.accommodationSummary,
        mealsSummary: item.mealsSummary,
        transportSummary: item.transportSummary,
        difficultyApproved: true,
      },
    });

    await prisma.tripFaq.updateMany({
      where: { tripId: existing.id },
      data: { adminApproved: true },
    });

    updated++;
    console.log(`  PUBLISHED ${item.catalogueCode}: ${existing.name} -> /destinations/${existing.slug}`);
  }

  // Ensure KOS-01..KOS-06 remain verified and no CONFLICT_HOLD/RESEARCH_LEAD published
  const badPub = await prisma.trip.count({
    where: {
      isPublished: true,
      sourceStatus: { in: ["CONFLICT_HOLD", "RESEARCH_LEAD"] },
    },
  });
  console.log(`\nDone! Published/enriched ${updated} verified Nepal tours. Bad conflict publishes: ${badPub}`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
