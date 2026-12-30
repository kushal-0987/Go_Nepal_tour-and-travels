import {
  DepartureStatus,
  PackageSourceStatus,
  PackageWorkflowStage,
  PrismaClient,
  ProvinceRelationType,
  RouteSegmentMode,
} from "@prisma/client";

function assertDatabaseSafety() {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) throw new Error("DATABASE_URL is not set.");
  const parsed = new URL(rawUrl);
  const host = parsed.hostname.toLowerCase();
  const dbName = parsed.pathname.replace(/^\//, "");
  if (host !== "localhost" && host !== "127.0.0.1") {
    throw new Error(`SAFETY BLOCK: Non-local host "${host}".`);
  }
  if (
    dbName !== "go_nepal_expedition" &&
    !(process.env.ALLOW_PROD_SEED === "1" && dbName === "gonepal_db")
  ) {
    throw new Error(
      `SAFETY BLOCK: Unexpected database "${dbName}". Expected "go_nepal_expedition" (or set ALLOW_PROD_SEED=1 for "gonepal_db").`,
    );
  }
  console.log(`[Safety OK] host=${host} db=${dbName}`);
}

const prisma = new PrismaClient();

interface SeedStop {
  name: string;
  district: string;
  provinceSlug: string;
  lat: number;
  lon: number;
  elevationM?: number;
  mode: RouteSegmentMode;
  isStart?: boolean;
  isEnd?: boolean;
  isOvernight?: boolean;
  stayNote?: string;
}

interface SeedDay {
  dayOrder: number;
  dayLabel: string;
  title: string;
  altitude: number;
  note: string;
  accommodation?: string;
  transport?: string;
}

interface SeedTour {
  slug: string;
  name: string;
  catalogueCode: string;
  packageType: "Tours" | "Treks";
  categories: string[];
  region: string | null;
  area: string;
  primaryProvinceSlug: "sudurpashchim" | "karnali";
  secondaryProvinceSlugs: string[];
  image: string;
  gallery: string[];
  days: number;
  durationNights: number;
  maxAltitude: number;
  altitudeApplies: boolean;
  difficulty: string;
  groupMax: number;
  seasonMonths: number[];
  startPoint: string;
  endPoint: string;
  tagline: string;
  overview: string;
  routeSummary: string;
  highlights: string[];
  includes: string[];
  excludes: string[];
  accommodationSummary: string;
  mealsSummary: string;
  transportSummary: string;
  validationNotes: string;
  metaTitle: string;
  metaDescription: string;
  stops: SeedStop[];
  itinerary: SeedDay[];
  departures: { startDate: string; endDate: string; notes: string }[];
  faqs: { question: string; answer: string }[];
}

const STANDARD_EXCLUDES = [
  "Nepal entry visa fees & international airfare",
  "Comprehensive travel & high-altitude evacuation insurance",
  "Personal trekking gear & warm clothing",
  "Hot/cold beverages, snacks, Wi-Fi, charging & hot showers on remote trails",
  "Tips for guide, porter, and driver",
  "Extra nights or transport caused by domestic flight weather delays",
];

