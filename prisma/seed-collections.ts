import { PrismaClient, RouteSegmentMode } from "@prisma/client";

function assertLocalDatabaseOnly() {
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

const COLLECTIONS = [
  {
    slug: "nepal",
    title: "Nepal Tours",
    shortLabel: "Nepal",
    description:
      "Cultural heritage, Himalayan treks, wildlife safaris, and sacred pilgrimages across all seven official provinces of Nepal.",
    heroHeading: "Discover Nepal Tours & Himalayan Journeys",
    heroIntro:
      "Explore verified tours, treks, pilgrimage circuits, and wildlife reserves across Koshi, Madhesh, Bagmati, Gandaki, Lumbini, Karnali, and Sudurpashchim provinces.",
    heroImage: "/images/collections/nepal-tours.jpg",
    navImage: "/images/collections/nepal-tours.jpg",
    imageRelevanceVerified: true,
    imageSourceVerified: false,
    imageLicenseVerified: false,
    imageAttribution:
      "Client-uploaded destination photograph (Phewa Lake & Machhapuchhre, Pokhara, Gandaki Province, Nepal). Source URL & copyright license require admin verification before commercial publication.",
    metaTitle: "Nepal Tours & Province-Wise Travel Packages | Go Nepal",
    metaDescription:
      "Explore Nepal tours, trekking routes, wildlife safaris, and pilgrimage circuits organized across all seven official provinces of Nepal.",
    travelRequirementsNote: null,
    highlights: [
      "All 7 official provinces of Nepal connected via one canonical catalogue",
      "UNESCO heritage sites, Himalayan trekking regions & Terai national parks",
      "Private vehicle rental & custom multi-day itineraries available",
    ],
    faqs: [
      {
        question: "How are Nepal tours organized on Go Nepal?",
        answer:
          "Nepal tours are linked to their actual geographical provinces (Koshi, Madhesh, Bagmati, Gandaki, Lumbini, Karnali, and Sudurpashchim) rather than only the departure city.",
      },
      {
        question: "Can a multi-province tour appear in more than one province?",
        answer:
          "Yes. Cross-province journeys use many-to-many province associations so each package keeps one canonical URL with no duplicate records.",
      },
    ],
    sortOrder: 1,
    featuredInNav: true,
    isActive: true,
  },
  {
    slug: "india",
    title: "India Tours",
    shortLabel: "India",
    description:
      "Sacred North India pilgrimage and heritage circuits covering Delhi, Kurukshetra, Jaipur, Mathura, Vrindavan, Ayodhya, and Varanasi.",
    heroHeading: "India Tours & Sacred Pilgrimage Circuits",
    heroIntro:
      "Structured North India cultural and spiritual circuits organized by Indian state—National Capital Territory of Delhi, Haryana, Rajasthan, and Uttar Pradesh.",
    heroImage: "/images/collections/india-tours.jpg",
    navImage: "/images/collections/india-tours.jpg",
    imageRelevanceVerified: true,
    imageSourceVerified: false,
    imageLicenseVerified: false,
    imageAttribution:
      "Client-uploaded destination photograph (Taj Mahal, Agra & Hawa Mahal, Jaipur, India). Source URL & copyright license require admin verification before commercial publication.",
    metaTitle: "India Tours | Delhi, Jaipur, Mathura, Ayodhya & Varanasi | Go Nepal",
    metaDescription:
      "Explore North India pilgrimage and heritage tours covering Delhi, Kurukshetra, Jaipur, Mathura, Vrindavan, Ayodhya, and Varanasi.",
    travelRequirementsNote:
      "Passport, visa, and temple-entry guidelines vary by nationality and travel dates. Confirm current entry and transport requirements with our team before booking.",
    highlights: [
      "Krishna & Braj Pilgrimage (Mathura, Vrindavan, Gokul, Govardhan, Barsana)",
      "Ayodhya & Kashi circuit with optional Prayagraj stop",
      "Golden & Heritage North India: Delhi, Kurukshetra & Jaipur",
    ],
    faqs: [
      {
        question: "Are the new India tour itineraries confirmed packages?",
        answer:
          "Draft North India itineraries are currently marked PROPOSED for admin review. Final transport, hotel selections, and pricing are confirmed on enquiry.",
      },
      {
        question: "Can India tours start from Kathmandu or Delhi?",
        answer:
          "Starting and ending cities are specified explicitly on each route variant. Cross-border flights or overland extensions can be quoted on request.",
      },
    ],
    sortOrder: 2,
    featuredInNav: true,
    isActive: true,
  },
  {
    slug: "tibet",
    title: "Tibet Tours",
    shortLabel: "Tibet",
    description:
      "Overland and flight journeys into the Tibet Autonomous Region, China—Lhasa, Gyantse, Shigatse, Yamdrok Lake, Namtso, and Everest North Base Camp.",
    heroHeading: "Tibet Tours — Roof of the World",
    heroIntro:
      "Explore Lhasa's sacred monasteries, turquoise plateau lakes, and the Everest North Base Camp corridor inside the Tibet Autonomous Region, China.",
    heroImage: "/images/collections/tibet-potala.jpg",
    navImage: "/images/collections/tibet-potala.jpg",
    imageRelevanceVerified: true,
    imageSourceVerified: false,
    imageLicenseVerified: false,
    imageAttribution:
      "Client-uploaded destination photograph (Potala Palace, Lhasa, Tibet Autonomous Region, China). Source URL & copyright license require admin verification before commercial publication.",
    metaTitle: "Tibet Tours | Lhasa, Shigatse, Yamdrok & Everest North | Go Nepal",
    metaDescription:
      "Discover Tibet Autonomous Region tours from Kathmandu or Lhasa covering Potala Palace, Yamdrok Lake, Shigatse, Gyantse, Namtso, and Rongbuk / Everest North Base Camp.",
    travelRequirementsNote:
      "Tibet Travel Permits, border crossing permissions, Chinese group or individual visas, and regional access rules depend on nationality, itinerary, and current government policy. Please confirm current requirements with Go Nepal before booking.",
    highlights: [
      "Separate road (Gyirong overland) and air (Kathmandu–Lhasa) route variants",
      "Lhasa heritage: Potala Palace, Jokhang Temple, Drepung & Sera monasteries",
      "High-altitude lakes (Yamdrok & Namtso) and Rongbuk / Everest North Base Camp",
    ],
    faqs: [
      {
        question: "Do I need a Tibet Travel Permit to visit Lhasa?",
        answer:
          "Permit, visa, and border-crossing rules depend on your nationality, chosen route, and current government policies. Confirm up-to-date requirements with our desk prior to booking.",
      },
      {
        question: "Is Tibet Tours separate from Kailash Tours?",
        answer:
          "Yes. Both are geographically in the Tibet Autonomous Region, China, but Kailash Tours is presented as its own specialist pilgrimage collection.",
      },
    ],
    sortOrder: 3,
    featuredInNav: true,
    isActive: true,
  },
  {
    slug: "kailash",
    title: "Kailash Tours",
    shortLabel: "Kailash",
    description:
      "Specialist Mount Kailash & Lake Manasarovar pilgrimage routes in Ngari Prefecture, Tibet Autonomous Region, China—via Gyirong, Saga, and Darchen.",
    heroHeading: "Mount Kailash & Lake Manasarovar Yatra",
    heroIntro:
      "Sacred high-altitude pilgrimage journeys to Mount Kailash and Lake Manasarovar (Ngari Prefecture, Burang / Purang County, Tibet Autonomous Region, China), starting from Kathmandu or connecting overland via Gyirong.",
    heroImage: "/images/collections/kailash-manasarovar.jpg",
    navImage: "/images/collections/kailash-manasarovar.jpg",
    imageRelevanceVerified: true,
    imageSourceVerified: false,
    imageLicenseVerified: false,
    imageAttribution:
      "Client-uploaded destination photograph (Mount Kailash & Lake Manasarovar, Ngari Prefecture, Tibet Autonomous Region, China). Source URL & copyright license require admin verification before commercial publication.",
    metaTitle: "Kailash Tours | Mount Kailash & Lake Manasarovar Yatra | Go Nepal",
    metaDescription:
      "Specialist Mount Kailash and Lake Manasarovar pilgrimage tours in Ngari Prefecture, Tibet (China), including overland Yatra, 3-day Kora details, and altitude preparation.",
    travelRequirementsNote:
      "Mount Kailash lies in Ngari Prefecture, Tibet Autonomous Region, China—not in Nepal. High-altitude pilgrimage requires gradual acclimatization, medical clearance, and current Tibet/Ali permits & Chinese visa arrangements. Policies depend on nationality and season; confirm current requirements before booking.",
    highlights: [
      "Geographically located in Ngari Prefecture, Burang / Purang County, Tibet, China",
      "Distinct coverage for full Overland Yatra, 3-day Kora segment & Manasarovar-only journeys",
      "High-altitude acclimatization, Dolma La Pass safety & emergency support planning",
    ],
    faqs: [
      {
        question: "Where is Mount Kailash geographically located?",
        answer:
          "Mount Kailash is located in Burang (Purang) County, Ngari Prefecture, Tibet Autonomous Region, China. Even when a yatra begins in Kathmandu, Nepal, the pilgrimage destination itself is in Tibet, China.",
      },
      {
        question: "Is the Kailash Kora suitable for every traveller?",
        answer:
          "No. The Kailash Kora reaches extreme high altitude around Dolma La Pass and requires physical preparation, medical consultation, and gradual acclimatization.",
      },
    ],
    sortOrder: 4,
    featuredInNav: true,
    isActive: true,
  },
];

const EVIDENCE_ITEMS = [
  {
    code: "IND-UPT-01",
    title: "Uttar Pradesh Tourism — Official Destination Guides",
    url: "https://uptourism.gov.in/",
    publisher: "Department of Tourism, Government of Uttar Pradesh",
    sourceType: "official",
    notes: "Geographical reference for Mathura, Vrindavan, Ayodhya, Prayagraj, Varanasi, and Sarnath.",
  },
  {
    code: "IND-RAJ-01",
    title: "Rajasthan Tourism — Jaipur & Amber Fort",
    url: "https://www.tourism.rajasthan.gov.in/",
    publisher: "Department of Tourism, Government of Rajasthan",
    sourceType: "official",
    notes: "Geographical reference for Jaipur, Hawa Mahal, and Amber Fort.",
  },
  {
    code: "TIB-GEO-01",
    title: "Tibet Autonomous Region — Major Heritage & Geographic Corridor",
    url: "https://whc.unesco.org/en/list/707/",
    publisher: "UNESCO World Heritage Centre",
    sourceType: "official",
    notes: "Reference for Historic Ensemble of the Potala Palace, Lhasa, Tibet Autonomous Region, China.",
  },
];

interface DraftStopInput {
  name: string;
  country: string;
  adminRegion: string;
  prefectureDistrict: string;
  locality: string;
  accessHub?: string;
  destinationRole: "ORIGIN" | "PRIMARY" | "STOP" | "OPTIONAL" | "DESTINATION" | "END";
  isOptional?: boolean;
  isStart?: boolean;
  isEnd?: boolean;
  isOvernight?: boolean;
  latitude?: number;
  longitude?: number;
  elevationM?: number;
  segmentMode: RouteSegmentMode;
  stayNote?: string;
}

interface DraftPackageInput {
  slug: string;
  catalogueCode: string;
  name: string;
  country: string;
  collectionSlug: "india" | "tibet" | "kailash";
  categories: string[];
  area: string;
  image: string;
  imageVerified: boolean;
  imageProvider: string;
  imageLicense: string;
  days: number;
  durationNights: number;
  maxAltitude: number;
  altitudeApplies: boolean;
  difficulty: string;
  startPoint: string;
  endPoint: string;
  tagline: string;
  overview: string;
  routeSummary: string;
  variantDifference: string;
  packageFamilySlug: string;
  transportSummary: string;
  accommodationSummary: string;
  mealsSummary: string;
  highlights: string[];
  evidenceCodes: string[];
  stops: DraftStopInput[];
  itinerary: { dayOrder: number; dayLabel: string; title: string; description: string; altitude?: string }[];
  faqs: { question: string; answer: string }[];
}

const DRAFT_PACKAGES: DraftPackageInput[] = [
  // ── INDIA TOURS (All PROPOSED & UNPUBLISHED) ──────────────────────────────
  {
    slug: "krishna-braj-pilgrimage-tour",
    catalogueCode: "IND-01",
    name: "Krishna & Braj Pilgrimage Tour",
    country: "india",
    collectionSlug: "india",
    categories: ["tours", "pilgrimage"],
    area: "Uttar Pradesh, India",
    image: "/images/collections/india-collage.jpg",
    imageVerified: false,
    imageProvider: "user-uploaded",
    imageLicense: "Unverified — confirm copyright before publishing",
    days: 3,
    durationNights: 2,
    maxAltitude: 0,
    altitudeApplies: false,
    difficulty: "Easy",
    startPoint: "Delhi",
    endPoint: "Delhi",
    tagline: "Sacred Braj circuit through Mathura, Vrindavan, Gokul, Govardhan, and Barsana.",
    overview:
      "Proposed draft itinerary exploring the sacred Braj region of Uttar Pradesh, India. Covers Shri Krishna Janmabhoomi and Dwarkadhish Temple in Mathura, major temples in Vrindavan, and surrounding pilgrimage towns of Gokul, Govardhan, and Barsana. Exact hotel selections, temple darshan schedules, and pricing require admin confirmation before publishing.",
    routeSummary: "Delhi → Mathura → Vrindavan → Gokul → Govardhan → Barsana → Delhi",
    variantDifference: "Focused Braj pilgrimage circuit (separate from Ayodhya & Kashi).",
    packageFamilySlug: "north-india-pilgrimage",
    transportSummary: "Private road vehicle (exact category & travel time confirmed on enquiry).",
    accommodationSummary: "To be confirmed by admin prior to publishing.",
    mealsSummary: "To be confirmed by admin prior to publishing.",
    highlights: [
      "Mathura: Krishna Janmabhoomi & Dwarkadhish Temple corridor",
      "Vrindavan: Banke Bihari, Prem Mandir & ISKCON heritage circuit",
      "Optional day excursions to Gokul, Govardhan & Barsana",
    ],
    evidenceCodes: ["IND-UPT-01"],
    stops: [
      { name: "Delhi", country: "India", adminRegion: "National Capital Territory of Delhi", prefectureDistrict: "New Delhi", locality: "Delhi", destinationRole: "ORIGIN", isStart: true, latitude: 28.6139, longitude: 77.209, segmentMode: "ROAD" },
      { name: "Mathura", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Mathura", locality: "Mathura", destinationRole: "PRIMARY", isOvernight: true, latitude: 27.4924, longitude: 77.6737, segmentMode: "ROAD", stayNote: "Proposed overnight stop" },
      { name: "Vrindavan", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Mathura", locality: "Vrindavan", destinationRole: "DESTINATION", isOvernight: true, latitude: 27.5806, longitude: 77.7006, segmentMode: "ROAD", stayNote: "Proposed overnight stop" },
      { name: "Gokul", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Mathura", locality: "Gokul", destinationRole: "STOP", latitude: 27.4416, longitude: 77.7243, segmentMode: "ROAD" },
      { name: "Govardhan", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Mathura", locality: "Govardhan", destinationRole: "STOP", latitude: 27.4969, longitude: 77.4654, segmentMode: "ROAD" },
      { name: "Barsana", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Mathura", locality: "Barsana", destinationRole: "OPTIONAL", isOptional: true, latitude: 27.6499, longitude: 77.3792, segmentMode: "ROAD" },
      { name: "Delhi", country: "India", adminRegion: "National Capital Territory of Delhi", prefectureDistrict: "New Delhi", locality: "Delhi", destinationRole: "END", isEnd: true, latitude: 28.6139, longitude: 77.209, segmentMode: "ROAD" },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Delhi to Mathura", description: "Depart Delhi by road to Mathura (Uttar Pradesh). Visit key shrines subject to temple timings. Overnight Mathura (proposed)." },
      { dayOrder: 2, dayLabel: "Day 2", title: "Vrindavan, Gokul & Govardhan", description: "Explore Vrindavan temples and nearby Gokul / Govardhan pilgrimage sites; optional Barsana visit depending on schedule. Overnight Vrindavan (proposed)." },
      { dayOrder: 3, dayLabel: "Day 3", title: "Return to Delhi", description: "Morning darshan and drive back to Delhi for onward departure." },
    ],
    faqs: [
      { question: "Are Barsana and Gokul mandatory stops?", answer: "Barsana is flagged optional so travellers can adjust pacing based on temple timings and daylight." },
    ],
  },
  {
    slug: "ayodhya-kashi-pilgrimage-tour",
    catalogueCode: "IND-02",
    name: "Ayodhya & Kashi Pilgrimage Tour",
    country: "india",
    collectionSlug: "india",
    categories: ["tours", "pilgrimage"],
    area: "Uttar Pradesh, India",
    image: "/images/provinces/image-pending-verification.svg",
    imageVerified: false,
    imageProvider: "placeholder",
    imageLicense: "Pending verified destination-specific photograph",
    days: 4,
    durationNights: 3,
    maxAltitude: 0,
    altitudeApplies: false,
    difficulty: "Easy",
    startPoint: "Ayodhya",
    endPoint: "Varanasi",
    tagline: "Sacred Uttar Pradesh route connecting Ayodhya, optional Prayagraj, Varanasi, and Sarnath.",
    overview:
      "Proposed draft pilgrimage package linking Ayodhya and Varanasi (Kashi) with Sarnath, plus an optional stop at Prayagraj (Triveni Sangam). Travel times, train/flight/road options, hotels, and prices require verification before publishing.",
    routeSummary: "Ayodhya → Prayagraj (Optional) → Varanasi → Sarnath",
    variantDifference: "Focused Ayodhya & Kashi pilgrimage with optional Prayagraj.",
    packageFamilySlug: "north-india-pilgrimage",
    transportSummary: "Road / rail / air options confirmed on enquiry.",
    accommodationSummary: "To be confirmed by admin prior to publishing.",
    mealsSummary: "To be confirmed by admin prior to publishing.",
    highlights: [
      "Ayodhya: Ram Mandir & Sarayu River ghats",
      "Optional stop at Prayagraj (Triveni Sangam)",
      "Varanasi (Kashi): Ganga ghats, temple corridor & nearby Sarnath",
    ],
    evidenceCodes: ["IND-UPT-01"],
    stops: [
      { name: "Ayodhya", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Ayodhya", locality: "Ayodhya", destinationRole: "ORIGIN", isStart: true, isOvernight: true, latitude: 26.7922, longitude: 82.1998, segmentMode: "ROAD" },
      { name: "Prayagraj", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Prayagraj", locality: "Prayagraj", destinationRole: "OPTIONAL", isOptional: true, latitude: 25.4358, longitude: 81.8463, segmentMode: "ROAD" },
      { name: "Varanasi (Kashi)", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Varanasi", locality: "Varanasi", destinationRole: "PRIMARY", isOvernight: true, latitude: 25.3176, longitude: 82.9739, segmentMode: "ROAD" },
      { name: "Sarnath", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Varanasi", locality: "Sarnath", destinationRole: "END", isEnd: true, latitude: 25.3762, longitude: 83.0227, segmentMode: "ROAD" },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Arrive Ayodhya", description: "Arrive Ayodhya, visit key temple sites and Sarayu River ghats. Overnight Ayodhya (proposed)." },
      { dayOrder: 2, dayLabel: "Day 2", title: "Ayodhya to Varanasi (Optional Prayagraj)", description: "Travel toward Varanasi with an optional transit stop at Prayagraj if preferred. Overnight Varanasi (proposed)." },
      { dayOrder: 3, dayLabel: "Day 3", title: "Varanasi & Sarnath", description: "Explore Varanasi ghats and Buddhist heritage at Sarnath. Overnight Varanasi (proposed)." },
      { dayOrder: 4, dayLabel: "Day 4", title: "Departure from Varanasi", description: "Morning visit and transfer for onward departure." },
    ],
    faqs: [
      { question: "Is Prayagraj included automatically?", answer: "No, Prayagraj is marked as an optional stop and can be added to the itinerary on request." },
    ],
  },
  {
    slug: "delhi-kurukshetra-jaipur-tour",
    catalogueCode: "IND-03",
    name: "Delhi, Kurukshetra & Jaipur Tour",
    country: "india",
    collectionSlug: "india",
    categories: ["tours"],
    area: "Delhi, Haryana & Rajasthan, India",
    image: "/images/collections/india-tours.jpg",
    imageVerified: false,
    imageProvider: "user-uploaded",
    imageLicense: "Unverified — confirm copyright before publishing",
    days: 5,
    durationNights: 4,
    maxAltitude: 0,
    altitudeApplies: false,
    difficulty: "Easy",
    startPoint: "Delhi",
    endPoint: "Delhi",
    tagline: "Multi-state heritage journey linking Delhi, Kurukshetra (Haryana), and Jaipur (Rajasthan).",
    overview:
      "Proposed draft multi-state circuit across the National Capital Territory of Delhi, Haryana (Kurukshetra), and Rajasthan (Jaipur). Hotels, exact sightseeing order, and prices require admin confirmation before publishing.",
    routeSummary: "Delhi → Kurukshetra → Jaipur → Delhi",
    variantDifference: "Heritage triangle featuring Kurukshetra alongside Delhi and Jaipur.",
    packageFamilySlug: "north-india-heritage",
    transportSummary: "Private road vehicle (confirmed on enquiry).",
    accommodationSummary: "To be confirmed by admin prior to publishing.",
    mealsSummary: "To be confirmed by admin prior to publishing.",
    highlights: [
      "Delhi: National Capital heritage landmarks",
      "Kurukshetra (Haryana): Sacred Mahabharata heritage sites",
      "Jaipur (Rajasthan): Hawa Mahal & Amber Fort",
    ],
    evidenceCodes: ["IND-RAJ-01"],
    stops: [
      { name: "Delhi", country: "India", adminRegion: "National Capital Territory of Delhi", prefectureDistrict: "New Delhi", locality: "Delhi", destinationRole: "ORIGIN", isStart: true, isOvernight: true, latitude: 28.6139, longitude: 77.209, segmentMode: "ROAD" },
      { name: "Kurukshetra", country: "India", adminRegion: "Haryana", prefectureDistrict: "Kurukshetra", locality: "Kurukshetra", destinationRole: "DESTINATION", isOvernight: true, latitude: 29.9695, longitude: 76.8783, segmentMode: "ROAD" },
      { name: "Jaipur", country: "India", adminRegion: "Rajasthan", prefectureDistrict: "Jaipur", locality: "Jaipur", destinationRole: "PRIMARY", isOvernight: true, latitude: 26.9124, longitude: 75.7873, segmentMode: "ROAD" },
      { name: "Delhi", country: "India", adminRegion: "National Capital Territory of Delhi", prefectureDistrict: "New Delhi", locality: "Delhi", destinationRole: "END", isEnd: true, latitude: 28.6139, longitude: 77.209, segmentMode: "ROAD" },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Arrive Delhi", description: "Arrival in Delhi and orientation sightseeing. Overnight Delhi (proposed)." },
      { dayOrder: 2, dayLabel: "Day 2", title: "Delhi to Kurukshetra", description: "Drive to Kurukshetra (Haryana) for sacred heritage sightseeing. Overnight Kurukshetra (proposed)." },
      { dayOrder: 3, dayLabel: "Day 3", title: "Kurukshetra to Jaipur", description: "Overland transfer to Jaipur (Rajasthan). Overnight Jaipur (proposed)." },
      { dayOrder: 4, dayLabel: "Day 4", title: "Jaipur Sightseeing", description: "Visit Hawa Mahal, Amber Fort, and old city landmarks. Overnight Jaipur (proposed)." },
      { dayOrder: 5, dayLabel: "Day 5", title: "Return to Delhi", description: "Drive back to Delhi for departure." },
    ],
    faqs: [
      { question: "Can Agra be added between Jaipur and Delhi?", answer: "Yes, Agra can be added or see the Complete North India Circuit draft." },
    ],
  },
  {
    slug: "complete-north-india-circuit",
    catalogueCode: "IND-04",
    name: "Complete North India Circuit",
    country: "india",
    collectionSlug: "india",
    categories: ["tours", "pilgrimage"],
    area: "Delhi, Haryana, Rajasthan & Uttar Pradesh, India",
    image: "/images/collections/india-collage.jpg",
    imageVerified: false,
    imageProvider: "user-uploaded",
    imageLicense: "Unverified — confirm copyright before publishing",
    days: 10,
    durationNights: 9,
    maxAltitude: 0,
    altitudeApplies: false,
    difficulty: "Easy",
    startPoint: "Delhi",
    endPoint: "Varanasi",
    tagline: "Extended overland route across Delhi, Kurukshetra, Jaipur, Agra, Mathura, Vrindavan, Ayodhya, and Varanasi.",
    overview:
      "Proposed draft extended North India cultural and pilgrimage itinerary linking Delhi, Haryana, Rajasthan, and Uttar Pradesh. Exact pacing, rail/air segments, hotels, and pricing require admin review before publishing.",
    routeSummary: "Delhi → Kurukshetra → Jaipur → Agra → Mathura → Vrindavan → Ayodhya → Varanasi",
    variantDifference: "Full combined North India circuit spanning 4 states/territories.",
    packageFamilySlug: "north-india-pilgrimage",
    transportSummary: "Road / rail / air options confirmed prior to booking.",
    accommodationSummary: "To be confirmed by admin prior to publishing.",
    mealsSummary: "To be confirmed by admin prior to publishing.",
    highlights: [
      "Heritage icons: Jaipur, Agra & Delhi",
      "Sacred Braj: Mathura & Vrindavan",
      "Spiritual finale: Ayodhya & Varanasi (Kashi)",
    ],
    evidenceCodes: ["IND-UPT-01", "IND-RAJ-01"],
    stops: [
      { name: "Delhi", country: "India", adminRegion: "National Capital Territory of Delhi", prefectureDistrict: "New Delhi", locality: "Delhi", destinationRole: "ORIGIN", isStart: true, isOvernight: true, latitude: 28.6139, longitude: 77.209, segmentMode: "ROAD" },
      { name: "Kurukshetra", country: "India", adminRegion: "Haryana", prefectureDistrict: "Kurukshetra", locality: "Kurukshetra", destinationRole: "STOP", isOvernight: true, latitude: 29.9695, longitude: 76.8783, segmentMode: "ROAD" },
      { name: "Jaipur", country: "India", adminRegion: "Rajasthan", prefectureDistrict: "Jaipur", locality: "Jaipur", destinationRole: "STOP", isOvernight: true, latitude: 26.9124, longitude: 75.7873, segmentMode: "ROAD" },
      { name: "Agra", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Agra", locality: "Agra", destinationRole: "STOP", isOvernight: true, latitude: 27.1767, longitude: 78.0081, segmentMode: "ROAD" },
      { name: "Mathura", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Mathura", locality: "Mathura", destinationRole: "STOP", isOvernight: true, latitude: 27.4924, longitude: 77.6737, segmentMode: "ROAD" },
      { name: "Vrindavan", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Mathura", locality: "Vrindavan", destinationRole: "STOP", latitude: 27.5806, longitude: 77.7006, segmentMode: "ROAD" },
      { name: "Ayodhya", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Ayodhya", locality: "Ayodhya", destinationRole: "STOP", isOvernight: true, latitude: 26.7922, longitude: 82.1998, segmentMode: "ROAD" },
      { name: "Varanasi (Kashi)", country: "India", adminRegion: "Uttar Pradesh", prefectureDistrict: "Varanasi", locality: "Varanasi", destinationRole: "PRIMARY", isEnd: true, isOvernight: true, latitude: 25.3176, longitude: 82.9739, segmentMode: "ROAD" },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Arrive Delhi", description: "Arrival in Delhi. Overnight Delhi (proposed)." },
      { dayOrder: 2, dayLabel: "Day 2", title: "Delhi to Kurukshetra", description: "Explore Kurukshetra heritage sites. Overnight Kurukshetra (proposed)." },
      { dayOrder: 3, dayLabel: "Day 3", title: "Kurukshetra to Jaipur", description: "Transfer to Jaipur, Rajasthan. Overnight Jaipur (proposed)." },
      { dayOrder: 4, dayLabel: "Day 4", title: "Jaipur Heritage", description: "Sightseeing around Hawa Mahal and Amber Fort. Overnight Jaipur (proposed)." },
      { dayOrder: 5, dayLabel: "Day 5", title: "Jaipur to Agra", description: "Transfer to Agra, Uttar Pradesh. Overnight Agra (proposed)." },
      { dayOrder: 6, dayLabel: "Day 6", title: "Agra to Mathura & Vrindavan", description: "Continue to Mathura and Vrindavan sacred corridor. Overnight Mathura (proposed)." },
      { dayOrder: 7, dayLabel: "Day 7", title: "Mathura to Ayodhya", description: "Long overland or rail transfer toward Ayodhya. Overnight Ayodhya (proposed)." },
      { dayOrder: 8, dayLabel: "Day 8", title: "Ayodhya to Varanasi", description: "Transfer to Varanasi (Kashi). Overnight Varanasi (proposed)." },
      { dayOrder: 9, dayLabel: "Day 9", title: "Varanasi & Sarnath", description: "Ganga ghats and nearby Sarnath. Overnight Varanasi (proposed)." },
      { dayOrder: 10, dayLabel: "Day 10", title: "Departure from Varanasi", description: "Transfer for onward departure." },
    ],
    faqs: [
      { question: "Should this itinerary be booked as one fixed duration?", answer: "No. Duration and rail/flight legs are flexible and finalized during enquiry review." },
    ],
  },

  // ── TIBET TOURS (All PROPOSED & UNPUBLISHED) ──────────────────────────────
  {
    slug: "kathmandu-to-lhasa-overland-tour",
    catalogueCode: "TIB-01",
    name: "Kathmandu to Lhasa Overland Tour",
    country: "tibet",
    collectionSlug: "tibet",
    categories: ["tours"],
    area: "Tibet Autonomous Region, China",
    image: "/images/collections/tibet-lhasa-ridge.jpg",
    imageVerified: false,
    imageProvider: "user-uploaded",
    imageLicense: "Unverified — confirm copyright before publishing",
    days: 8,
    durationNights: 7,
    maxAltitude: 5220,
    altitudeApplies: true,
    difficulty: "Moderate",
    startPoint: "Kathmandu",
    endPoint: "Lhasa",
    tagline: "Trans-Himalayan overland crossing via Gyirong, Tingri, Shigatse, Gyantse, and Yamdrok Lake to Lhasa.",
    overview:
      "Proposed draft overland route from Kathmandu, Nepal across the Gyirong border into the Tibet Autonomous Region, China. Uses 8 days only as a planning example. Current border permissions, Tibet Travel Permits, visa policy, road status, and pricing must be verified before booking.",
    routeSummary: "Kathmandu → Gyirong → Tingri → Shigatse → Gyantse → Yamdrok Lake → Lhasa",
    variantDifference: "Overland road crossing via Gyirong (separate from Kathmandu–Lhasa flight variant).",
    packageFamilySlug: "tibet-lhasa",
    transportSummary: "Overland road transfer (confirm current border crossing arrangements).",
    accommodationSummary: "To be confirmed by admin prior to publishing.",
    mealsSummary: "To be confirmed by admin prior to publishing.",
    highlights: [
      "Cross-border journey from Nepal into Tibet Autonomous Region, China",
      "High Tibetan plateau vistas via Tingri, Shigatse & Gyantse",
      "Yamdrok Lake descent into historic Lhasa",
    ],
    evidenceCodes: ["TIB-GEO-01"],
    stops: [
      { name: "Kathmandu", country: "Nepal", adminRegion: "Bagmati Province", prefectureDistrict: "Kathmandu", locality: "Kathmandu", destinationRole: "ORIGIN", isStart: true, latitude: 27.7172, longitude: 85.324, segmentMode: "ROAD" },
      { name: "Gyirong", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Gyirong", destinationRole: "STOP", isOvernight: true, latitude: 28.4046, longitude: 85.3496, elevationM: 2700, segmentMode: "ROAD" },
      { name: "Tingri", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Tingri", destinationRole: "STOP", isOvernight: true, latitude: 28.6596, longitude: 87.1206, elevationM: 4300, segmentMode: "ROAD" },
      { name: "Shigatse", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Shigatse", destinationRole: "STOP", isOvernight: true, latitude: 29.2675, longitude: 88.8806, elevationM: 3840, segmentMode: "ROAD" },
      { name: "Gyantse", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Gyantse", destinationRole: "STOP", latitude: 28.9087, longitude: 89.6056, elevationM: 3980, segmentMode: "ROAD" },
      { name: "Yamdrok Lake", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shannan Prefecture", locality: "Yamdrok", destinationRole: "STOP", latitude: 28.9439, longitude: 90.6789, elevationM: 4441, segmentMode: "ROAD" },
      { name: "Lhasa", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Lhasa Prefecture", locality: "Lhasa", destinationRole: "PRIMARY", isEnd: true, isOvernight: true, latitude: 29.6525, longitude: 91.1721, elevationM: 3650, segmentMode: "ROAD" },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Kathmandu to Gyirong Border", description: "Overland drive toward Nepal–China border and Gyirong (subject to border permissions)." },
      { dayOrder: 2, dayLabel: "Day 2", title: "Gyirong Acclimatization", description: "Gradual plateau acclimatization in Gyirong. Overnight Gyirong (proposed)." },
      { dayOrder: 3, dayLabel: "Day 3", title: "Gyirong to Tingri", description: "Ascend onto the Tibetan plateau toward Tingri. Overnight Tingri (proposed)." },
      { dayOrder: 4, dayLabel: "Day 4", title: "Tingri to Shigatse", description: "Drive to Shigatse (Tashilhunpo Monastery corridor). Overnight Shigatse (proposed)." },
      { dayOrder: 5, dayLabel: "Day 5", title: "Shigatse via Gyantse & Yamdrok to Lhasa", description: "Scenic plateau route via Gyantse and Yamdrok Lake to Lhasa. Overnight Lhasa (proposed)." },
      { dayOrder: 6, dayLabel: "Day 6", title: "Lhasa Heritage Sightseeing", description: "Explore Potala Palace, Jokhang Temple, and Barkhor circuit (permit timing confirmed locally)." },
      { dayOrder: 7, dayLabel: "Day 7", title: "Lhasa Monasteries", description: "Drepung and Sera Monastery cultural visits. Overnight Lhasa (proposed)." },
      { dayOrder: 8, dayLabel: "Day 8", title: "Departure from Lhasa", description: "Transfer for onward flight or rail departure." },
    ],
    faqs: [
      { question: "Are border rules fixed year-round?", answer: "No. Permit, visa, and border-crossing policies change periodically and depend on nationality. Confirm current status before booking." },
    ],
  },
  {
    slug: "tibet-lakes-and-monasteries-tour",
    catalogueCode: "TIB-02",
    name: "Tibet Lakes & Monasteries Tour",
    country: "tibet",
    collectionSlug: "tibet",
    categories: ["tours"],
    area: "Tibet Autonomous Region, China",
    image: "/images/collections/tibet-potala.jpg",
    imageVerified: false,
    imageProvider: "user-uploaded",
    imageLicense: "Unverified — confirm copyright before publishing",
    days: 7,
    durationNights: 6,
    maxAltitude: 4718,
    altitudeApplies: true,
    difficulty: "Moderate",
    startPoint: "Lhasa",
    endPoint: "Lhasa",
    tagline: "Highland circuit connecting Lhasa, Yamdrok Lake, Gyantse, Shigatse, and Namtso Lake.",
    overview:
      "Proposed draft cultural and scenic lake loop starting and ending in Lhasa, Tibet Autonomous Region, China. Entry permits, seasonal road access to Namtso Lake, and pricing require confirmation prior to publishing.",
    routeSummary: "Lhasa → Yamdrok Lake → Gyantse → Shigatse → Namtso Lake → Lhasa",
    variantDifference: "Lhasa arrival/departure loop focused on sacred plateau lakes.",
    packageFamilySlug: "tibet-lakes",
    transportSummary: "Private licensed Tibet tour vehicle (confirmed on enquiry).",
    accommodationSummary: "To be confirmed by admin prior to publishing.",
    mealsSummary: "To be confirmed by admin prior to publishing.",
    highlights: [
      "Lhasa monasteries & UNESCO Potala Palace",
      "Turquoise waters of Yamdrok Lake",
      "Seasonal excursion to high-altitude Namtso Lake",
    ],
    evidenceCodes: ["TIB-GEO-01"],
    stops: [
      { name: "Lhasa", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Lhasa Prefecture", locality: "Lhasa", destinationRole: "ORIGIN", isStart: true, isOvernight: true, latitude: 29.6525, longitude: 91.1721, elevationM: 3650, segmentMode: "ROAD" },
      { name: "Yamdrok Lake", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shannan Prefecture", locality: "Yamdrok", destinationRole: "STOP", latitude: 28.9439, longitude: 90.6789, elevationM: 4441, segmentMode: "ROAD" },
      { name: "Gyantse", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Gyantse", destinationRole: "STOP", latitude: 28.9087, longitude: 89.6056, elevationM: 3980, segmentMode: "ROAD" },
      { name: "Shigatse", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Shigatse", destinationRole: "STOP", isOvernight: true, latitude: 29.2675, longitude: 88.8806, elevationM: 3840, segmentMode: "ROAD" },
      { name: "Namtso Lake", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Lhasa / Nagqu", locality: "Namtso", destinationRole: "PRIMARY", latitude: 30.7333, longitude: 90.5667, elevationM: 4718, segmentMode: "ROAD" },
      { name: "Lhasa", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Lhasa Prefecture", locality: "Lhasa", destinationRole: "END", isEnd: true, isOvernight: true, latitude: 29.6525, longitude: 91.1721, elevationM: 3650, segmentMode: "ROAD" },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Arrive Lhasa", description: "Rest and acclimatize in Lhasa." },
      { dayOrder: 2, dayLabel: "Day 2", title: "Lhasa Cultural Tour", description: "Potala Palace, Jokhang Temple, and Barkhor circuit." },
      { dayOrder: 3, dayLabel: "Day 3", title: "Lhasa to Shigatse via Yamdrok & Gyantse", description: "Scenic drive past Yamdrok Lake and Gyantse to Shigatse." },
      { dayOrder: 4, dayLabel: "Day 4", title: "Shigatse Monastery & Return Route", description: "Explore Shigatse before travelling toward Damxung / Namtso corridor." },
      { dayOrder: 5, dayLabel: "Day 5", title: "Namtso Lake Excursion", description: "Visit Namtso Lake (subject to weather and seasonal access)." },
      { dayOrder: 6, dayLabel: "Day 6", title: "Return to Lhasa", description: "Return overland to Lhasa for final evening." },
      { dayOrder: 7, dayLabel: "Day 7", title: "Departure from Lhasa", description: "Airport or railway transfer." },
    ],
    faqs: [
      { question: "Is Namtso Lake accessible in winter?", answer: "High mountain passes leading to Namtso can close due to snow; seasonal access must be confirmed prior to booking." },
    ],
  },

  // ── KAILASH TOURS (All PROPOSED & UNPUBLISHED) ────────────────────────────
  {
    slug: "mount-kailash-kora-segment",
    catalogueCode: "KAI-02",
    name: "Mount Kailash Kora (3-Day Segment)",
    country: "tibet",
    collectionSlug: "kailash",
    categories: ["pilgrimage", "trekking"],
    area: "Ngari Prefecture, Tibet Autonomous Region, China",
    image: "/images/collections/kailash-kora.jpg",
    imageVerified: false,
    imageProvider: "user-uploaded",
    imageLicense: "Unverified — confirm copyright before publishing",
    days: 3,
    durationNights: 2,
    maxAltitude: 5630,
    altitudeApplies: true,
    difficulty: "Challenging",
    startPoint: "Darchen",
    endPoint: "Darchen",
    tagline: "Dedicated 3-day high-altitude circumambulation segment around Mount Kailash from Darchen.",
    overview:
      "Proposed draft standalone documentation of the 3-day Mount Kailash Kora trekking segment (Darchen → Dirapuk → Dolma La Pass → Zutulpuk → Darchen), located in Burang / Purang County, Ngari Prefecture, Tibet Autonomous Region, China. Requires full prior acclimatization, Tibet/Ngari permits, medical preparation, and support arrangements.",
    routeSummary: "Darchen → Dirapuk Monastery → Dolma La Pass → Zutulpuk Monastery → Darchen",
    variantDifference: "3-day Kora trekking segment ONLY (distinct from the full Kathmandu Overland Yatra).",
    packageFamilySlug: "kailash-yatra",
    transportSummary: "On-foot high-altitude trekking (support logistics confirmed on enquiry).",
    accommodationSummary: "Basic pilgrim guesthouses / seasonal camp (confirm locally).",
    mealsSummary: "To be confirmed by admin prior to publishing.",
    highlights: [
      "Start & finish at gateway town Darchen (Ngari Prefecture, China)",
      "Dirapuk Monastery beneath the dramatic North Face of Mount Kailash",
      "High-altitude crossing of Dolma La Pass down to Zutulpuk Monastery",
    ],
    evidenceCodes: ["TIB-GEO-01"],
    stops: [
      { name: "Darchen", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Ngari Prefecture (Burang County)", locality: "Darchen", accessHub: "Darchen", destinationRole: "ORIGIN", isStart: true, isOvernight: true, latitude: 30.9765, longitude: 81.2874, elevationM: 4675, segmentMode: "TREK" },
      { name: "Dirapuk Monastery", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Ngari Prefecture (Burang County)", locality: "Dirapuk", accessHub: "Darchen", destinationRole: "STOP", isOvernight: true, latitude: 31.1142, longitude: 81.3092, elevationM: 5080, segmentMode: "TREK" },
      { name: "Dolma La Pass", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Ngari Prefecture (Burang County)", locality: "Dolma La", accessHub: "Darchen", destinationRole: "PRIMARY", latitude: 31.0875, longitude: 81.3782, elevationM: 5630, segmentMode: "TREK" },
      { name: "Zutulpuk Monastery", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Ngari Prefecture (Burang County)", locality: "Zutulpuk", accessHub: "Darchen", destinationRole: "STOP", isOvernight: true, latitude: 31.0231, longitude: 81.3917, elevationM: 4790, segmentMode: "TREK" },
      { name: "Darchen", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Ngari Prefecture (Burang County)", locality: "Darchen", accessHub: "Darchen", destinationRole: "END", isEnd: true, latitude: 30.9765, longitude: 81.2874, elevationM: 4675, segmentMode: "TREK" },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Darchen to Dirapuk Monastery", description: "Trek along the western valley toward Dirapuk beneath the north face of Mount Kailash.", altitude: "5,080 m" },
      { dayOrder: 2, dayLabel: "Day 2", title: "Dirapuk over Dolma La Pass to Zutulpuk", description: "Strenuous high-altitude crossing of Dolma La Pass descending toward Zutulpuk Monastery.", altitude: "5,630 m" },
      { dayOrder: 3, dayLabel: "Day 3", title: "Zutulpuk to Darchen", description: "Final valley walk completing the Kora back to Darchen.", altitude: "4,675 m" },
    ],
    faqs: [
      { question: "Is this the complete yatra from Kathmandu?", answer: "No. This is strictly the 3-day Kora trekking segment starting and ending in Darchen, Tibet, China." },
    ],
  },
  {
    slug: "lake-manasarovar-pilgrimage-tour",
    catalogueCode: "KAI-03",
    name: "Lake Manasarovar Pilgrimage (Overland)",
    country: "tibet",
    collectionSlug: "kailash",
    categories: ["pilgrimage", "tours"],
    area: "Ngari Prefecture, Tibet Autonomous Region, China",
    image: "/images/collections/kailash-manasarovar.jpg",
    imageVerified: false,
    imageProvider: "user-uploaded",
    imageLicense: "Unverified — confirm copyright before publishing",
    days: 8,
    durationNights: 7,
    maxAltitude: 4590,
    altitudeApplies: true,
    difficulty: "Moderate",
    startPoint: "Kathmandu",
    endPoint: "Kathmandu",
    tagline: "Sacred Lake Manasarovar overland pilgrimage without the strenuous 3-day Kailash Kora.",
    overview:
      "Proposed draft pilgrimage focusing on Lake Manasarovar in Ngari Prefecture, Tibet Autonomous Region, China, overland from Kathmandu via Gyirong and Saga. Designed as a separate variant for pilgrims who do not attempt the high-altitude Dolma La Pass Kora. Requires medical clearance and current border/permit confirmation.",
    routeSummary: "Kathmandu → Gyirong → Saga → Lake Manasarovar → return via Saga & Gyirong",
    variantDifference: "Overland pilgrimage to Lake Manasarovar only (no 3-day Kora).",
    packageFamilySlug: "kailash-yatra",
    transportSummary: "Overland road vehicle (border access confirmed on enquiry).",
    accommodationSummary: "To be confirmed by admin prior to publishing.",
    mealsSummary: "To be confirmed by admin prior to publishing.",
    highlights: [
      "Sacred shoreline of Lake Manasarovar with Mount Kailash horizon views",
      "Avoids the extreme Dolma La Pass trekking segment",
      "Gradual overland ascent via Gyirong & Saga",
    ],
    evidenceCodes: ["TIB-GEO-01"],
    stops: [
      { name: "Kathmandu", country: "Nepal", adminRegion: "Bagmati Province", prefectureDistrict: "Kathmandu", locality: "Kathmandu", destinationRole: "ORIGIN", isStart: true, latitude: 27.7172, longitude: 85.324, segmentMode: "ROAD" },
      { name: "Gyirong", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Gyirong", destinationRole: "STOP", isOvernight: true, latitude: 28.4046, longitude: 85.3496, elevationM: 2700, segmentMode: "ROAD" },
      { name: "Saga", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Saga", destinationRole: "STOP", isOvernight: true, latitude: 29.3278, longitude: 85.2315, elevationM: 4640, segmentMode: "ROAD" },
      { name: "Lake Manasarovar", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Ngari Prefecture (Burang County)", locality: "Manasarovar", accessHub: "Darchen", destinationRole: "PRIMARY", isOvernight: true, latitude: 30.6789, longitude: 81.4667, elevationM: 4590, segmentMode: "ROAD" },
      { name: "Kathmandu", country: "Nepal", adminRegion: "Bagmati Province", prefectureDistrict: "Kathmandu", locality: "Kathmandu", destinationRole: "END", isEnd: true, latitude: 27.7172, longitude: 85.324, segmentMode: "ROAD" },
    ],
    itinerary: [
      { dayOrder: 1, dayLabel: "Day 1", title: "Kathmandu to Gyirong", description: "Overland drive toward Gyirong border town." },
      { dayOrder: 2, dayLabel: "Day 2", title: "Gyirong Acclimatization", description: "Rest and adjust to altitude." },
      { dayOrder: 3, dayLabel: "Day 3", title: "Gyirong to Saga", description: "Drive across the Tibetan plateau to Saga." },
      { dayOrder: 4, dayLabel: "Day 4", title: "Saga to Lake Manasarovar", description: "Continue overland to Lake Manasarovar." },
      { dayOrder: 5, dayLabel: "Day 5", title: "Lake Manasarovar Parikrama / Darshan", description: "Sacred shoreline visit and prayers." },
      { dayOrder: 6, dayLabel: "Day 6", title: "Lake Manasarovar to Saga", description: "Begin overland return journey." },
      { dayOrder: 7, dayLabel: "Day 7", title: "Saga to Gyirong", description: "Descend to Gyirong." },
      { dayOrder: 8, dayLabel: "Day 8", title: "Return to Kathmandu", description: "Cross back into Nepal and transfer to Kathmandu." },
    ],
    faqs: [
      { question: "Is this easier than the full Kailash Kora?", answer: "Yes, it omits the 3-day high-pass trek, though Lake Manasarovar itself sits at high altitude (~4,590 m) and still requires acclimatization." },
    ],
  },
];

async function main() {
  assertLocalDatabaseOnly();

  // 1. Seed Evidence
  const evidenceByCode = new Map<string, string>();
  for (const ev of EVIDENCE_ITEMS) {
    const row = await prisma.sourceEvidence.upsert({
      where: { code: ev.code },
      update: { title: ev.title, url: ev.url, publisher: ev.publisher, notes: ev.notes },
      create: ev,
    });
    evidenceByCode.set(row.code, row.id);
  }

  // 2. Seed 4 Destination Collections
  const colBySlug = new Map<string, string>();
  for (const col of COLLECTIONS) {
    const row = await prisma.destinationCollection.upsert({
      where: { slug: col.slug },
      update: {
        title: col.title,
        shortLabel: col.shortLabel,
        description: col.description,
        heroHeading: col.heroHeading,
        heroIntro: col.heroIntro,
        heroImage: col.heroImage,
        navImage: col.navImage,
        imageRelevanceVerified: col.imageRelevanceVerified,
        imageSourceVerified: col.imageSourceVerified,
        imageLicenseVerified: col.imageLicenseVerified,
        imageAttribution: col.imageAttribution,
        metaTitle: col.metaTitle,
        metaDescription: col.metaDescription,
        travelRequirementsNote: col.travelRequirementsNote,
        highlights: col.highlights,
        faqs: col.faqs,
        featuredInNav: col.featuredInNav,
        sortOrder: col.sortOrder,
        isActive: col.isActive,
      },
      create: col,
    });
    colBySlug.set(row.slug, row.id);
  }

  // 3. Link existing Nepal trips to `nepal` collection (preserving everything untouched)
  const existingNepalTrips = await prisma.trip.findMany({
    where: { country: { equals: "nepal", mode: "insensitive" } },
    select: { id: true, slug: true, isFeatured: true, featuredOrder: true },
  });
  const nepalColId = colBySlug.get("nepal")!;
  for (const t of existingNepalTrips) {
    await prisma.tripCollection.upsert({
      where: { tripId_collectionId: { tripId: t.id, collectionId: nepalColId } },
      update: {},
      create: {
        tripId: t.id,
        collectionId: nepalColId,
        isPrimary: true,
        sortOrder: t.isFeatured ? t.featuredOrder : 50,
      },
    });
  }

  // 4. Link existing Tibet & Kailash trips (without changing their published state or URLs!)
  const tibetColId = colBySlug.get("tibet")!;
  const kailashColId = colBySlug.get("kailash")!;

  for (const slug of ["lhasa-cultural-tour", "tibet-everest-base-camp-tour"]) {
    const t = await prisma.trip.findUnique({ where: { slug }, select: { id: true } });
    if (t) {
      await prisma.tripCollection.upsert({
        where: { tripId_collectionId: { tripId: t.id, collectionId: tibetColId } },
        update: {},
        create: { tripId: t.id, collectionId: tibetColId, isPrimary: true, sortOrder: 1 },
      });
    }
  }

  // Existing Kailash Mansarovar Yatra -> Kailash Tours primary (NOT Nepal!)
  const existingKailash = await prisma.trip.findUnique({
    where: { slug: "kailash-mansarovar-yatra" },
    select: { id: true },
  });
  if (existingKailash) {
    await prisma.tripCollection.upsert({
      where: {
        tripId_collectionId: { tripId: existingKailash.id, collectionId: kailashColId },
      },
      update: { isPrimary: true },
      create: {
        tripId: existingKailash.id,
        collectionId: kailashColId,
        isPrimary: true,
        sortOrder: 1,
      },
    });

    // Ensure Kailash has accurate per-stop geography if it currently has 0 stops
    const stopCount = await prisma.tripRouteStop.count({
      where: { tripId: existingKailash.id },
    });
    if (stopCount === 0) {
      const kailashStops: DraftStopInput[] = [
        { name: "Kathmandu", country: "Nepal", adminRegion: "Bagmati Province", prefectureDistrict: "Kathmandu", locality: "Kathmandu", destinationRole: "ORIGIN", isStart: true, latitude: 27.7172, longitude: 85.324, segmentMode: "ROAD" },
        { name: "Gyirong", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Gyirong", destinationRole: "STOP", isOvernight: true, latitude: 28.4046, longitude: 85.3496, elevationM: 2700, segmentMode: "ROAD" },
        { name: "Saga", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Shigatse Prefecture", locality: "Saga", destinationRole: "STOP", isOvernight: true, latitude: 29.3278, longitude: 85.2315, elevationM: 4640, segmentMode: "ROAD" },
        { name: "Lake Manasarovar", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Ngari Prefecture (Burang County)", locality: "Manasarovar", accessHub: "Darchen", destinationRole: "STOP", isOvernight: true, latitude: 30.6789, longitude: 81.4667, elevationM: 4590, segmentMode: "ROAD" },
        { name: "Darchen", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Ngari Prefecture (Burang County)", locality: "Darchen", accessHub: "Darchen", destinationRole: "STOP", isOvernight: true, latitude: 30.9765, longitude: 81.2874, elevationM: 4675, segmentMode: "ROAD" },
        { name: "Mount Kailash", country: "China", adminRegion: "Tibet Autonomous Region", prefectureDistrict: "Ngari Prefecture (Burang County)", locality: "Mount Kailash Kora", accessHub: "Darchen", destinationRole: "PRIMARY", latitude: 31.0675, longitude: 81.3119, elevationM: 5630, segmentMode: "TREK" },
        { name: "Kathmandu", country: "Nepal", adminRegion: "Bagmati Province", prefectureDistrict: "Kathmandu", locality: "Kathmandu", destinationRole: "END", isEnd: true, latitude: 27.7172, longitude: 85.324, segmentMode: "ROAD" },
      ];
      for (let i = 0; i < kailashStops.length; i++) {
        const s = kailashStops[i];
        await prisma.tripRouteStop.create({
          data: {
            tripId: existingKailash.id,
            stopOrder: i + 1,
            name: s.name,
            country: s.country,
            adminRegion: s.adminRegion,
            prefectureDistrict: s.prefectureDistrict,
            district: s.prefectureDistrict,
            locality: s.locality,
            accessHub: s.accessHub ?? null,
            destinationRole: s.destinationRole,
            isOptional: Boolean(s.isOptional),
            isStart: Boolean(s.isStart),
            isEnd: Boolean(s.isEnd),
            isOvernight: Boolean(s.isOvernight),
            latitude: s.latitude ?? null,
            longitude: s.longitude ?? null,
            elevationM: s.elevationM ?? null,
            segmentMode: s.segmentMode,
          },
        });
      }
    }
  }

  // 5. Seed grounded draft India, Tibet & Kailash packages (ALL UNPUBLISHED / PROPOSED)
  let draftsCreated = 0;
  for (const pkg of DRAFT_PACKAGES) {
    const existing = await prisma.trip.findUnique({ where: { slug: pkg.slug }, select: { id: true } });
    if (existing) {
      // Only ensure collection link & missing itinerary/stops exist without overwriting admin edits
      const cid = colBySlug.get(pkg.collectionSlug)!;
      await prisma.tripCollection.upsert({
        where: { tripId_collectionId: { tripId: existing.id, collectionId: cid } },
        update: {},
        create: { tripId: existing.id, collectionId: cid, isPrimary: true, sortOrder: 10 },
      });
      const itinCount = await prisma.tripItineraryDay.count({ where: { tripId: existing.id } });
      if (itinCount === 0) {
        for (const d of pkg.itinerary) {
          await prisma.tripItineraryDay.create({
            data: {
              tripId: existing.id,
              dayOrder: d.dayOrder,
              dayLabel: d.dayLabel,
              title: d.title,
              note: d.description,
              altitude: d.altitude ? Number.parseInt(d.altitude.replace(/[^\d]/g, ""), 10) || 0 : 0,
            },
          });
        }
      }
      const faqCount = await prisma.tripFaq.count({ where: { tripId: existing.id } });
      if (faqCount === 0) {
        for (let i = 0; i < pkg.faqs.length; i++) {
          await prisma.tripFaq.create({
            data: {
              tripId: existing.id,
              sortOrder: i + 1,
              question: pkg.faqs[i].question,
              answer: pkg.faqs[i].answer,
              adminApproved: false,
            },
          });
        }
      }
      continue;
    }

    const trip = await prisma.trip.create({
      data: {
        slug: pkg.slug,
        catalogueCode: pkg.catalogueCode,
        name: pkg.name,
        country: pkg.country,
        categories: pkg.categories,
        area: pkg.area,
        image: pkg.image,
        imageVerified: pkg.imageVerified,
        imageProvider: pkg.imageProvider,
        imageLicense: pkg.imageLicense,
        gallery: [],
        days: pkg.days,
        durationNights: pkg.durationNights,
        maxAltitude: pkg.maxAltitude,
        altitudeApplies: pkg.altitudeApplies,
        difficulty: pkg.difficulty,
        difficultyApproved: false,
        price: 0,
        priceUsd: null,
        priceConfirmed: false,
        seasonMonths: [3, 4, 5, 9, 10, 11],
        startPoint: pkg.startPoint,
        endPoint: pkg.endPoint,
        tagline: pkg.tagline,
        overview: pkg.overview,
        routeSummary: pkg.routeSummary,
        variantDifference: pkg.variantDifference,
        packageFamilySlug: pkg.packageFamilySlug,
        packageType: pkg.categories.includes("pilgrimage") ? "Pilgrimage" : "Tours",
        transportSummary: pkg.transportSummary,
        accommodationSummary: pkg.accommodationSummary,
        mealsSummary: pkg.mealsSummary,
        highlights: pkg.highlights,
        includes: [],
        excludes: [],
        isPublished: false,
        workflowStage: "DRAFT",
        sourceStatus: "PROPOSED",
      },
    });

    const cid = colBySlug.get(pkg.collectionSlug)!;
    await prisma.tripCollection.create({
      data: { tripId: trip.id, collectionId: cid, isPrimary: true, sortOrder: 10 },
    });

    for (let i = 0; i < pkg.stops.length; i++) {
      const s = pkg.stops[i];
      await prisma.tripRouteStop.create({
        data: {
          tripId: trip.id,
          stopOrder: i + 1,
          name: s.name,
          country: s.country,
          adminRegion: s.adminRegion,
          prefectureDistrict: s.prefectureDistrict,
          district: s.prefectureDistrict,
          locality: s.locality,
          accessHub: s.accessHub ?? null,
          destinationRole: s.destinationRole,
          isOptional: Boolean(s.isOptional),
          isStart: Boolean(s.isStart),
          isEnd: Boolean(s.isEnd),
          isOvernight: Boolean(s.isOvernight),
          stayNote: s.stayNote ?? null,
          latitude: s.latitude ?? null,
          longitude: s.longitude ?? null,
          elevationM: s.elevationM ?? null,
          segmentMode: s.segmentMode,
        },
      });
    }

    for (const d of pkg.itinerary) {
      await prisma.tripItineraryDay.create({
        data: {
          tripId: trip.id,
          dayOrder: d.dayOrder,
          dayLabel: d.dayLabel,
          title: d.title,
          note: d.description,
          altitude: d.altitude ? Number.parseInt(d.altitude.replace(/[^\d]/g, ""), 10) || 0 : 0,
        },
      });
    }

    for (let i = 0; i < pkg.faqs.length; i++) {
      await prisma.tripFaq.create({
        data: {
          tripId: trip.id,
          sortOrder: i + 1,
          question: pkg.faqs[i].question,
          answer: pkg.faqs[i].answer,
          adminApproved: false,
        },
      });
    }

    for (const code of pkg.evidenceCodes) {
      const evId = evidenceByCode.get(code);
      if (evId) {
        await prisma.tripSourceEvidence.create({
          data: { tripId: trip.id, evidenceId: evId },
        });
      }
    }

    draftsCreated++;
  }

  // Ensure existing Bhutan trips remain completely intact
  const bhutanTrips = await prisma.trip.findMany({
    where: { country: { equals: "bhutan", mode: "insensitive" } },
    select: { slug: true, isPublished: true, price: true },
  });

  console.log(
    JSON.stringify({
      collectionsSeeded: colBySlug.size,
      nepalTripsLinked: existingNepalTrips.length,
      draftsCreated,
      bhutanPreserved: bhutanTrips,
    }),
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