const TOURS: SeedTour[] = [
  // ── 1. KHAPTAD NATIONAL PARK TREK (SUDURPASCHIM) ──────────────────────────
  {
    slug: "khaptad-national-park-trek",
    name: "Khaptad National Park Trek (7N/8D)",
    catalogueCode: "SUD-06",
    packageType: "Treks",
    categories: ["treks", "tours", "nature"],
    region: "far-west",
    area: "Doti, Achham, Bajhang & Bajura, Sudurpaschim Province",
    primaryProvinceSlug: "sudurpashchim",
    secondaryProvinceSlugs: ["bagmati"],
    image: "/images/tours/khaptad-national-park-trek/khaptad-lake.jpg",
    gallery: ["/images/tours/khaptad-national-park-trek/khaptad-lake.jpg"],
    days: 8,
    durationNights: 7,
    maxAltitude: 3276,
    altitudeApplies: true,
    difficulty: "Moderate",
    groupMax: 12,
    seasonMonths: [3, 4, 5, 9, 10, 11],
    startPoint: "Kathmandu",
    endPoint: "Kathmandu",
    tagline:
      "8-day far-western wilderness and spiritual trek across the rolling alpine meadows (patans) and sacred lakes of Khaptad National Park.",
    overview:
      "An 8-day far-western wilderness and spiritual trek across the rolling high-altitude meadows (patans) of Khaptad National Park. Combine scenic flights to Dhangadhi, hill drives via Silgadhi and Jhigrana, rhododendron forest trails, and visits to the sacred Khaptad Baba Ashram, Triveni Confluence, and Khaptad Daha with panoramic views of the Api and Saipal Himalayan ranges.",
    routeSummary:
      "Kathmandu -> Dhangadhi (Flight) -> Silgadhi (Drive) -> Jhigrana (Drive) -> Bichpani -> Khaptad HQ & Triveni -> Jhigrana -> Dhangadhi -> Kathmandu",
    highlights: [
      "Walk across 22 expansive green alpine meadows (patans) above 3,000 m",
      "Visit the sacred Khaptad Baba Ashram, Triveni Temple, Nagdhunga & Khaptad Daha",
      "Panoramic views of the Api and Saipal Himalayan ranges on clear mornings",
      "Rich biodiversity: oak & rhododendron forests, musk deer, and 250+ bird species",
    ],
    includes: [
      "KTM–DHI–KTM domestic flights and airport transfers",
      "Dhangadhi–Silgadhi–Jhigrana return 4WD jeep transport",
      "Accommodation as listed (city hotels, lodges & park camp)",
      "Full-board meals (B/L/D) during the trek",
      "Licensed trekking guide & government taxes",
      "Khaptad National Park Entry Permit",
    ],
    excludes: [
      "Optional porter service (available on request)",
      ...STANDARD_EXCLUDES,
    ],
    accommodationSummary:
      "City hotels (Kathmandu, Dhangadhi), local lodge (Silgadhi), homestay/lodge (Jhigrana), basic park lodge or tented camp (Bichpani & Khaptad)",
    mealsSummary: "Full-board (B/L/D) on trek; breakfast in cities",
    transportSummary: "Domestic flights (KTM–DHI–KTM) + 4WD Jeep / local transport",
    validationNotes:
      "Khaptad National Park Entry Permit: Foreign NPR 3,000, SAARC NPR 1,500, Nepali NPR 100 (verify current fee at Jhigrana checkpost). Rates confirmed on request.",
    metaTitle: "Khaptad National Park Trek (8 Days) | Sudurpaschim — Go Nepal",
    metaDescription:
      "8-day Khaptad National Park Trek in Sudurpaschim Province via Dhangadhi, Silgadhi & Jhigrana. Explore rolling patans, Khaptad Daha, Triveni & Khaptad Baba Ashram.",
    stops: [
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isStart: true, isOvernight: true },
      { name: "Dhangadhi", district: "Kailali", provinceSlug: "sudurpashchim", lat: 28.6939, lon: 80.5831, elevationM: 109, mode: "FLIGHT", isOvernight: true },
      { name: "Silgadhi", district: "Doti", provinceSlug: "sudurpashchim", lat: 29.2667, lon: 80.9833, elevationM: 1330, mode: "ROAD", isOvernight: true },
      { name: "Jhigrana", district: "Doti", provinceSlug: "sudurpashchim", lat: 29.342, lon: 81.084, elevationM: 2250, mode: "ROAD", isOvernight: true },
      { name: "Bichpani", district: "Doti", provinceSlug: "sudurpashchim", lat: 29.376, lon: 81.119, elevationM: 2900, mode: "TREK", isOvernight: true },
      { name: "Khaptad HQ & Triveni", district: "Doti", provinceSlug: "sudurpashchim", lat: 29.3833, lon: 81.1667, elevationM: 3000, mode: "TREK", isOvernight: true },
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isEnd: true },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Arrival in Kathmandu & Trip Briefing", altitude: 1400, note: "Arrive in Kathmandu, meet your guide for the 5:00 PM pre-trip briefing and permit verification.", accommodation: "Hotel in Kathmandu", transport: "Private transfer" },
      { dayOrder: 2, dayLabel: "Day 2", title: "Fly Kathmandu to Dhangadhi & Drive to Silgadhi", altitude: 1330, note: "Morning flight to Dhangadhi (~1 hr), then scenic hill drive to Silgadhi, Doti (7–8 hrs).", accommodation: "Local lodge in Silgadhi", transport: "Flight & 4WD Jeep" },
      { dayOrder: 3, dayLabel: "Day 3", title: "Drive Silgadhi to Jhigrana & Trek to Bichpani", altitude: 2900, note: "Drive to Jhigrana (3–4 hrs, 2,250 m), register at park checkpost, and trek through rhododendron forest to Bichpani (3–4 hrs).", accommodation: "Basic lodge/camp at Bichpani", transport: "4WD Jeep & Trek" },
      { dayOrder: 4, dayLabel: "Day 4", title: "Trek Bichpani to Khaptad National Park HQ", altitude: 3000, note: "Trek across forested ridges onto the rolling Khaptad plateau (4–5 hrs).", accommodation: "Basic lodge/camp at Khaptad", transport: "Trek" },
      { dayOrder: 5, dayLabel: "Day 5", title: "Full-Day Exploration of Khaptad Plateau", altitude: 3276, note: "Visit Khaptad Baba Ashram, Triveni Confluence, Sahasra Linga, Khaptad Daha, and rolling meadows.", accommodation: "Basic lodge/camp at Khaptad", transport: "Trek" },
      { dayOrder: 6, dayLabel: "Day 6", title: "Trek Khaptad HQ to Jhigrana", altitude: 2250, note: "Descend through oak and rhododendron forests back to Jhigrana (5–6 hrs).", accommodation: "Local lodge/homestay in Jhigrana", transport: "Trek" },
      { dayOrder: 7, dayLabel: "Day 7", title: "Drive Jhigrana to Dhangadhi", altitude: 109, note: "Full-day scenic drive down through Silgadhi back to Dhangadhi (8–9 hrs).", accommodation: "Hotel in Dhangadhi", transport: "4WD Jeep" },
      { dayOrder: 8, dayLabel: "Day 8", title: "Fly Dhangadhi to Kathmandu", altitude: 1400, note: "Morning/afternoon return flight to Kathmandu (~1 hr) and hotel transfer.", accommodation: "Departure / own arrangement", transport: "Flight" },
    ],
    departures: [
      { startDate: "2027-03-18", endDate: "2027-03-25", notes: "Spring Wildflower Window — Open / On Request" },
      { startDate: "2027-04-15", endDate: "2027-04-22", notes: "Peak Rhododendron Season — Open / On Request" },
      { startDate: "2027-10-12", endDate: "2027-10-19", notes: "Autumn Clear Views Window — Open / On Request" },
    ],
    faqs: [
      { question: "What is the best time for the Khaptad National Park Trek?", answer: "Spring (March–May) for blooming rhododendrons and wildflowers across the patans, and Autumn (September–November) for crisp skies and Api/Saipal mountain views." },
      { question: "What permits are required for Khaptad?", answer: "A Khaptad National Park Entry Permit is required at Jhigrana checkpost (Foreign: NPR 3,000; SAARC: NPR 1,500; Nepali: NPR 100 — subject to park updates)." },
      { question: "How hard is the Khaptad trek?", answer: "It is rated Moderate, with daily walks of 3–6 hours and a plateau altitude around 3,000 m (max ~3,276 m)." },
    ],
  },

  // ── 2. SAIPAL HIMAL BASE CAMP TREK (SUDURPASCHIM) ─────────────────────────
  {
    slug: "saipal-himal-base-camp-trek",
    name: "Saipal Himal Base Camp Trek (15N/16D)",
    catalogueCode: "SUD-07",
    packageType: "Treks",
    categories: ["treks", "expeditions", "nature"],
    region: "far-west",
    area: "Bajhang District, Sudurpaschim Province",
    primaryProvinceSlug: "sudurpashchim",
    secondaryProvinceSlugs: ["bagmati"],
    image: "/images/tours/saipal-himal-base-camp-trek/saipal-base-camp.jpg",
    gallery: ["/images/tours/saipal-himal-base-camp-trek/saipal-base-camp.jpg"],
    days: 16,
    durationNights: 15,
    maxAltitude: 4800,
    altitudeApplies: true,
    difficulty: "Challenging / Strenuous (Remote Camping)",
    groupMax: 10,
    seasonMonths: [4, 5, 9, 10, 11],
    startPoint: "Kathmandu",
    endPoint: "Kathmandu",
    tagline:
      "16-day remote full-camping expedition along the Seti River valley of Bajhang to the base of Mount Saipal (7,031 m).",
    overview:
      "A 16-day remote, off-the-beaten-path expedition into the untouched Seti River valley of Bajhang to the base of Mount Saipal (7,031 m), the second-highest peak in western Nepal. Far from commercial teahouse crowds, this full-camping trek winds through traditional far-western villages, dense pine forests, yak pastures, and rugged glacial moraines.",
    routeSummary:
      "Kathmandu -> Dhangadhi (Flight) -> Chainpur -> Talkot -> Jima -> Dhuli -> Saipal Kharka -> Saipal Base Camp (4,200 m) -> Viewpoint (4,800 m) -> Return -> Dhangadhi -> Kathmandu",
    highlights: [
      "Stand beneath the towering 7,031 m glaciated wall of Mount Saipal",
      "Sunrise hike to a 4,800 m viewpoint overlooking glaciers and Tibetan border ridges",
      "Authentic cultural encounters in remote Bajhang villages: Talkot, Jima & Dhuli",
      "True wilderness camping far from crowded trekking corridors",
    ],
    includes: [
      "KTM–DHI–KTM domestic flights & 4WD jeep transfers (Dhangadhi–Chainpur–Talkot)",
      "Full camping equipment (sleeping, dining & kitchen tents, mattresses)",
      "Expedition cook, kitchen crew, licensed guide & porters",
      "Full-board meals during the trek",
      "Local rural municipality entry, TIMS Card & government taxes",
    ],
    excludes: [...STANDARD_EXCLUDES],
    accommodationSummary:
      "Hotels (Kathmandu, Dhangadhi), local lodge (Chainpur), full-service tented camping on trail",
    mealsSummary: "Freshly cooked full-board expedition meals on trek; breakfast in cities",
    transportSummary: "Domestic flights (KTM–DHI–KTM) + 4WD Jeep (Dhangadhi–Chainpur–Talkot)",
    validationNotes:
      "Remote full-camping logistics; confirm local Bajhang road conditions, porter availability, and group expedition pricing before booking.",
    metaTitle: "Saipal Himal Base Camp Trek (16 Days) | Bajhang — Go Nepal",
    metaDescription:
      "16-day remote camping trek to Saipal Himal Base Camp (4,200 m) beneath Mt. Saipal (7,031 m) in Bajhang, Sudurpaschim Province.",
    stops: [
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isStart: true, isOvernight: true },
      { name: "Dhangadhi", district: "Kailali", provinceSlug: "sudurpashchim", lat: 28.6939, lon: 80.5831, elevationM: 109, mode: "FLIGHT", isOvernight: true },
      { name: "Chainpur", district: "Bajhang", provinceSlug: "sudurpashchim", lat: 29.55, lon: 81.2, elevationM: 1300, mode: "ROAD", isOvernight: true },
      { name: "Talkot", district: "Bajhang", provinceSlug: "sudurpashchim", lat: 29.601, lon: 81.298, elevationM: 1850, mode: "ROAD", isOvernight: true },
      { name: "Dhuli", district: "Bajhang", provinceSlug: "sudurpashchim", lat: 29.74, lon: 81.36, elevationM: 2600, mode: "TREK", isOvernight: true },
      { name: "Saipal Kharka", district: "Bajhang", provinceSlug: "sudurpashchim", lat: 29.83, lon: 81.41, elevationM: 3700, mode: "TREK", isOvernight: true },
      { name: "Saipal Base Camp", district: "Bajhang", provinceSlug: "sudurpashchim", lat: 29.89, lon: 81.46, elevationM: 4200, mode: "TREK", isOvernight: true },
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isEnd: true },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Arrival in Kathmandu & Gear Check", altitude: 1400, note: "Arrive in Kathmandu; expedition gear check and 5:00 PM briefing.", accommodation: "Hotel in Kathmandu", transport: "Private transfer" },
      { dayOrder: 2, dayLabel: "Day 2", title: "Fly Kathmandu to Dhangadhi & Drive to Chainpur", altitude: 1300, note: "Morning flight to Dhangadhi (~1 hr) and drive into the western hills to Chainpur, Bajhang.", accommodation: "Local lodge in Chainpur", transport: "Flight & 4WD Jeep" },
      { dayOrder: 3, dayLabel: "Day 3", title: "Drive Chainpur to Talkot & Start Trek", altitude: 1850, note: "Drive to Talkot and begin trekking through terraced villages along the Seti valley.", accommodation: "Tented camp", transport: "4WD Jeep & Trek" },
      { dayOrder: 4, dayLabel: "Day 4", title: "Trek to Jima Village", altitude: 2200, note: "Walk through pine forests and hillside farmland to Jima village.", accommodation: "Tented camp", transport: "Trek" },
      { dayOrder: 5, dayLabel: "Day 5", title: "Trek to Dhuli", altitude: 2600, note: "Ascend through dense forests and mountain streams to Dhuli.", accommodation: "Tented camp at Dhuli", transport: "Trek" },
      { dayOrder: 6, dayLabel: "Day 6", title: "Ascend to Alpine Pastures (High Camp)", altitude: 3250, note: "Trek upward through yak grazing meadows toward higher camp.", accommodation: "Tented camp", transport: "Trek" },
      { dayOrder: 7, dayLabel: "Day 7", title: "Trek to Saipal Kharka", altitude: 3700, note: "Cross open rocky meadows with Mount Saipal dominating the horizon.", accommodation: "Tented camp at Saipal Kharka", transport: "Trek" },
      { dayOrder: 8, dayLabel: "Day 8", title: "Trek to Saipal Base Camp", altitude: 4200, note: "Trek across glacial valleys and moraines to Saipal Base Camp.", accommodation: "Tented camp at Base Camp", transport: "Trek" },
      { dayOrder: 9, dayLabel: "Day 9", title: "Acclimatization & Exploration Day", altitude: 4200, note: "Rest, acclimatize, and explore surrounding glacial valleys.", accommodation: "Tented camp at Base Camp", transport: "Rest / local hike" },
      { dayOrder: 10, dayLabel: "Day 10", title: "Sunrise Hike to 4,800 m High Viewpoint", altitude: 4800, note: "Early hike to 4,800 m viewpoint for panoramic views over glaciers and Tibetan border ridges; return to Base Camp.", accommodation: "Tented camp at Base Camp", transport: "Trek" },
      { dayOrder: 11, dayLabel: "Day 11", title: "Descend to Saipal Kharka", altitude: 3700, note: "Begin return descent to Saipal Kharka.", accommodation: "Tented camp", transport: "Trek" },
      { dayOrder: 12, dayLabel: "Day 12", title: "Descend to Forest Treeline Camp", altitude: 3200, note: "Descend through high-altitude shepherd pastures toward treeline.", accommodation: "Tented camp", transport: "Trek" },
      { dayOrder: 13, dayLabel: "Day 13", title: "Trek Down to Dhuli", altitude: 2600, note: "Walk down forested river trails back to Dhuli.", accommodation: "Tented camp", transport: "Trek" },
      { dayOrder: 14, dayLabel: "Day 14", title: "Trek to Talkot & Drive to Chainpur", altitude: 1300, note: "Return via Jima to Talkot and drive to Chainpur.", accommodation: "Local lodge in Chainpur", transport: "Trek & 4WD Jeep" },
      { dayOrder: 15, dayLabel: "Day 15", title: "Drive Chainpur to Dhangadhi", altitude: 109, note: "Long scenic drive from Chainpur back to Dhangadhi.", accommodation: "Hotel in Dhangadhi", transport: "4WD Jeep" },
      { dayOrder: 16, dayLabel: "Day 16", title: "Fly Dhangadhi to Kathmandu", altitude: 1400, note: "Return flight to Kathmandu (~1 hr) and transfer to hotel.", accommodation: "Departure / own arrangement", transport: "Flight" },
    ],
    departures: [
      { startDate: "2027-04-10", endDate: "2027-04-25", notes: "Spring Expedition Window — Open / On Request" },
      { startDate: "2027-10-05", endDate: "2027-10-20", notes: "Autumn Expedition Window — Open / On Request" },
    ],
    faqs: [
      { question: "Are there teahouses on the Saipal Base Camp Trek?", answer: "No — this is a true remote wilderness expedition operated as a full-service tented camping trek with cook and kitchen crew." },
      { question: "What is the maximum altitude reached?", answer: "Saipal Base Camp sits at 4,200 m, with an optional sunrise viewpoint hike to 4,800 m." },
    ],
  },

  // ── 3. API HIMAL BASE CAMP TREK (SUDURPASCHIM) ────────────────────────────
  {
    slug: "api-himal-base-camp-trek",
    name: "Api Himal Base Camp Trek (13N/14D)",
    catalogueCode: "SUD-08",
    packageType: "Treks",
    categories: ["treks", "expeditions", "nature"],
    region: "far-west",
    area: "Darchula District (Api Nampa CA), Sudurpaschim Province",
    primaryProvinceSlug: "sudurpashchim",
    secondaryProvinceSlugs: ["bagmati"],
    image: "/images/tours/api-himal-base-camp-trek/api-himal-base-camp.jpg",
    gallery: ["/images/tours/api-himal-base-camp-trek/api-himal-base-camp.jpg"],
    days: 14,
    durationNights: 13,
    maxAltitude: 3900,
    altitudeApplies: true,
    difficulty: "Moderate to Challenging",
    groupMax: 10,
    seasonMonths: [3, 4, 5, 9, 10, 11],
    startPoint: "Kathmandu",
    endPoint: "Kathmandu",
    tagline:
      "14-day wilderness journey through Api Nampa Conservation Area to the base of Mount Api (7,132 m) and sacred Kali Dhunga Lake.",
    overview:
      "A 14-day wilderness journey into the Api Nampa Conservation Area in Nepal's far northwest to the base of Mount Api (7,132 m), the highest peak in the Far-Western region. Follow the Chameliya River valley through traditional Byansi and mountain villages, terraced slopes, and alpine meadows to Api Base Camp (3,861 m) and the sacred Kali Dhunga Lake.",
    routeSummary:
      "Kathmandu -> Dhangadhi (Flight) -> Gokuleshwor -> Makarigad -> Khandeshwori -> Siti -> Domal -> Dhaulo Odar -> Api Base Camp (3,861 m) -> Return -> Dhangadhi -> Kathmandu",
    highlights: [
      "Close-up views of Mount Api (7,132 m), Nampa & surrounding Darchula glaciers",
      "Explore the remote Chameliya River valley inside Api Nampa Conservation Area",
      "Optional excursion to the sacred high-altitude Kali Dhunga Lake",
      "Warm hospitality in traditional homestays of Khandeshwori and Siti Village",
    ],
    includes: [
      "KTM–DHI–KTM domestic flights & 4WD jeep transport",
      "Accommodation & camping support at high camp",
      "Full-board meals during the trek",
      "Licensed guide, porters, Api Nampa CA Permit & TIMS Card",
      "Government taxes",
    ],
    excludes: [...STANDARD_EXCLUDES],
    accommodationSummary:
      "Hotels (Kathmandu, Dhangadhi), local lodges/homestays (Gokuleshwor, Makarigad, Khandeshwori, Siti, Domal), seasonal lodge or camp (Dhaulo Odar)",
    mealsSummary: "Full-board (B/L/D) on trek; breakfast in cities",
    transportSummary: "Domestic flights (KTM–DHI–KTM) + 4WD Jeep",
    validationNotes:
      "Total walking distance approx. 72–81 km round trip. Verify Api Nampa Conservation Area permit fees & Dhaulo Odar seasonal lodge status before departure.",
    metaTitle: "Api Himal Base Camp Trek (14 Days) | Darchula — Go Nepal",
    metaDescription:
      "14-day Api Himal Base Camp Trek (3,861 m) in Darchula's Api Nampa Conservation Area beneath Mt. Api (7,132 m). Includes Chameliya valley & Kali Dhunga Lake.",
    stops: [
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isStart: true, isOvernight: true },
      { name: "Dhangadhi", district: "Kailali", provinceSlug: "sudurpashchim", lat: 28.6939, lon: 80.5831, elevationM: 109, mode: "FLIGHT", isOvernight: true },
      { name: "Gokuleshwor", district: "Darchula", provinceSlug: "sudurpashchim", lat: 29.669, lon: 80.562, elevationM: 1000, mode: "ROAD", isOvernight: true },
      { name: "Makarigad", district: "Darchula", provinceSlug: "sudurpashchim", lat: 29.793, lon: 80.66, elevationM: 1470, mode: "ROAD", isOvernight: true },
      { name: "Khandeshwori", district: "Darchula", provinceSlug: "sudurpashchim", lat: 29.835, lon: 80.74, elevationM: 1950, mode: "TREK", isOvernight: true },
      { name: "Siti Village", district: "Darchula", provinceSlug: "sudurpashchim", lat: 29.865, lon: 80.79, elevationM: 2258, mode: "TREK", isOvernight: true },
      { name: "Dhaulo Odar", district: "Darchula", provinceSlug: "sudurpashchim", lat: 29.93, lon: 80.87, elevationM: 3548, mode: "TREK", isOvernight: true },
      { name: "Api Base Camp", district: "Darchula", provinceSlug: "sudurpashchim", lat: 29.96, lon: 80.91, elevationM: 3861, mode: "TREK" },
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isEnd: true },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Arrival in Kathmandu & Trek Briefing", altitude: 1400, note: "Arrive in Kathmandu; 5:00 PM briefing and permit check.", accommodation: "Hotel in Kathmandu", transport: "Private transfer" },
      { dayOrder: 2, dayLabel: "Day 2", title: "Fly Kathmandu to Dhangadhi", altitude: 109, note: "Scenic ~1 hr flight to Dhangadhi and prepare gear.", accommodation: "Hotel in Dhangadhi", transport: "Flight" },
      { dayOrder: 3, dayLabel: "Day 3", title: "Drive Dhangadhi to Gokuleshwor", altitude: 1000, note: "Drive via Attariya, Dadeldhura, and Baitadi (8–10 hrs).", accommodation: "Local lodge in Gokuleshwor", transport: "4WD Jeep" },
      { dayOrder: 4, dayLabel: "Day 4", title: "Jeep Gokuleshwor to Makarigad", altitude: 1470, note: "4WD drive up the Chameliya River valley (4–6 hrs).", accommodation: "Local lodge/homestay in Makarigad", transport: "4WD Jeep" },
      { dayOrder: 5, dayLabel: "Day 5", title: "Trek Makarigad to Khandeshwori", altitude: 1950, note: "Stone trails through terraced villages to Khandeshwori.", accommodation: "Local homestay/lodge", transport: "Trek" },
      { dayOrder: 6, dayLabel: "Day 6", title: "Trek to Siti Village", altitude: 2258, note: "Steady forest and hamlet trail to Siti Village.", accommodation: "Homestay/local lodge in Siti", transport: "Trek" },
      { dayOrder: 7, dayLabel: "Day 7", title: "Trek to Domal / Simar", altitude: 2950, note: "Alpine forest transition to Domal / Simar.", accommodation: "Basic lodge/homestay or camp", transport: "Trek" },
      { dayOrder: 8, dayLabel: "Day 8", title: "Trek to Dhaulo Odar", altitude: 3548, note: "Cross alpine meadows and rocky trails to Dhaulo Odar.", accommodation: "Seasonal lodge or camp", transport: "Trek" },
      { dayOrder: 9, dayLabel: "Day 9", title: "Api Himal Base Camp & Kali Dhunga Excursion", altitude: 3861, note: "Trek to Api Himal Base Camp (3,861 m), explore glaciers & optional Kali Dhunga Lake side trip; return to Dhaulo Odar.", accommodation: "Seasonal lodge or camp", transport: "Trek" },
      { dayOrder: 10, dayLabel: "Day 10", title: "Descend to Domal", altitude: 2950, note: "Descend from Dhaulo Odar to Domal.", accommodation: "Basic lodge/homestay", transport: "Trek" },
      { dayOrder: 11, dayLabel: "Day 11", title: "Descend to Khandeshwori", altitude: 1950, note: "Pass through Siti Village down to Khandeshwori.", accommodation: "Local homestay/lodge", transport: "Trek" },
      { dayOrder: 12, dayLabel: "Day 12", title: "Trek to Makarigad & Jeep to Gokuleshwor", altitude: 1000, note: "Walk back to Makarigad and jeep drive to Gokuleshwor.", accommodation: "Local lodge", transport: "Trek & 4WD Jeep" },
      { dayOrder: 13, dayLabel: "Day 13", title: "Drive Gokuleshwor to Dhangadhi", altitude: 109, note: "Long hill drive back to Dhangadhi / Attariya (9–10 hrs).", accommodation: "Hotel in Dhangadhi", transport: "4WD Jeep" },
      { dayOrder: 14, dayLabel: "Day 14", title: "Fly Dhangadhi to Kathmandu", altitude: 1400, note: "Return flight (~1 hr) to Kathmandu and hotel transfer.", accommodation: "Departure / own arrangement", transport: "Flight" },
    ],
    departures: [
      { startDate: "2027-03-20", endDate: "2027-04-02", notes: "Spring Window — Open / On Request" },
      { startDate: "2027-10-08", endDate: "2027-10-21", notes: "Autumn Window — Open / On Request" },
    ],
    faqs: [
      { question: "What permits do I need for Api Himal Base Camp?", answer: "You need an Api Nampa Conservation Area Permit and a TIMS Card, arranged through a registered trekking agency." },
      { question: "How high is Api Himal Base Camp?", answer: "Base Camp sits at approximately 3,861 m–3,900 m beneath the 7,132 m peak of Mount Api." },
    ],
  },

  // ── 4. SHEY PHOKSUNDO LAKE TREK (KARNALI) ─────────────────────────────────
  {
    slug: "shey-phoksundo-lake-trek",
    name: "Shey Phoksundo Lake Trek (9N/10D)",
    catalogueCode: "KAR-03",
    packageType: "Treks",
    categories: ["treks", "nature", "culture"],
    region: "dolpo",
    area: "Dolpa District (Shey Phoksundo NP), Karnali Province",
    primaryProvinceSlug: "karnali",
    secondaryProvinceSlugs: ["bagmati", "lumbini"],
    image: "/images/tours/shey-phoksundo-lake-trek/shey-phoksundo-lake.jpg",
    gallery: [
      "/images/tours/shey-phoksundo-lake-trek/shey-phoksundo-lake.jpg",
      "/images/tours/shey-phoksundo-lake-trek/ringmo-village.jpg",
    ],
    days: 10,
    durationNights: 9,
    maxAltitude: 3611,
    altitudeApplies: true,
    difficulty: "Moderate",
    groupMax: 12,
    seasonMonths: [4, 5, 6, 9, 10, 11],
    startPoint: "Kathmandu",
    endPoint: "Kathmandu",
    tagline:
      "10-day Lower Dolpo trek to Nepal's deepest turquoise alpine lake (3,611 m), Ringmo Village & ancient Thashung Gompa.",
    overview:
      "A 10-day Himalayan adventure to Nepal's deepest and most striking alpine turquoise lake, Phoksundo Lake (3,611 m), nestled in Lower Dolpo. Fly via Nepalgunj to Juphal, trek along the dramatic Suligad River canyon, pass towering waterfalls, and immerse yourself in ancient Bon Po culture at Ringmo Village and the centuries-old Thashung Gompa.",
    routeSummary:
      "Kathmandu -> Nepalgunj (Flight) -> Juphal (Flight) -> Dunai -> Chhepka -> Rechi -> Ringmo Gaon & Phoksundo Lake (3,611 m) -> Shyanta -> Juphal -> Nepalgunj -> Kathmandu",
    highlights: [
      "Witness the surreal turquoise waters of Shey Phoksundo Lake, Nepal's deepest alpine lake",
      "Explore Ringmo Village and the 900-year-old Thashung Gompa, a center of Bon Po heritage",
      "Trek past the dramatic Phoksundo Waterfall (Suligad) along rock-cut canyon trails",
      "Scenic mountain flights into Juphal with sweeping views of Dhaulagiri & Kanjiroba",
    ],
    includes: [
      "All domestic flights (KTM–KEP–JUP–KEP–KTM) & airport transfers",
      "Hotels in Kathmandu & Nepalgunj; teahouse lodges on trek",
      "Full-board meals on trek",
      "Licensed guide, Lower Dolpo RAP, Shey Phoksundo NP Permit & TIMS Card",
      "Government taxes",
    ],
    excludes: [...STANDARD_EXCLUDES],
    accommodationSummary:
      "Hotels (Kathmandu, Nepalgunj), local teahouses/lodges along the trail",
    mealsSummary: "Full-board (B/L/D) on trek; breakfast in cities",
    transportSummary: "Domestic flights (KTM–KEP–JUP and return) + trail trekking",
    validationNotes:
      "Lower Dolpo RAP (USD 20/week for foreigners), Shey Phoksundo NP (Foreign NPR 3,000, SAARC NPR 1,500, Nepali NPR 100), TIMS NPR 2,000. Mandatory licensed guide via registered agency. Preserve weather buffer for Juphal STOL flights.",
    metaTitle: "Shey Phoksundo Lake Trek (10 Days) | Dolpa, Karnali — Go Nepal",
    metaDescription:
      "10-day Shey Phoksundo Lake Trek in Lower Dolpo, Karnali Province. Fly to Juphal, hike Suligad canyon to Ringmo Village, Thashung Gompa & turquoise Phoksundo Lake (3,611 m).",
    stops: [
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isStart: true, isOvernight: true },
      { name: "Nepalgunj", district: "Banke", provinceSlug: "lumbini", lat: 28.05, lon: 81.6167, elevationM: 150, mode: "FLIGHT", isOvernight: true },
      { name: "Juphal", district: "Dolpa", provinceSlug: "karnali", lat: 28.993, lon: 82.825, elevationM: 2475, mode: "FLIGHT", isOvernight: true },
      { name: "Dunai", district: "Dolpa", provinceSlug: "karnali", lat: 28.952, lon: 82.905, elevationM: 2140, mode: "TREK", isOvernight: true },
      { name: "Chhepka", district: "Dolpa", provinceSlug: "karnali", lat: 29.051, lon: 82.927, elevationM: 2838, mode: "TREK", isOvernight: true },
      { name: "Rechi", district: "Dolpa", provinceSlug: "karnali", lat: 29.124, lon: 82.943, elevationM: 3011, mode: "TREK", isOvernight: true },
      { name: "Ringmo & Phoksundo Lake", district: "Dolpa", provinceSlug: "karnali", lat: 29.205, lon: 82.949, elevationM: 3611, mode: "TREK", isOvernight: true },
      { name: "Shyanta", district: "Dolpa", provinceSlug: "karnali", lat: 29.026, lon: 82.912, elevationM: 2520, mode: "TREK", isOvernight: true },
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isEnd: true },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Arrival in Kathmandu & Permit Briefing", altitude: 1400, note: "Arrive in Kathmandu; 5:00 PM pre-trip briefing and restricted-area permit check.", accommodation: "Hotel in Kathmandu", transport: "Private transfer" },
      { dayOrder: 2, dayLabel: "Day 2", title: "Fly Kathmandu to Nepalgunj", altitude: 150, note: "Afternoon flight (~1 hr) to Nepalgunj for next morning's mountain flight.", accommodation: "Hotel in Nepalgunj", transport: "Flight" },
      { dayOrder: 3, dayLabel: "Day 3", title: "Fly Nepalgunj to Juphal & Trek to Dunai", altitude: 2475, note: "Morning mountain flight (35 min) to Juphal, then trek along the Thulo Bheri River to Dunai (2,140 m).", accommodation: "Local lodge in Dunai", transport: "Flight & Trek" },
      { dayOrder: 4, dayLabel: "Day 4", title: "Enter Shey Phoksundo NP & Trek to Chhepka", altitude: 2838, note: "Check in at Suligad gate and follow the turquoise canyon to Chhepka.", accommodation: "Teahouse in Chhepka", transport: "Trek" },
      { dayOrder: 5, dayLabel: "Day 5", title: "Trek Chhepka to Rechi / Jharana", altitude: 3011, note: "Walk through cedar forests and dramatic gorge trails to Rechi.", accommodation: "Teahouse in Rechi", transport: "Trek" },
      { dayOrder: 6, dayLabel: "Day 6", title: "Ascend Past Phoksundo Waterfall to Ringmo & Lake", altitude: 3611, note: "Climb past the towering Suligad Waterfall to Ringmo Gaon and Shey Phoksundo Lake.", accommodation: "Local lodge in Ringmo", transport: "Trek" },
      { dayOrder: 7, dayLabel: "Day 7", title: "Exploration Day at Phoksundo Lake & Thashung Gompa", altitude: 3611, note: "Visit the 900-year-old Thashung Gompa, explore Bon Po culture in Ringmo Village, and hike to lake viewpoints.", accommodation: "Local lodge in Ringmo", transport: "Local hike" },
      { dayOrder: 8, dayLabel: "Day 8", title: "Descend to Shyanta", altitude: 2520, note: "Follow canyon trails downhill from Ringmo to Shyanta.", accommodation: "Teahouse in Shyanta", transport: "Trek" },
      { dayOrder: 9, dayLabel: "Day 9", title: "Trek Shyanta to Juphal", altitude: 2475, note: "Final trekking day returning uphill to Juphal airstrip.", accommodation: "Local lodge in Juphal", transport: "Trek" },
      { dayOrder: 10, dayLabel: "Day 10", title: "Fly Juphal to Nepalgunj & Kathmandu", altitude: 1400, note: "Morning flight to Nepalgunj (35 min) connecting onward to Kathmandu (~1 hr).", accommodation: "Departure / own arrangement", transport: "Flights" },
    ],
    departures: [
      { startDate: "2027-04-12", endDate: "2027-04-21", notes: "Spring Dolpo Window — Open / On Request" },
      { startDate: "2027-05-10", endDate: "2027-05-19", notes: "Late Spring Window — Open / On Request" },
      { startDate: "2027-10-03", endDate: "2027-10-12", notes: "Autumn Turquoise Skies — Open / On Request" },
    ],
    faqs: [
      { question: "What permits are required for Shey Phoksundo Lake?", answer: "Foreign trekkers need a Lower Dolpo Restricted Area Permit (USD 20/week), Shey Phoksundo National Park Entry (NPR 3,000), and TIMS Card (NPR 2,000), plus a licensed guide through a registered agency." },
      { question: "Where does the Ringmo Village stay happen?", answer: "Nights 6 and 7 are spent right in Ringmo Village next to Phoksundo Lake (3,611 m)." },
    ],
  },

  // ── 5. KUPINDE LAKE (SALYAN) TOUR (KARNALI) ───────────────────────────────
  {
    slug: "kupinde-lake-salyan-tour",
    name: "Kupinde Lake (Kupinde Daha) Tour — Salyan (3N/4D)",
    catalogueCode: "KAR-05",
    packageType: "Tours",
    categories: ["tours", "nature"],
    region: null,
    area: "Salyan District, Karnali Province",
    primaryProvinceSlug: "karnali",
    secondaryProvinceSlugs: ["bagmati"],
    image: "/images/tours/kupinde-lake-salyan-tour/kupinde-daha.jpg",
    gallery: ["/images/tours/kupinde-lake-salyan-tour/kupinde-daha.jpg"],
    days: 4,
    durationNights: 3,
    maxAltitude: 1120,
    altitudeApplies: true,
    difficulty: "Easy (Family & Photography Friendly)",
    groupMax: 12,
    seasonMonths: [1, 2, 3, 4, 5, 9, 10, 11, 12],
    startPoint: "Kathmandu",
    endPoint: "Kathmandu",
    tagline:
      "Relaxing 4-day mid-hill lake escape to pine-ringed Kupinde Daha (1,120 m) and historic Salyan Khalanga.",
    overview:
      "A relaxing 4-day scenic nature getaway to Kupinde Daha, one of the largest mid-hill lakes in Karnali Province. Tucked inside a tranquil pine-ringed bowl at ~1,120 m in Bangad Kupinde Municipality, this emerald lake offers peaceful wooden rowboat rides, misty morning shoreline walks, and a visit to the historic lakeside Baraha Temple.",
    routeSummary:
      "Kathmandu -> Surkhet / Nepalgunj (Flight) -> Sallibajar -> Kupinde Lake (1,120 m) -> Salyan Khalanga -> Surkhet / Nepalgunj -> Kathmandu",
    highlights: [
      "Cruise across the calm emerald waters of Kupinde Lake in traditional wooden rowboats",
      "Visit the lakeside Baraha Temple and explore historic Salyan Khalanga",
      "Crowd-free mid-hill escape for families, nature lovers & photographers",
      "Scenic drive through the Bheri corridor and pine-forested hills of Salyan",
    ],
    includes: [
      "Return domestic flights (KTM–SKH/KEP) & airport transfers",
      "Private 4WD vehicle throughout",
      "3 nights accommodation with breakfast",
      "Local tour coordinator / driver & government taxes",
    ],
    excludes: [
      "Wooden rowboat hire at Kupinde Lake (paid locally)",
      ...STANDARD_EXCLUDES,
    ],
    accommodationSummary:
      "City hotel (Surkhet or Nepalgunj), local guesthouse/homestay (Salyan Khalanga / Sallibajar)",
    mealsSummary: "Daily breakfast included; lunch & dinner on request",
    transportSummary: "Domestic flight (KTM–SKH/KEP) + Private 4WD Jeep",
    validationNotes:
      "Free public access at Kupinde Daha; no entry ticket required. Boating paid locally.",
    metaTitle: "Kupinde Lake (Kupinde Daha) Tour — Salyan (4 Days) | Go Nepal",
    metaDescription:
      "4-day Kupinde Daha tour in Salyan, Karnali Province. Wooden boating, Baraha Temple, Salyan Khalanga ridge views & scenic Bheri corridor drive.",
    stops: [
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isStart: true },
      { name: "Surkhet (Birendranagar)", district: "Surkhet", provinceSlug: "karnali", lat: 28.6, lon: 81.6167, elevationM: 665, mode: "FLIGHT", isOvernight: true },
      { name: "Kupinde Lake", district: "Salyan", provinceSlug: "karnali", lat: 28.431, lon: 82.067, elevationM: 1120, mode: "ROAD" },
      { name: "Salyan Khalanga", district: "Salyan", provinceSlug: "karnali", lat: 28.374, lon: 82.164, elevationM: 1500, mode: "ROAD", isOvernight: true },
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isEnd: true },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Fly Kathmandu to Surkhet (or Nepalgunj)", altitude: 665, note: "Flight from Kathmandu and hotel transfer. Evening leisure.", accommodation: "Hotel in Surkhet/Nepalgunj", transport: "Flight" },
      { dayOrder: 2, dayLabel: "Day 2", title: "Drive to Kupinde Lake & Salyan Khalanga", altitude: 1120, note: "Drive 3–4 hrs via Sallibajar to Kupinde Daha. Boating, Baraha Temple, shoreline walk, and drive on to Salyan Khalanga.", accommodation: "Local hotel/guesthouse in Salyan Khalanga", transport: "4WD Jeep" },
      { dayOrder: 3, dayLabel: "Day 3", title: "Sunrise at Salyan Khalanga & Return to Surkhet", altitude: 1500, note: "Morning ridge views, optional Khairabang Bhuvaneshwari or Chhayachhetra Temple visit, then drive back to Surkhet/Nepalgunj.", accommodation: "Hotel in Surkhet/Nepalgunj", transport: "4WD Jeep" },
      { dayOrder: 4, dayLabel: "Day 4", title: "Fly Back to Kathmandu", altitude: 1400, note: "Return flight to Kathmandu and hotel transfer.", accommodation: "Departure / own arrangement", transport: "Flight" },
    ],
    departures: [
      { startDate: "2027-03-10", endDate: "2027-03-13", notes: "Spring Window — Open / On Request" },
      { startDate: "2027-10-18", endDate: "2027-10-21", notes: "Autumn Window — Open / On Request" },
    ],
    faqs: [
      { question: "Is Kupinde Lake suitable for families?", answer: "Yes! It is rated Easy with gentle shoreline walks and wooden rowboat rides." },
      { question: "Is there an entry fee for Kupinde Daha?", answer: "No entry ticket is required for public access; wooden boating is paid locally." },
    ],
  },

  // ── 6. BULBULE LAKE & SURKHET VALLEY TOUR (KARNALI) ───────────────────────
  {
    slug: "bulbule-lake-surkhet-tour",
    name: "Bulbule Lake & Surkhet Valley Heritage Tour (2N/3D)",
    catalogueCode: "KAR-06",
    packageType: "Tours",
    categories: ["tours", "culture", "nature"],
    region: null,
    area: "Surkhet District (Birendranagar), Karnali Province",
    primaryProvinceSlug: "karnali",
    secondaryProvinceSlugs: ["bagmati"],
    image: "/images/tours/bulbule-lake-surkhet-tour/bulbule-lake.jpg",
    gallery: ["/images/tours/bulbule-lake-surkhet-tour/bulbule-lake.jpg"],
    days: 3,
    durationNights: 2,
    maxAltitude: 665,
    altitudeApplies: true,
    difficulty: "Easy (Suitable for All Ages)",
    groupMax: 15,
    seasonMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    startPoint: "Kathmandu",
    endPoint: "Kathmandu",
    tagline:
      "3-day easy escape to Birendranagar featuring spring-fed Bulbule Lake Eco-Park, Kakrebihar ruins & Deuti Bajai Temple.",
    overview:
      "A 3-day leisure and cultural tour of Birendranagar, the green capital of Karnali Province. Centered around the iconic spring-fed Bulbule Lake Eco-Park—immortalized in Nepali folk music—this easy getaway pairs relaxed boating with visits to the ancient 12th-century Kakrebihar stone ruins and the revered Deuti Bajai Temple.",
    routeSummary:
      "Kathmandu -> Surkhet Airport (Flight) -> Bulbule Lake Eco-Park -> Kakrebihar Ruins -> Deuti Bajai Temple -> Surkhet -> Kathmandu",
    highlights: [
      "Relax and paddle-boat at the natural bubbling springs of Bulbule Lake Eco-Park",
      "Discover the historic 12th-century stone carvings & hilltop forest of Kakrebihar",
      "Visit the sacred Deuti Bajai Temple and Birendranagar Clock Tower",
      "Ideal short escape or warm-up stop before heading deeper into Karnali",
    ],
    includes: [
      "Return domestic flights (KTM–SKH–KTM) & airport transfers",
      "Private sightseeing vehicle in Birendranagar",
      "2 nights city hotel stay with breakfast",
      "Bulbule Park municipal gate ticket & taxes",
    ],
    excludes: ["Optional paddle-boating fee", ...STANDARD_EXCLUDES],
    accommodationSummary: "Comfortable city hotel in Birendranagar, Surkhet",
    mealsSummary: "Daily breakfast included",
    transportSummary: "Domestic flight (KTM–SKH–KTM) + private local vehicle",
    validationNotes:
      "Bulbule Park municipal gate ticket ~NPR 25 (boating extra). Suitable year-round.",
    metaTitle: "Bulbule Lake & Surkhet Valley Tour (3 Days) | Go Nepal",
    metaDescription:
      "3-day Bulbule Lake & Surkhet Valley heritage tour flying from Kathmandu to Birendranagar. Visit Bulbule Eco-Park, Kakrebihar ruins & Deuti Bajai Temple.",
    stops: [
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isStart: true },
      { name: "Bulbule Lake, Birendranagar", district: "Surkhet", provinceSlug: "karnali", lat: 28.596, lon: 81.615, elevationM: 665, mode: "FLIGHT", isOvernight: true },
      { name: "Kakrebihar Ruins", district: "Surkhet", provinceSlug: "karnali", lat: 28.584, lon: 81.622, elevationM: 730, mode: "ROAD" },
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isEnd: true },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Fly Kathmandu to Surkhet & Bulbule Lake Eco-Park", altitude: 665, note: "Fly ~1 hr to Birendranagar. Check in and enjoy late-afternoon boating & park strolls at Bulbule Lake.", accommodation: "Hotel in Birendranagar", transport: "Flight & local vehicle" },
      { dayOrder: 2, dayLabel: "Day 2", title: "Surkhet Valley Heritage Sightseeing", altitude: 730, note: "Visit Kakrebihar archaeological ruins & hilltop forest, Deuti Bajai Temple, local bazaar, and sunset viewpoint.", accommodation: "Hotel in Birendranagar", transport: "Private vehicle" },
      { dayOrder: 3, dayLabel: "Day 3", title: "Return Flight to Kathmandu", altitude: 1400, note: "Leisurely breakfast, airport transfer, and flight back to Kathmandu.", accommodation: "Departure / own arrangement", transport: "Flight" },
    ],
    departures: [
      { startDate: "2027-03-05", endDate: "2027-03-07", notes: "Year-Round — Open / On Request" },
      { startDate: "2027-10-22", endDate: "2027-10-24", notes: "Autumn Optimal — Open / On Request" },
    ],
    faqs: [
      { question: "Can I combine Bulbule Lake with Rara or Kupinde?", answer: "Yes — Surkhet is the gateway to Karnali and pairs effortlessly with Kupinde Lake, Pachal Waterfall, or Rara." },
    ],
  },

  // ── 7. PACHAL WATERFALL (KALIKOT) TOUR (KARNALI) ──────────────────────────
  {
    slug: "pachal-waterfall-kalikot-tour",
    name: "Pachal Waterfall (381 m — Nepal's Highest) Tour (5N/6D)",
    catalogueCode: "KAR-07",
    packageType: "Tours",
    categories: ["tours", "nature", "adventure"],
    region: null,
    area: "Kalikot District (Pachal Jharna RM), Karnali Province",
    primaryProvinceSlug: "karnali",
    secondaryProvinceSlugs: ["bagmati"],
    image: "/images/tours/pachal-waterfall-kalikot-tour/pachal-jharana.jpg",
    gallery: ["/images/tours/pachal-waterfall-kalikot-tour/pachal-jharana.jpg"],
    days: 6,
    durationNights: 5,
    maxAltitude: 1850,
    altitudeApplies: true,
    difficulty: "Moderate (Mountain Drives + 1.5–2 hr Uphill Hike)",
    groupMax: 12,
    seasonMonths: [3, 4, 5, 8, 9, 10, 11],
    startPoint: "Kathmandu",
    endPoint: "Kathmandu",
    tagline:
      "6-day overland & hiking adventure along the Karnali Highway to Nepal's highest waterfall (381 m) in northern Kalikot.",
    overview:
      "A 6-day overland and hiking adventure through the dramatic Karnali River gorge to Pachal Jharana in northern Kalikot—officially measured at a staggering 381 meters, making it Nepal's tallest waterfall. Journey along the scenic Karnali Highway via Surkhet and Manma, then hike stone steps into a colossal red-limestone amphitheater where mist drifts across terraced Karnali hillsides.",
    routeSummary:
      "Kathmandu -> Surkhet (Flight) -> Manma, Kalikot (Karnali Highway) -> Pachal Jharna Trailhead -> Pachal Waterfall (381 m drop) -> Manma -> Surkhet -> Kathmandu",
    highlights: [
      "Witness Pachal Jharana, officially Nepal's highest waterfall with a 381 m vertical drop",
      "Dramatic overland expedition along the Karnali Highway and Karnali River gorge",
      "Scenic 1.5–2 hr stone-step hike through terraced Kalikot villages",
      "Optional stop at Manma's ridge & ancient Panchadewal stone temples of Raskot",
    ],
    includes: [
      "Return domestic flights (KTM–SKH–KTM)",
      "Private 4WD Jeep with experienced mountain driver",
      "Accommodation (hotels in Surkhet, local lodges/homestays in Kalikot)",
      "Local guide, breakfast/meals as per site standard & taxes",
    ],
    excludes: [...STANDARD_EXCLUDES],
    accommodationSummary:
      "City hotel (Surkhet), local lodge (Manma), basic local homestay/guesthouse near Pachal Jharna trailhead",
    mealsSummary: "Daily breakfast in Surkhet; simple local meals in Kalikot",
    transportSummary: "Domestic flight (KTM–SKH–KTM) + 4WD Jeep along Karnali Highway",
    validationNotes:
      "Strongest post-monsoon flow is August–November; confirm road status along Karnali Highway & Corridor before departure. Free entry.",
    metaTitle: "Pachal Waterfall (381 m) Kalikot Tour (6 Days) | Go Nepal",
    metaDescription:
      "6-day overland tour to Pachal Jharana (381 m), Nepal's highest waterfall, in Kalikot District, Karnali Province via Surkhet and the Karnali Highway.",
    stops: [
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isStart: true },
      { name: "Surkhet (Birendranagar)", district: "Surkhet", provinceSlug: "karnali", lat: 28.6, lon: 81.6167, elevationM: 665, mode: "FLIGHT", isOvernight: true },
      { name: "Manma, Kalikot", district: "Kalikot", provinceSlug: "karnali", lat: 29.146, lon: 81.612, elevationM: 1650, mode: "ROAD", isOvernight: true },
      { name: "Pachal Waterfall Base", district: "Kalikot", provinceSlug: "karnali", lat: 29.22, lon: 81.65, elevationM: 1850, mode: "TREK", isOvernight: true },
      { name: "Kathmandu", district: "Kathmandu", provinceSlug: "bagmati", lat: 27.7172, lon: 85.324, elevationM: 1400, mode: "FLIGHT", isEnd: true },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Fly Kathmandu to Surkhet", altitude: 665, note: "Fly to Birendranagar, brief visit around Bulbule Lake/town, and prepare for the Karnali Highway drive.", accommodation: "Hotel in Surkhet", transport: "Flight" },
      { dayOrder: 2, dayLabel: "Day 2", title: "Drive Surkhet to Manma, Kalikot", altitude: 1650, note: "Full-day scenic 4WD drive along the Karnali Highway through Dailekh ridges to Manma.", accommodation: "Local lodge in Manma", transport: "4WD Jeep" },
      { dayOrder: 3, dayLabel: "Day 3", title: "Drive Manma to Pachal Jharna Trailhead", altitude: 1500, note: "Follow the Karnali Corridor road north to Pachal Jharna Rural Municipality.", accommodation: "Basic local guesthouse/homestay", transport: "4WD Jeep" },
      { dayOrder: 4, dayLabel: "Day 4", title: "Hike to Pachal Waterfall (381 m) & Return to Manma", altitude: 1850, note: "1.5–2 hr uphill stone-step hike to the base & viewpoints of Nepal's tallest waterfall. Hike down and drive back to Manma.", accommodation: "Local lodge in Manma", transport: "Trek & 4WD Jeep" },
      { dayOrder: 5, dayLabel: "Day 5", title: "Drive Manma Back to Surkhet", altitude: 665, note: "Return drive along the Karnali Highway to Birendranagar.", accommodation: "Hotel in Surkhet", transport: "4WD Jeep" },
      { dayOrder: 6, dayLabel: "Day 6", title: "Fly Surkhet to Kathmandu", altitude: 1400, note: "Morning/afternoon return flight to Kathmandu and hotel transfer.", accommodation: "Departure / own arrangement", transport: "Flight" },
    ],
    departures: [
      { startDate: "2027-04-06", endDate: "2027-04-11", notes: "Spring Window — Open / On Request" },
      { startDate: "2027-09-20", endDate: "2027-09-25", notes: "Peak Post-Monsoon Flow — Open / On Request" },
      { startDate: "2027-10-20", endDate: "2027-10-25", notes: "Autumn Clear Skies — Open / On Request" },
    ],
    faqs: [
      { question: "How tall is Pachal Waterfall?", answer: "Pachal Jharana in northern Kalikot is officially measured at 381 meters, making it Nepal's tallest waterfall." },
      { question: "When is the water flow strongest?", answer: "August through November offers the strongest post-monsoon flow; March–May offers pleasant dry hiking conditions." },
    ],
  },
];

async function main() {
  assertDatabaseSafety();

  const provinces = await prisma.province.findMany();
  const provBySlug = new Map(provinces.map((p) => [p.slug, p]));
  const nepalCollection = await prisma.destinationCollection.findUnique({
    where: { slug: "nepal" },
  });

  let created = 0;
  let updated = 0;

  for (const t of TOURS) {
    const primaryProv = provBySlug.get(t.primaryProvinceSlug);
    if (!primaryProv) throw new Error(`Province not found: ${t.primaryProvinceSlug}`);

    const existing = await prisma.trip.findUnique({ where: { slug: t.slug } });

    const tripData = {
      name: t.name,
      country: "nepal",
      categories: t.categories,
      region: t.region,
      area: t.area,
      image: t.image,
      gallery: t.gallery,
      ogImage: t.image,
      days: t.days,
      durationNights: t.durationNights,
      maxAltitude: t.maxAltitude,
      altitudeApplies: t.altitudeApplies,
      difficulty: t.difficulty,
      difficultyApproved: true,
      price: 0,
      priceUsd: 0,
      priceConfirmed: false,
      groupMax: t.groupMax,
      seasonMonths: t.seasonMonths,
      startPoint: t.startPoint,
      endPoint: t.endPoint,
      tagline: t.tagline,
      overview: t.overview,
      routeSummary: t.routeSummary,
      highlights: t.highlights,
      includes: t.includes,
      excludes: t.excludes,
      accommodationSummary: t.accommodationSummary,
      mealsSummary: t.mealsSummary,
      transportSummary: t.transportSummary,
      validationNotes: t.validationNotes,
      catalogueCode: t.catalogueCode,
      packageType: t.packageType,
      primaryProvinceId: primaryProv.id,
      isPublished: true,
      workflowStage: PackageWorkflowStage.PUBLISHED,
      sourceStatus: PackageSourceStatus.CLIENT_CONFIRMED,
      imageVerified: true,
      imageProvider: "User Upload",
      imageLicense: "Provided by Go Nepal client",
      imageCheckedAt: "2026-12-30",
      metaTitle: t.metaTitle,
      metaDescription: t.metaDescription,
    };

    const trip = existing
      ? await prisma.trip.update({ where: { id: existing.id }, data: tripData })
      : await prisma.trip.create({ data: { slug: t.slug, ...tripData } });

    if (existing) updated++;
    else created++;

    // Reset & rebuild child records idempotently
    await prisma.tripProvince.deleteMany({ where: { tripId: trip.id } });
    await prisma.tripProvince.create({
      data: {
        tripId: trip.id,
        provinceId: primaryProv.id,
        relationType: ProvinceRelationType.PRIMARY,
        sortOrder: 0,
      },
    });
    for (let i = 0; i < t.secondaryProvinceSlugs.length; i++) {
      const sp = provBySlug.get(t.secondaryProvinceSlugs[i]);
      if (sp) {
        await prisma.tripProvince.create({
          data: {
            tripId: trip.id,
            provinceId: sp.id,
            relationType: ProvinceRelationType.INCLUDES_STOP,
            sortOrder: i + 1,
          },
        });
      }
    }

    if (nepalCollection) {
      await prisma.tripCollection.upsert({
        where: {
          tripId_collectionId: { tripId: trip.id, collectionId: nepalCollection.id },
        },
        update: { isPrimary: true },
        create: {
          tripId: trip.id,
          collectionId: nepalCollection.id,
          isPrimary: true,
          sortOrder: 10,
        },
      });
    }

    await prisma.tripRouteStop.deleteMany({ where: { tripId: trip.id } });
    for (let i = 0; i < t.stops.length; i++) {
      const s = t.stops[i];
      await prisma.tripRouteStop.create({
        data: {
          tripId: trip.id,
          stopOrder: i + 1,
          name: s.name,
          district: s.district,
          provinceSlug: s.provinceSlug,
          latitude: s.lat,
          longitude: s.lon,
          elevationM: s.elevationM ?? null,
          segmentMode: s.mode,
          country: "Nepal",
          isStart: Boolean(s.isStart),
          isEnd: Boolean(s.isEnd),
          isOvernight: Boolean(s.isOvernight),
          stayNote: s.stayNote ?? null,
        },
      });
    }

    await prisma.tripItineraryDay.deleteMany({ where: { tripId: trip.id } });
    for (const d of t.itinerary) {
      await prisma.tripItineraryDay.create({
        data: {
          tripId: trip.id,
          dayOrder: d.dayOrder,
          dayLabel: d.dayLabel,
          title: d.title,
          altitude: d.altitude,
          note: d.note,
          accommodation: d.accommodation ?? null,
          transport: d.transport ?? null,
        },
      });
    }

    await prisma.tripDeparture.deleteMany({ where: { tripId: trip.id } });
    for (const dep of t.departures) {
      await prisma.tripDeparture.create({
        data: {
          tripId: trip.id,
          startDate: new Date(`${dep.startDate}T00:00:00.000Z`),
          endDate: new Date(`${dep.endDate}T00:00:00.000Z`),
          seatsTotal: t.groupMax,
          seatsBooked: 0,
          status: DepartureStatus.OPEN,
          notes: dep.notes,
        },
      });
    }

    await prisma.tripFaq.deleteMany({ where: { tripId: trip.id } });
    for (let i = 0; i < t.faqs.length; i++) {
      await prisma.tripFaq.create({
        data: {
          tripId: trip.id,
          question: t.faqs[i].question,
          answer: t.faqs[i].answer,
          sortOrder: i,
        },
      });
    }
  }

  console.log(JSON.stringify({ created, updated, totalProcessed: TOURS.length }));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
