export type KailashRouteCode = "KKR" | "KHK" | "LKH" | "LKJ";

export interface KailashItineraryDay {
  dayNumber: string;
  title: string;
  startEndLocation: string;
  maxAltitude?: string;
  distance?: string;
  duration?: string;
  transportMode?: string;
  accommodationLocation: string;
  accommodationDetail: string;
  programme: string;
  image?: string | null;
}

export interface KailashDepartureBatch {
  id: string;
  dateLabel: string;
  month: "MAY" | "JUN" | "JUL" | "AUG" | "SEP";
  isFullMoonBatch: boolean;
}

export interface KailashPricingDimension {
  id: string;
  groupBracket: string;
  nationalityCategory: "Indian Nationals" | "NRIs / Foreign Nationals";
  publicApprovedRate: string | null; // null = display "Request Current Pricing"
  notes?: string;
}

export interface KailashAdditionalExpense {
  name: string;
  description: string;
  currency: string;
  cost: string;
  conditions: string;
}

export interface KailashRouteRecord {
  id: string;
  code: KailashRouteCode;
  slug: string;
  parentCategorySlug: "kailash-mansarovar-yatra";
  parentCategoryName: "Kailash Mansarovar Yatra";
  routeName: string;
  shortTitle: string;
  durationDays: number;
  durationLabel: string;
  grading: string;
  maxAltitude: string;
  idealMonths: string;
  startLocation: string;
  endLocation: string;
  borderTransport: string;
  heroImage: string;
  gallery: { src: string; caption: string }[];
  shortDescription: string;
  programmeBrief: string;
  overviewParagraphs: string[];
  routeChain: string[];
  highlights: string[];
  itinerary: KailashItineraryDay[];
  itineraryFootnote: string;
  departures2027: KailashDepartureBatch[];
  privateDepartureNote: string;
  publicPricingApproved: boolean;
  pricingDimensions: KailashPricingDimension[];
  pricingConditions: string[];
  adminVerificationFlags: string[];
  includes: string[];
  excludes: string[];
  additionalExpenses: KailashAdditionalExpense[];
  additionalExpensesAdvisory: string;
  currencyConversionNote: string;
  accommodationDetails: {
    summary: string;
    items: string[];
  };
  mealsDetails: {
    summary: string;
    items: string[];
  };
  transportDetails: {
    summary: string;
    items: string[];
  };
}

const SHARED_ADDITIONAL_EXPENSES: KailashAdditionalExpense[] = [
  {
    name: "One horse with horseman",
    description: "Personal riding horse accompanied by horseman during the three-day Kailash Parikrama.",
    currency: "CNY (Yuan)",
    cost: "Yuan 3,450",
    conditions: "3 days · Xizang authorities require hiring a personal porter alongside any horse hire.",
  },
  {
    name: "One personal porter",
    description: "Personal porter for daypack carry during the three-day Kailash Parikrama.",
    currency: "CNY (Yuan)",
    cost: "Yuan 1,750",
    conditions: "3 days · Mandatory accompaniment if hiring a personal horse.",
  },
  {
    name: "Visit to Astapad",
    description: "Optional excursion from Darchen toward Astapad & Serlung Monastery for inner darshan.",
    currency: "CNY (Yuan)",
    cost: "Yuan 630",
    conditions: "Per person · Subject to local permission and road/weather conditions.",
  },
  {
    name: "Jeep transfer during Parikrama",
    description: "Jeep from Diraphuk, or from the horse pick-up point after Dolma La.",
    currency: "CNY (Yuan)",
    cost: "Yuan 630",
    conditions: "Per person · For pilgrims opting out or requiring vehicle transfer.",
  },
];

const SHARED_ADDITIONAL_ADVISORY =
  "The principal expenses outside the package cost are the hire of a personal horse and porter for the Kailash Parikrama. The authorities of the Xizang Autonomous Region require that any pilgrim hiring a personal horse for the three-day Parikrama must also engage a personal porter. We advise carrying approximately Yuan 5,000 per person for additional expenses. Costs are based on 2026 rates; any revision will be applied accordingly.";

const SHARED_CURRENCY_NOTE =
  "Currency Conversion — The currency of the Xizang Autonomous Region of the People's Republic of China is the Chinese Yuan (CNY). Indicative rates as of September 2026: 1 USD ≈ 6.70 Yuan; 1 Yuan ≈ INR 14.25. Exchange rates fluctuate and will be applied at the prevailing rate.";

function buildBatches(
  code: KailashRouteCode,
  byMonth: Record<"MAY" | "JUN" | "JUL" | "AUG" | "SEP", string[]>
): KailashDepartureBatch[] {
  const out: KailashDepartureBatch[] = [];
  (["MAY", "JUN", "JUL", "AUG", "SEP"] as const).forEach((month) => {
    byMonth[month].forEach((raw, idx) => {
      const isMoon = raw.includes("◯");
      const clean = raw.replace("◯", "").trim();
      const label = /[A-Za-z]/.test(clean) ? `${clean} 2027` : `${clean} ${month.charAt(0) + month.slice(1).toLowerCase()} 2027`;
      out.push({
        id: `${code.toLowerCase()}-2027-${month.toLowerCase()}-${idx + 1}`,
        dateLabel: label,
        month,
        isFullMoonBatch: isMoon,
      });
    });
  });
  return out;
}

export const KAILASH_PARENT_CATEGORY = {
  slug: "kailash-mansarovar-yatra" as const,
  title: "Kailash Mansarovar Yatra",
  subtitle: "Sacred Journey · 2027 — Via Kodari & Nepalgunj – Humla",
  heroImage: "/images/trips/tibet.jpg",
  introLead:
    "Sacred Mount Kailash (6,638 m) and Lake Mansarovar (4,590 m) on the Xizang plateau form one of the Himalaya's most revered pilgrimages. For the 2027 season (May to September), we operate four distinct, fully managed journeys from Kathmandu and Lucknow—each culminating in Sacred Lake Mansarovar Darshan and the three-day Kailash Parikrama across Dolma La (5,630 m).",
  quickFacts: [
    { label: "Dedicated Routes", value: "4 Routes (KKR, KHK, LKH, LKJ)" },
    { label: "Duration Range", value: "10 to 13 Days" },
    { label: "Highest Point", value: "5,630 m · Dolma La" },
    { label: "Pilgrimage Season", value: "May to September 2027" },
    { label: "Departure Gateways", value: "Kathmandu or Lucknow" },
    { label: "Trip Grading", value: "Moderate to Strenuous" },
  ],
  pilgrimageHighlights: [
    {
      title: "Four Faces of Holy Mount Kailash",
      description:
        "Divine Darshan of the southern face (Guru Mukh), west face along the Lha Chu valley, dramatic north face at Diraphuk, and east face descending from Dolma La.",
    },
    {
      title: "Sacred Lake Mansarovar & Puja",
      description:
        "Sunrise views of Mount Kailash from the shore of Lake Mansarovar (4,590 m), lake Parikrama by vehicle, Vedic rituals, and sighting of Gurla Mandhata (7,694 m) and Rakshas Tal.",
    },
    {
      title: "Three-Day Kailash Parikrama",
      description:
        "Walk from Yama Dwar to Diraphuk (4,900 m), cross Dolma La (5,630 m) past Shivasthali and Gauri Kund (5,608 m) to Zuthulphuk (4,790 m), and complete the circuit back toward Darchen.",
    },
    {
      title: "Altitude Safety & Pure Vegetarian Kitchen",
      description:
        "Built-in acclimatisation days at Saga or Purang, medical oxygen cylinders, pulse oximeters, Diamox support, and freshly prepared pure vegetarian meals throughout.",
    },
  ],
  moonBatchNote:
    "Full-moon & reverse-full-moon batches (RFM / FMD / FMM) coincide with the reverse full moon at Mansarovar, full moon at Diraphuk, and full moon at Mansarovar respectively. Private group departures can be arranged on any date outside the fixed calendar, subject to permit lead times.",
};

export const KAILASH_PREPARATION_GUIDANCE = {
  bookingSteps: [
    {
      step: "01",
      title: "Enquiry & Selection",
      timing: "Start",
      detail: "Choose your preferred route (KKR, KHK, LKH or LKJ) and 2027 departure date.",
    },
    {
      step: "02",
      title: "Deposit Paid",
      timing: "40–60 days prior*",
      detail: "INR 20,000 or USD 250 per person deposit by bank transfer to confirm reservation.",
    },
    {
      step: "03",
      title: "Documents Sent",
      timing: "≥ 60 days prior",
      detail: "Colour scan of ordinary passport front (photo) page, last (address) page, and white-background MRP photo.",
    },
    {
      step: "04",
      title: "Travel Invitation Letter",
      timing: "3–4 weeks processing",
      detail: "Applied for and issued by CIPSC. Steps 2–4 may run in parallel once confirmed.",
    },
    {
      step: "05",
      title: "Balance Paid",
      timing: "≥ 10 days prior",
      detail: "Remaining package balance settled no later than 10 days prior to departure.",
    },
    {
      step: "06",
      title: "Briefing & Departure",
      timing: "Departure day",
      detail: "Pre-Yatra briefing, duffel & down-jacket issue, and Kathmandu or Lucknow send-off.",
    },
  ],
  bookingTimelineNote:
    "Note: Steps 2–4 may run in parallel once a booking is confirmed. Our team confirms exact document cut-off dates upon enquiry (source pack notes ≥ 60 days for passport submission and 40–60 days for initial deposit).",
  healthAndSafety: {
    intro:
      "The Yatra reaches altitudes above 5,600 m, where Acute Mountain Sickness (AMS) is a genuine risk regardless of age or fitness. Our team monitors every Yatri closely from Saga/Purang onward. This guidance does not replace consultation with a qualified physician.",
    amsTable: [
      {
        severity: "Mild",
        symptoms: "Headache, fatigue, mild nausea, breathlessness on exertion",
        response: "Rest, hydrate, Diamox as advised, continue only if improving",
      },
      {
        severity: "Moderate",
        symptoms: "Persistent headache, vomiting, dizziness, poor coordination",
        response: "Halt ascent, administer oxygen, monitor with pulse oximeter",
      },
      {
        severity: "Severe",
        symptoms: "Confusion, breathlessness at rest, inability to walk unaided",
        response: "Immediate descent and evacuation; emergency contact activated",
      },
    ],
    weProvide: [
      "Medical oxygen cylinders and pulse oximeters with the group",
      "Diamox and a first-aid kit carried by our team leader",
      "Built-in acclimatisation days on every itinerary",
      "Trained, English/Hindi-speaking guides experienced at altitude",
    ],
    youShould: [
      "Consult your doctor before travel, especially with cardiac or respiratory history",
      "Drink 3–4 litres of water daily and avoid alcohol for 15 days before departure",
      "Walk at a slow, steady pace — never rush the Parikrama",
      "Carry comprehensive travel insurance with medical evacuation cover",
    ],
  },
  documentsAndAge: [
    "Must hold an ordinary Passport with a minimum of 6 months' validity from the departure date.",
    "Submit 60 days before departure: colour scanned copy of passport front page (photo page), last page (address page), and colour scanned MRP passport-sized photo with white background.",
    "Once your passport is submitted for the permit application, do not issue a new passport until you complete your Yatra; doing so incurs cancellation charges.",
    "Maximum age limit is 70 years as per the date of birth on the passport (only those born in 1957 or later are eligible to join the Yatra in 2027).",
    "Indian passport holders flying to Kathmandu should also carry their Election Card where applicable.",
  ],
  fitnessGuidance:
    "This is a pilgrimage tour rather than a technical climbing expedition, and no technical mountaineering experience is required. However, pilgrims with cardiac or respiratory conditions must consult their doctor before embarking, as the journey involves sustained high altitudes up to 5,630 m. Regular light exercise—walking, jogging, breathing, and stretching—prior to departure is strongly recommended.",
  culturalPractices: [
    "The Kailash Parikrama and monastery circuits are walked clockwise; follow the direction of pilgrims and prayer wheels.",
    "Photography inside shrine rooms is often restricted — always ask first.",
    "Do not touch or climb on mani stones, chortens, or prayer-flag structures.",
    "Refrain from political or social discussion on Tibetan–Chinese matters throughout the Xizang leg.",
    "Follow the instructions of the Chinese Liaison Officer and your Nepali Tour Guide at all times once inside the Xizang Autonomous Region.",
    "A respectful greeting and a small acknowledgement to guides, drivers, and horsemen go a long way in remote communities.",
    "Bathing and swimming in Lake Mansarovar are not permitted; Darshan and Puja are performed from its shore.",
    "Do not carry mufflers, shawls, books, statues, photographs, or idols bearing a god or deity imprint, or seeds, animal products, leaves, or any plants.",
  ],
  carryItems: {
    documentsAndBaseClothing: [
      "Original passport (valid 6+ months)",
      "Election card (Indian passport holders, for the Kathmandu flight)",
      "Fleece thermal liner · 3 sets",
      "Gore-Tex / Omni-Tech / poncho · 1 set",
      "Trekking trouser, water/wind proof · 1 set",
      "Comfortable outer-wear trousers · 3 pieces",
      "Trekking shoe · 1 pair",
      "Normal shoes (if required) · 1 pair",
      "Cotton socks · 10 pairs",
      "Trekking socks · 3 pairs",
    ],
    layeringAndAccessories: [
      "Light jacket or sweater · 1 piece",
      "Fleece long-sleeve t-shirts or comfortable wear · 3 pieces",
      "Cotton t-shirt, long sleeve · 2 pieces",
      "Cotton t-shirt, half sleeve · 1 piece",
      "Head gear / scarves · 2 pieces",
      "Fleece or woollen heavy cap or balaclava · 1 piece",
      "Fleece glove · 1 set & Heavy glove · 1 set",
      "Sun hat / cap · 2 pieces",
      "Undergarments · one set per day in the Xizang leg",
      "Towel · 1 to 2 & Slippers / sandals · 1 pair",
      "Separate lighter clothing for Kathmandu and the Nepal side",
    ],
    medicinesAndHygiene: [
      "Personal medicines (consult your doctor)",
      "Toiletries: toothbrush, toothpaste, soap, wet wipes",
      "Tissue paper / body wipes & sanitary items as needed",
      "Sun cream and cold cream",
      "Waist pouch for passport and cash",
      "UV-protected sunglasses, good quality · 1",
      "Flashlight / headlight · 1 & Power bank · 1",
      "Water bottle / thermal flask · 1 & Trekking stick · 1 pair",
    ],
  },
  preDepartureChecklist: [
    { timing: "60–40 days prior", action: "Send passport photo page, address page and photograph; pay booking deposit (INR 20,000 / USD 250)." },
    { timing: "15 days prior", action: "Travel Invitation Letter issued; confirm comprehensive medical evacuation insurance is in place." },
    { timing: "10 days prior", action: "Settle remaining package balance in full." },
    { timing: "Departure day", action: "Carry original passport, TIL copy, travel insurance, personal medicines, and packed bag." },
  ],
  termsAndConditions: {
    cancellationSchedule: [
      { timing: "Once applied for the Travel Invitation Letter (Travel Permit)", charge: "USD 250" },
      { timing: "Within 15 days prior to departure, or once the Travel Invitation Letter is issued", charge: "30% of package cost" },
      { timing: "Within 7 days prior to departure (visa time)", charge: "50% of package cost" },
      { timing: "Within 3 days prior to departure", charge: "75% of package cost" },
      { timing: "No show", charge: "100% of package cost" },
    ],
    cancellationRule:
      "All notice of cancellation must be sent in writing by email; verbal cancellation will not qualify for any refund.",
    authorityAndLiabilityNote:
      "Travel in the Xizang Autonomous Region is governed by the regulations of the People's Republic of China, the China Tibet Tourism Bureau, the Public Security Police of China, and the local government of the Xizang Autonomous Region. The operator is not liable for itinerary alterations, route changes, or additional expenses caused by government restrictions, natural events (landslides, floods, snow), road blockages, flight/helicopter delays or cancellations, or permit/visa/medical contingencies. Any additional costs incurred under such circumstances are borne by the pilgrims.",
    insuranceRequirement:
      "Pilgrims are strongly advised to purchase comprehensive travel insurance covering high-altitude emergency medical treatment and evacuation.",
  },
};

export const KAILASH_ROUTES: KailashRouteRecord[] = [
  // =========================================================================
  // 1. KKR — OVERLAND JOURNEY VIA KODARI (13 DAYS)
  // =========================================================================
  {
    id: "kailash-kkr",
    code: "KKR",
    slug: "kkr-overland-via-kodari",
    parentCategorySlug: "kailash-mansarovar-yatra",
    parentCategoryName: "Kailash Mansarovar Yatra",
    routeName: "Overland Journey via Kodari",
    shortTitle: "KKR — Overland Journey via Kodari",
    durationDays: 13,
    durationLabel: "13 Days",
    grading: "Moderate to Strenuous",
    maxAltitude: "5,630 m · Dolma La",
    idealMonths: "May to September",
    startLocation: "Kathmandu",
    endLocation: "Kathmandu",
    borderTransport: "Overland throughout",
    heroImage: "/images/trips/tibet.jpg",
    gallery: [
      { src: "/images/trips/tibet.jpg", caption: "High Xizang plateau overland corridor toward Saga and Mansarovar" },
      { src: "/assets/kathmandu_culture.jpg", caption: "Kathmandu heritage darshan prior to Araniko Highway departure" },
      { src: "/images/trips/foothills.jpg", caption: "Himalayan river valleys along the Sun Koshi and Bhote Koshi approach" },
      { src: "/images/trips/gosainkunda.jpg", caption: "High-altitude sacred Himalayan lake landscape" },
    ],
    shortDescription:
      "A 13-day overland pilgrimage from Kathmandu across the Friendship Bridge at Kodari, Nyalam, and Saga to Sacred Lake Mansarovar and the three-day Parikrama of Holy Mount Kailash—with zero flight dependency.",
    programmeBrief:
      "The classic overland pilgrimage. From Kathmandu, our coaches cross the Friendship Highway via Kodari and Nyalam, over the high passes of the Xizang plateau, to Sacred Lake Mansarovar and the three-day Parikrama of Holy Mount Kailash. Thirteen days entirely by road, for pilgrims who wish to experience every stage of the journey to the abode of Lord Shiva.",
    overviewParagraphs: [
      "An overland journey to Sacred Lake Mansarovar and Holy Mount Kailash takes you from Kathmandu across the Great Himalayan ranges, along the historic Silk Road corridor, and over the vast Tibetan Plateau.",
      "Travelling via the Araniko Highway alongside the Sun Koshi and Bhote Koshi rivers to Kodari and Zhangmu, the route climbs gradually through Nyalam (3,750 m) and Saga (4,640 m)—crossing Tong La (5,120 m) and Lalung La (5,050 m) with views of Shishapangma (8,027 m) and tranquil Peiku Tso (4,590 m).",
      "Because KKR is a 100% overland route with no domestic flights or helicopters involved, the schedule is not dependent on mountain flight operations, offering steady road acclimatisation including a dedicated rest day at Saga.",
    ],
    routeChain: [
      "Kathmandu",
      "Kodari",
      "Nyalam",
      "Saga",
      "Lake Mansarovar",
      "Darchen",
      "Diraphuk",
      "Zuthulphuk",
      "Saga",
      "Kathmandu",
    ],
    highlights: [
      "Darshan of Shri Pashupatinath Temple and Budhanilkantha Temple, Kathmandu.",
      "Overland across the Friendship Highway via Kodari and Nyalam, with views of Shishapangma and tranquil Peiku Tso.",
      "Divine Darshan of Sacred Lake Mansarovar, Rakshas Tal (Ravan Lake) and Holy Mount Kailash.",
      "Parikrama of Lake Mansarovar with Puja and Vedic rituals on its shore.",
      "The three-day Parikrama of Holy Mount Kailash.",
      "Darshan of the four faces of Mount Kailash, Yama Dwar, Diraphuk Gompa, Shivasthali, Ganesh Kund, Ganesh Parvat, Dolma La and Gauri Kund.",
    ],
    itinerary: [
      {
        dayNumber: "01",
        title: "Arrival in Kathmandu (1,400 m)",
        startEndLocation: "Tribhuvan International Airport → Kathmandu",
        maxAltitude: "1,400 m",
        transportMode: "Airport transfer",
        accommodationLocation: "Kathmandu",
        accommodationDetail: "4-star deluxe hotel",
        programme:
          "On arrival at Tribhuvan International Airport, Kathmandu, our representative welcomes you with a garland and escorts you to your hotel. The remainder of the day is at leisure.",
      },
      {
        dayNumber: "02",
        title: "Kathmandu Darshan & Yatra Preparation",
        startEndLocation: "Kathmandu Valley",
        maxAltitude: "1,400 m",
        transportMode: "Deluxe coach",
        accommodationLocation: "Kathmandu",
        accommodationDetail: "4-star deluxe hotel",
        programme:
          "Start the morning with Darshan at the holy Shri Pashupatinath Temple, followed by Budhanilkantha Temple, famous for the reclining statue of Lord Vishnu. Return to the hotel for lunch. The afternoon is dedicated to a detailed Yatra briefing, important instructions, and final packing preparation.",
      },
      {
        dayNumber: "03",
        title: "Kathmandu to Kodari (approx. 1,750 m)",
        startEndLocation: "Kathmandu → Kodari",
        maxAltitude: "approx. 1,750 m",
        distance: "approx. 115 km",
        duration: "5 to 6 hours",
        transportMode: "Deluxe coach",
        accommodationLocation: "Kodari",
        accommodationDetail: "Best available hotel",
        programme:
          "After an early breakfast, drive along the Araniko Highway following the Sun Koshi and Bhote Koshi rivers to Kodari on the Nepal–China border. Lunch en route; dinner at the hotel.",
      },
      {
        dayNumber: "04",
        title: "Kodari to Nyalam (3,750 m)",
        startEndLocation: "Kodari → Friendship Bridge → Zhangmu → Nyalam",
        maxAltitude: "3,750 m",
        distance: "approx. 35 km",
        duration: "2 hours",
        transportMode: "Border crossing & Xizang coach",
        accommodationLocation: "Nyalam",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Complete Nepal–China immigration formalities at the Friendship Bridge, then drive via Zhangmu up to Nyalam. The afternoon is kept free to rest and acclimatise.",
      },
      {
        dayNumber: "05",
        title: "Nyalam to Saga (4,640 m)",
        startEndLocation: "Nyalam → Tong La & Lalung La → Saga",
        maxAltitude: "5,120 m (Tong La) · Night 4,640 m",
        distance: "approx. 240 km",
        duration: "6 hours",
        transportMode: "Overland vehicle",
        accommodationLocation: "Saga",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Drive across the plateau to Saga, crossing Tong La (5,120 m) and Lalung La (5,050 m) with views of Shishapangma (8,027 m), passing tranquil Peiku Tso (4,590 m) and the holy Brahmaputra before entering Saga.",
      },
      {
        dayNumber: "06",
        title: "Acclimatisation Day at Saga",
        startEndLocation: "Saga",
        maxAltitude: "4,640 m",
        accommodationLocation: "Saga",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "A restful day in Saga to allow your body to adjust to the altitude. Explore the town at an easy pace and prepare for the onward journey to Sacred Lake Mansarovar.",
      },
      {
        dayNumber: "07",
        title: "Saga to Sacred Lake Mansarovar (4,590 m)",
        startEndLocation: "Saga → Paryang → Lake Mansarovar",
        maxAltitude: "4,590 m",
        distance: "approx. 480 km",
        duration: "8 to 9 hours",
        transportMode: "Overland vehicle",
        accommodationLocation: "Mansarovar",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Drive to Sacred Lake Mansarovar via Paryang. Divine Darshan of the sacred lake and its Parikrama, with Darshan of the southern face (Guru Mukh) of Mount Kailash, the snow massif of Gurla Mandhata (7,694 m), Hor Chu Gompa, Thugu Gompa, Chiu Gompa, and Rakshas Tal (Ravan Lake).",
      },
      {
        dayNumber: "08",
        title: "Lake Mansarovar to Darchen (4,670 m)",
        startEndLocation: "Lake Mansarovar → Darchen",
        maxAltitude: "4,670 m",
        transportMode: "Overland vehicle",
        accommodationLocation: "Darchen",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "The morning is devoted to spiritual activities. Witness sunrise over Lake Mansarovar with Darshan of Mount Kailash, then perform Puja and Vedic rituals on the sacred shore. Later, drive to Darchen—the base for the Kailash Parikrama—visiting Chiu Gompa and Rakshas Tal en route and completing the remaining Parikrama of the lake. Optional drive to Astapad & Serlung Monastery for inner darshan of Holy Mount Kailash.",
      },
      {
        dayNumber: "09",
        title: "Darchen to Diraphuk (4,900 m) · Parikrama Day 1",
        startEndLocation: "Darchen → Yama Dwar → Diraphuk",
        maxAltitude: "4,900 m",
        distance: "approx. 13 km trek",
        duration: "approx. 20 min drive + 6 to 7 hours trek",
        transportMode: "Drive to Yama Dwar & Trek",
        accommodationLocation: "Diraphuk",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Drive to Yama Dwar (approx. 20 minutes), the gateway to the Kailash Parikrama. Begin the trek to Diraphuk with Darshan of the west face of Mount Kailash, following the Lha Chu River that rises at its northern foot. At Diraphuk, behold the north face, the Kailash Purna Lingam, Nag (Vasuki) Swaroop, and Diraphuk Gompa.",
      },
      {
        dayNumber: "10",
        title: "Diraphuk to Zuthulphuk (4,790 m) · Parikrama Day 2",
        startEndLocation: "Diraphuk → Dolma La (5,630 m) → Zuthulphuk",
        maxAltitude: "5,630 m · Dolma La",
        distance: "approx. 22 km",
        duration: "9 to 10 hours",
        transportMode: "High-altitude Parikrama trek",
        accommodationLocation: "Zuthulphuk",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "The most demanding and most sacred day of the Yatra, crossing Dolma La (5,630 m), the highest point of the journey. Along the way, Darshan of Shivasthali, Ganesh Kund, Ganesh Parvat, and Gauri Kund (5,608 m), the sacred bathing place of Mata Parvati. On the descent, the east face of Mount Kailash reveals itself, revered as the Shree Yantra.",
      },
      {
        dayNumber: "11",
        title: "Zuthulphuk to Saga · Parikrama Day 3",
        startEndLocation: "Zuthulphuk → Darchen → Saga",
        distance: "approx. 8 km trek + approx. 490 km drive",
        duration: "3 hours trek + approx. 20 min drive + 7 to 8 hours drive",
        transportMode: "Trek & Overland vehicle",
        accommodationLocation: "Saga",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "A gentle trek of approx. 8 km (3 hours) completes the Kailash Parikrama. At the end point your vehicle awaits for the short drive to Darchen (approx. 20 minutes), then onward across the plateau to Saga.",
      },
      {
        dayNumber: "12",
        title: "Saga to Kathmandu",
        startEndLocation: "Saga → Nyalam & Zhangmu → Kodari → Kathmandu",
        distance: "approx. 240 km to Zhangmu + Kodari to Kathmandu",
        duration: "6 hours + approx. 5 to 6 hours",
        transportMode: "Overland vehicle & Deluxe coach",
        accommodationLocation: "Kathmandu",
        accommodationDetail: "4-star deluxe hotel",
        programme:
          "Drive to Nyalam and the border at Zhangmu. After immigration and customs formalities, continue via Kodari to Kathmandu, descending from the plateau into the green Himalayan foothills of Nepal.",
      },
      {
        dayNumber: "13",
        title: "Departure",
        startEndLocation: "Kathmandu → Tribhuvan International Airport",
        transportMode: "Airport transfer",
        accommodationLocation: "Departure",
        accommodationDetail: "Onward destination",
        programme:
          "Your sacred journey concludes. Transfer to Tribhuvan International Airport for your onward destination, carrying with you the blessings of Kailash and Mansarovar.",
      },
    ],
    itineraryFootnote:
      "Altitudes, distances and durations are approximate; the itinerary may be re-ordered per CIPSC/Xizang authority guidelines or natural conditions.",
    departures2027: buildBatches("KKR", {
      MAY: ["24 Apr", "2", "11◯", "12◯", "14◯", "22", "30"],
      JUN: ["1", "9◯", "10◯", "12◯", "20", "28"],
      JUL: ["1", "9◯", "10◯", "12◯", "20", "28"],
      AUG: ["7◯", "8◯", "10◯", "18", "26"],
      SEP: ["6◯", "7◯", "9◯", "17"],
    }),
    privateDepartureNote:
      "Private group departures can be arranged on any date outside this calendar, subject to permit lead times.",
    publicPricingApproved: false,
    pricingDimensions: [
      {
        id: "kkr-ind-group",
        groupBracket: "Group joining · or private group of 21 pax and above",
        nationalityCategory: "Indian Nationals",
        publicApprovedRate: null,
        notes: "Dual-currency USD + INR structure; inclusive of applicable Nepal & Xizang taxes.",
      },
      {
        id: "kkr-ind-priv",
        groupBracket: "Private group · 11 to 20 pax",
        nationalityCategory: "Indian Nationals",
        publicApprovedRate: null,
        notes: "Private coach & dedicated group support for 11–20 pilgrims.",
      },
      {
        id: "kkr-nri-group",
        groupBracket: "Group joining (21+ pax) / Private group (5+ pax)",
        nationalityCategory: "NRIs / Foreign Nationals",
        publicApprovedRate: null,
        notes: "Foreign-national rate applies to private groups of 5+ pax; 1–4 foreign nationals joining an Indian group are charged at the Indian-national rate.",
      },
    ],
    pricingConditions: [
      "2027 rates are based on 2026 tariffs; any revision by China Indian Pilgrimage Service Center (CIPSC) or Foreign Affairs of Xizang Autonomous Region will apply accordingly.",
      "Any changes in programme and operation system by Chinese Authorities for 2027 apply without negotiation.",
      "The foreign-national rate applies to a private group of 5 pax and above; a foreign national joining an Indian group up to 4 pax is charged at the applicable Indian-national rate.",
      "Package rates are inclusive of applicable taxes on the Nepal and Xizang sides.",
    ],
    adminVerificationFlags: [
      "Partner Pack net rates withheld from public display pending approved retail tariff.",
      "Source check: Summary table (p.1) lists KKR NRI/Foreign Joining 5+ figure equal to Private 11–20 tier on p.4 rather than Group Joining 21+ tier on p.4 — verify retail NRI tiers before publishing.",
    ],
    includes: [
      "Arrival and departure transfers.",
      "Twin or triple sharing accommodation in Kathmandu and Kodari.",
      "Darshan of Shri Pashupatinath Temple and Budhanilkantha Temple.",
      "Kathmandu – Kodari – Kathmandu by deluxe coach.",
      "Good-quality vehicles on the Xizang Autonomous Region side.",
      "Parikrama of Lake Mansarovar and Mount Kailash.",
      "All accommodation during the journey as per the itinerary.",
      "Full-board vegetarian Indian and Continental meals throughout the trip.",
      "Full-board vegetarian meals, including 2 bottles of mineral water per day.",
      "Team leader and experienced staff with personalised service.",
      "All Xizang Autonomous Region permits.",
      "China group visa fee (Indian passport holders only).",
      "Duffel bag and down jacket (down jacket on a returnable basis).",
      "Medical oxygen, pulse oximeter, Diamox and other essential and life-saving medicines.",
      "All associated taxes and service charges on the Nepal and Xizang Autonomous Region sides.",
    ],
    excludes: [
      "Single supplement on both the Nepal and Xizang Autonomous Region sides.",
      "Mainland China visa fee.",
      "Beverages and expenses of a personal nature.",
      "Visit to Astapad for the Kailash inner Darshan.",
      "Accommodation at Darchen for those returning midway through the Kailash Parikrama.",
      "Hospital treatment, rescue and evacuation costs.",
      "Trekking poles and personal gear.",
      "Guest travel insurance.",
      "Personal horse and porter charges during the Kailash Parikrama.",
      "Additional costs arising from unforeseen or unavoidable circumstances.",
      "Visa split and transportation costs in the event of early exit.",
      "Any change or new rule imposed by the authorities of the People's Republic of China.",
      "Tips and gratuities.",
    ],
    additionalExpenses: SHARED_ADDITIONAL_EXPENSES,
    additionalExpensesAdvisory: SHARED_ADDITIONAL_ADVISORY,
    currencyConversionNote: SHARED_CURRENCY_NOTE,
    accommodationDetails: {
      summary: "Twin or triple sharing hotels in Nepal and CIPSC-designated lodges across Xizang.",
      items: [
        "Kathmandu (3 nights): 4-star deluxe hotel",
        "Kodari (1 night): Best available hotel",
        "Nyalam, Saga, Mansarovar, Darchen, Diraphuk & Zuthulphuk (8 nights): CIPSC-designated hotel · best available",
      ],
    },
    mealsDetails: {
      summary: "Pure vegetarian Indian and Continental full-board catering.",
      items: [
        "Breakfast and dinner served freshly at hotels by our experienced kitchen team.",
        "Packed lunches provided during long drives and the three-day Kailash Parikrama.",
        "Includes 2 bottles of mineral water per pilgrim per day.",
      ],
    },
    transportDetails: {
      summary: "100% overland road transport from Kathmandu to Xizang and return.",
      items: [
        "Kathmandu airport arrival and departure transfers.",
        "Kathmandu – Kodari – Kathmandu by deluxe coach.",
        "Good-quality overland coaches/vehicles throughout the Xizang Autonomous Region leg.",
      ],
    },
  },

  // =========================================================================
  // 2. KHK — HELICOPTER JOURNEY VIA HUMLA (12 DAYS · FROM KATHMANDU)
  // =========================================================================
  {
    id: "kailash-khk",
    code: "KHK",
    slug: "khk-helicopter-via-humla",
    parentCategorySlug: "kailash-mansarovar-yatra",
    parentCategoryName: "Kailash Mansarovar Yatra",
    routeName: "Helicopter Journey via Humla",
    shortTitle: "KHK — Helicopter Journey via Humla (from Kathmandu)",
    durationDays: 12,
    durationLabel: "12 Days",
    grading: "Moderate to Strenuous",
    maxAltitude: "5,630 m · Dolma La",
    idealMonths: "May to September",
    startLocation: "Kathmandu",
    endLocation: "Kathmandu",
    borderTransport: "Simikot–Hilsa: Helicopter",
    heroImage: "/assets/heli-everest.jpg",
    gallery: [
      { src: "/assets/heli-everest.jpg", caption: "Himalayan helicopter lift across the remote Karnali gorges" },
      { src: "/assets/kathmandu_culture.jpg", caption: "Shri Pashupatinath Temple darshan in Kathmandu before flying west" },
      { src: "/images/trips/tibet.jpg", caption: "Xizang plateau drive from Purang to Sacred Lake Mansarovar" },
      { src: "/assets/lukla-airport.jpg", caption: "STOL Himalayan mountain aviation connecting Nepalgunj and Simikot" },
    ],
    shortDescription:
      "The swiftest route from Kathmandu: domestic flights via Nepalgunj to Simikot, a scenic helicopter lift over the Karnali gorges to Hilsa, acclimatisation at Purang, Sacred Lake Mansarovar, and the full three-day Kailash Parikrama.",
    programmeBrief:
      "The swiftest route from Kathmandu. A short domestic flight to Nepalgunj and on to Simikot, then a helicopter lift over the gorges of the Karnali to the border at Hilsa, reaching Sacred Lake Mansarovar and Holy Mount Kailash within days. Twelve days in total, combining scenic Himalayan flying with the full Parikrama experience, for pilgrims who wish to minimise time on the road.",
    overviewParagraphs: [
      "The helicopter route to Mount Kailash and Lake Mansarovar is the swiftest way for pilgrims starting in Kathmandu to reach the abode of Lord Shiva. From Kathmandu, a domestic flight carries you to Nepalgunj and onward to Simikot in the remote Karnali region, before a 20-minute helicopter flight crosses the gorges of the Karnali River to Hilsa.",
      "Along the way, you fly over some of the most dramatic and least-travelled terrain in the Himalaya, glimpsing terraced highland villages before walking 15 minutes across the Friendship Bridge to Sher and driving 1 hour to Purang (3,900 m) for acclimatisation.",
      "As a fly-heli-fly route with minimal road travel, KHK greatly reduces physical road strain compared with an overland crossing. Schedules depend on mountain weather and visibility, so flexibility is built into the operation for safety and comfort.",
    ],
    routeChain: [
      "Kathmandu",
      "Nepalgunj",
      "Simikot",
      "Hilsa",
      "Purang",
      "Lake Mansarovar",
      "Darchen",
      "Diraphuk",
      "Zuthulphuk",
      "Purang",
      "Hilsa",
      "Simikot",
      "Nepalgunj",
      "Kathmandu",
    ],
    highlights: [
      "Darshan of Shri Pashupatinath Temple, Kathmandu.",
      "Scenic flights over the Karnali region and a Helicopter flight from Simikot to Hilsa.",
      "Divine Darshan of Sacred Lake Mansarovar, Rakshas Tal (Ravan Lake) and Holy Mount Kailash.",
      "Parikrama of Lake Mansarovar with Puja and Vedic rituals on its shore.",
      "The three-day Parikrama of Holy Mount Kailash.",
      "Darshan of the four faces of Mount Kailash, Yama Dwar, Diraphuk Gompa, Shivasthali, Ganesh Kund, Ganesh Parvat, Dolma La and Gauri Kund.",
    ],
    itinerary: [
      {
        dayNumber: "01",
        title: "Arrival in Kathmandu (1,400 m)",
        startEndLocation: "Tribhuvan International Airport → Kathmandu",
        maxAltitude: "1,400 m",
        transportMode: "Airport transfer",
        accommodationLocation: "Kathmandu",
        accommodationDetail: "4-star deluxe hotel",
        programme:
          "On arrival at Tribhuvan International Airport, Kathmandu, our representative welcomes you with a garland and escorts you to your hotel. The remainder of the day is at leisure.",
      },
      {
        dayNumber: "02",
        title: "Kathmandu to Nepalgunj (150 m)",
        startEndLocation: "Kathmandu → Nepalgunj",
        maxAltitude: "1,400 m → 150 m",
        duration: "approx. 55 minutes flight",
        transportMode: "Domestic flight",
        accommodationLocation: "Nepalgunj",
        accommodationDetail: "4-star deluxe hotel",
        programme:
          "Morning Darshan of Shri Pashupatinath Temple. In the afternoon, transfer to the domestic airport for the flight to Nepalgunj. On arrival you are received and transferred to your hotel for the Yatra briefing and packing.",
      },
      {
        dayNumber: "03",
        title: "Nepalgunj to Simikot (2,910 m)",
        startEndLocation: "Nepalgunj → Simikot",
        maxAltitude: "2,910 m",
        duration: "approx. 50 minutes flight",
        transportMode: "Mountain flight",
        accommodationLocation: "Simikot",
        accommodationDetail: "Best available hotel",
        programme:
          "A scenic morning flight from Nepalgunj to Simikot with bird's-eye views of the Himalaya and the remote Karnali region. The rest of the day is free to rest and acclimatise in this small mountain town.",
      },
      {
        dayNumber: "04",
        title: "Simikot to Hilsa and Purang (3,640 m / 3,900 m)",
        startEndLocation: "Simikot → Hilsa → Sher → Purang",
        maxAltitude: "3,900 m",
        distance: "15 min walk + approx. 27 km road",
        duration: "approx. 20 min helicopter + 15 min walk + 1 hour drive",
        transportMode: "Helicopter, border walk & Xizang coach",
        accommodationLocation: "Purang",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "An early morning Helicopter flight to Hilsa (approx. 20 minutes). Assemble in a hotel for lunch, then walk for 15 minutes across the Friendship Bridge over the Karnali River, complete immigration formalities at Sher, and continue by road to Purang.",
      },
      {
        dayNumber: "05",
        title: "Acclimatisation Day at Purang",
        startEndLocation: "Purang",
        maxAltitude: "3,900 m",
        accommodationLocation: "Purang",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "A dedicated day at Purang to allow your body to adjust to the altitude. Take short walks around the town, visit nearby monasteries, and enjoy the surrounding Himalayan landscape.",
      },
      {
        dayNumber: "06",
        title: "Purang to Sacred Lake Mansarovar (4,590 m)",
        startEndLocation: "Purang → Lake Mansarovar",
        maxAltitude: "4,590 m",
        distance: "approx. 110 km",
        duration: "2 to 3 hours",
        transportMode: "Overland vehicle",
        accommodationLocation: "Mansarovar",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Drive to Sacred Lake Mansarovar. Divine Darshan of the lake and its Parikrama, with Darshan of the southern face (Guru Mukh) of Holy Mount Kailash, the snow massif of Gurla Mandhata (7,694 m), Chiu Gompa, and Rakshas Tal (Ravan Lake).",
      },
      {
        dayNumber: "07",
        title: "Lake Mansarovar to Darchen (4,670 m)",
        startEndLocation: "Lake Mansarovar → Darchen",
        maxAltitude: "4,670 m",
        transportMode: "Overland vehicle",
        accommodationLocation: "Darchen",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Morning spiritual activities, sunrise over Lake Mansarovar with Darshan of Mount Kailash, and Puja and Vedic rituals on the sacred shore. Drive to Darchen visiting Chiu Gompa and Rakshas Tal en route. Optional drive to Astapad & Serlung Monastery for inner darshan.",
      },
      {
        dayNumber: "08",
        title: "Darchen to Diraphuk (4,900 m) · Parikrama Day 1",
        startEndLocation: "Darchen → Yama Dwar → Diraphuk",
        maxAltitude: "4,900 m",
        distance: "approx. 13 km",
        duration: "approx. 20 min drive + 7 to 8 hours trek",
        transportMode: "Drive to Yama Dwar & Trek",
        accommodationLocation: "Diraphuk",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Drive to Yama Dwar (approx. 20 minutes), gateway to the Kailash Parikrama. Trek to Diraphuk with Darshan of the west face of Mount Kailash along the Lha Chu river. At Diraphuk, behold the north face, Kailash Purna Lingam, Nag (Vasuki) Swaroop, and Diraphuk Gompa.",
      },
      {
        dayNumber: "09",
        title: "Diraphuk to Zuthulphuk (4,790 m) · Parikrama Day 2",
        startEndLocation: "Diraphuk → Dolma La (5,630 m) → Zuthulphuk",
        maxAltitude: "5,630 m · Dolma La",
        distance: "approx. 22 km",
        duration: "9 to 10 hours",
        transportMode: "High-altitude Parikrama trek",
        accommodationLocation: "Zuthulphuk",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Cross Dolma La (5,630 m), the highest point of the journey, with Darshan of Shivasthali, Ganesh Kund, Ganesh Parvat, and Gauri Kund (5,608 m). On the descent, witness the east face of Mount Kailash, revered as the Shree Yantra.",
      },
      {
        dayNumber: "10",
        title: "Zuthulphuk to Hilsa · Parikrama Day 3",
        startEndLocation: "Zuthulphuk → Darchen → Purang → Hilsa",
        distance: "approx. 8 km trek + approx. 105 km drive",
        duration: "3 hours trek + approx. 20 min drive + 2 to 3 hours drive",
        transportMode: "Trek, Overland vehicle & border crossing",
        accommodationLocation: "Hilsa",
        accommodationDetail: "Best available hotel",
        programme:
          "A gentle 8 km trek (3 hours) completes the Kailash Parikrama. Drive 20 minutes to Darchen, take a short rest, drive to Purang (approx. 105 km, 2 to 3 hours), complete border formalities, and cross to Hilsa.",
      },
      {
        dayNumber: "11",
        title: "Hilsa to Simikot, Nepalgunj and Kathmandu",
        startEndLocation: "Hilsa → Simikot → Nepalgunj → Kathmandu",
        transportMode: "Helicopter & Domestic flights",
        accommodationLocation: "Kathmandu",
        accommodationDetail: "4-star deluxe hotel",
        programme:
          "Helicopter from Hilsa to Simikot, connecting with the scheduled flight to Nepalgunj and onward flight to Kathmandu. Transfer to your hotel.",
      },
      {
        dayNumber: "12",
        title: "Departure",
        startEndLocation: "Kathmandu → Tribhuvan International Airport",
        transportMode: "Airport transfer",
        accommodationLocation: "Departure",
        accommodationDetail: "Onward destination",
        programme:
          "Your sacred journey concludes. Transfer to Tribhuvan International Airport for your onward destination, carrying with you the blessings of Kailash and Mansarovar.",
      },
    ],
    itineraryFootnote:
      "Altitudes, distances and durations are approximate; the itinerary may be re-ordered per CIPSC/Xizang authority guidelines or natural conditions.",
    departures2027: buildBatches("KHK", {
      MAY: ["9", "12◯", "13◯", "15◯", "21", "27"],
      JUN: ["2", "8", "10◯", "11◯", "13◯", "19", "25"],
      JUL: ["1", "7", "10◯", "11◯", "13◯", "19", "25", "31"],
      AUG: ["6", "10", "11", "13", "19", "25", "31"],
      SEP: ["6", "10◯", "11◯", "13◯", "19"],
    }),
    privateDepartureNote:
      "Private group departures can be arranged on any date outside this calendar, subject to permit lead times.",
    publicPricingApproved: false,
    pricingDimensions: [
      {
        id: "khk-ind-group",
        groupBracket: "Group joining · or private group of 21 pax and above",
        nationalityCategory: "Indian Nationals",
        publicApprovedRate: null,
        notes: "Includes Kathmandu–Nepalgunj–Simikot airfare and Simikot–Hilsa helicopter shuttle.",
      },
      {
        id: "khk-ind-priv",
        groupBracket: "Private group · 11 to 20 pax",
        nationalityCategory: "Indian Nationals",
        publicApprovedRate: null,
        notes: "Private group departure from Kathmandu for 11–20 pilgrims.",
      },
      {
        id: "khk-nri-group",
        groupBracket: "Group joining (21+ pax) / Private group (5+ pax)",
        nationalityCategory: "NRIs / Foreign Nationals",
        publicApprovedRate: null,
        notes: "Foreign-national rate applies to private groups of 5+ persons; 1–4 foreign nationals joining an Indian group pay an additional USD 450 per person over the Indian-national rate.",
      },
    ],
    pricingConditions: [
      "2027 rates are based on 2026 tariffs; any revision by CIPSC or Foreign Affairs of Xizang Autonomous Region will apply accordingly.",
      "Any changes in programme and operation system by Chinese Authorities for 2027 apply without negotiation.",
      "Foreign-national rate applies to private groups of 5 persons or more. Foreign nationals joining an Indian group of up to 4 persons are charged an additional USD 450 per person over the applicable Indian-national rate.",
      "Package rates are inclusive of applicable taxes on the Nepal and Xizang sides.",
    ],
    adminVerificationFlags: [
      "Partner Pack net rates withheld from public display pending approved retail tariff.",
      "Source check: Summary table (p.1) lists KHK NRI/Foreign Joining 5+ as USD 4,500 whereas Costing table (p.8) lists USD 4,485 (11–20 pax) and USD 4,000 (21+ pax) — verify retail NRI tariff before publishing.",
    ],
    includes: [
      "Arrival and departure transfers.",
      "Accommodation in Kathmandu, Nepalgunj, Simikot and Hilsa as per the itinerary.",
      "Kathmandu – Nepalgunj – Kathmandu and Nepalgunj – Simikot – Nepalgunj airfare.",
      "Simikot – Hilsa – Simikot Helicopter flight.",
      "Good-quality vehicles on the Xizang Autonomous Region side.",
      "Parikrama of Sacred Lake Mansarovar and Holy Mount Kailash.",
      "All accommodation during the journey as per the itinerary.",
      "Full-board vegetarian Indian and Continental meals throughout the trip.",
      "Full-board vegetarian meals, including 2 bottles of mineral water per day.",
      "Team leader and experienced staff with personalised service.",
      "All Xizang Autonomous Region permits.",
      "China group visa fee (Indian passport holders only).",
      "Duffel bag and down jacket (down jacket on a returnable basis).",
      "First-aid kit, medical oxygen, pulse oximeter, Diamox and other essential medicines.",
      "All associated taxes and service charges on the Nepal and Xizang Autonomous Region sides.",
    ],
    excludes: [
      "Single supplement on both the Nepal and Xizang Autonomous Region sides.",
      "Mainland China visa fee.",
      "Visit to Astapad for the Kailash inner Darshan.",
      "Accommodation at Darchen for those returning midway through the Kailash Parikrama.",
      "Beverages and expenses of a personal nature.",
      "Hospital treatment, rescue and evacuation costs.",
      "Trekking poles and personal equipment.",
      "Personal insurance.",
      "Personal horse and porter charges during the Kailash Parikrama.",
      "Additional costs arising from unforeseen or unavoidable circumstances.",
      "Visa split and transportation costs in the event of early exit.",
      "Tips and gratuities.",
    ],
    additionalExpenses: SHARED_ADDITIONAL_EXPENSES,
    additionalExpensesAdvisory: SHARED_ADDITIONAL_ADVISORY,
    currencyConversionNote: SHARED_CURRENCY_NOTE,
    accommodationDetails: {
      summary: "4-star deluxe hotels in Kathmandu & Nepalgunj, mountain lodges in Simikot/Hilsa, and CIPSC hotels in Xizang.",
      items: [
        "Kathmandu (2 nights) & Nepalgunj (1 night): 4-star deluxe hotel",
        "Simikot (1 night) & Hilsa (1 night): Best available hotel",
        "Purang, Mansarovar, Darchen, Diraphuk & Zuthulphuk (6 nights): CIPSC-designated hotel · best available",
      ],
    },
    mealsDetails: {
      summary: "Pure vegetarian Indian and Continental full-board catering.",
      items: [
        "Full-board vegetarian meals throughout Nepal and Xizang.",
        "Packed lunches provided during the three-day Kailash Parikrama.",
        "Includes 2 bottles of mineral water per pilgrim per day.",
      ],
    },
    transportDetails: {
      summary: "Fly-Heli-Fly corridor eliminating multi-day Nepal highway driving.",
      items: [
        "Domestic flights: Kathmandu – Nepalgunj – Kathmandu & Nepalgunj – Simikot – Nepalgunj.",
        "Helicopter shuttle: Simikot – Hilsa – Simikot (approx. 20 minutes each way).",
        "Good-quality vehicles throughout the Xizang Autonomous Region leg.",
      ],
    },
  },

  // =========================================================================
  // 3. LKH — HELICOPTER JOURNEY VIA HUMLA (10 DAYS · FROM LUCKNOW)
  // =========================================================================
  {
    id: "kailash-lkh",
    code: "LKH",
    slug: "lkh-helicopter-from-lucknow",
    parentCategorySlug: "kailash-mansarovar-yatra",
    parentCategoryName: "Kailash Mansarovar Yatra",
    routeName: "Helicopter Journey via Humla",
    shortTitle: "LKH — Helicopter Journey via Humla (from Lucknow)",
    durationDays: 10,
    durationLabel: "10 Days",
    grading: "Moderate to Strenuous",
    maxAltitude: "5,630 m · Dolma La",
    idealMonths: "May to September",
    startLocation: "Lucknow",
    endLocation: "Lucknow",
    borderTransport: "Simikot–Hilsa: Helicopter",
    heroImage: "/images/trips/helicopter.jpg",
    gallery: [
      { src: "/images/trips/helicopter.jpg", caption: "Helicopter shuttle between Simikot and the Karnali border at Hilsa" },
      { src: "/images/trips/tibet.jpg", caption: "High-altitude Xizang drive from Purang to Sacred Lake Mansarovar" },
      { src: "/assets/step_airport_plane.jpg", caption: "Scheduled mountain flight connection between Nepalgunj and Simikot" },
      { src: "/images/trips/gosainkunda.jpg", caption: "Sacred alpine lake shores and Himalayan reflections" },
    ],
    shortDescription:
      "Our fastest 10-day pilgrimage beginning and ending in Lucknow: road transfer to Nepalgunj, flight to Simikot, helicopter to Hilsa, acclimatisation at Purang, Sacred Lake Mansarovar, and the full three-day Kailash Parikrama.",
    programmeBrief:
      "Our fastest departure from Lucknow. A road transfer to Nepalgunj, a mountain flight to Simikot and a helicopter crossing to Hilsa bring pilgrims to Sacred Lake Mansarovar and Holy Mount Kailash in just ten days. Built for pilgrims travelling from northern India who wish to complete the sacred Parikrama with the shortest possible time away from home.",
    overviewParagraphs: [
      "Our fastest departure to Mount Kailash and Lake Mansarovar begins in Lucknow. A 5-hour road transfer brings you across the India–Nepal border at Rupaidiha to Nepalgunj, from where a mountain flight carries you to Simikot in the remote Karnali region, followed by a 20-minute helicopter crossing to Hilsa.",
      "In just ten days, this route carries pilgrims across dramatic Himalayan gorges and highland settlements onto the Tibetan Plateau—including a full acclimatisation day at Purang (3,900 m) prior to Mansarovar and the three-day Kailash Parikrama.",
      "Designed as a road-fly-heli route with minimal transit days, LKH lets time-constrained pilgrims complete the entire Parikrama without compromising altitude preparation. Flight and helicopter legs remain subject to mountain weather and visibility.",
    ],
    routeChain: [
      "Lucknow",
      "Nepalgunj",
      "Simikot",
      "Hilsa",
      "Purang",
      "Lake Mansarovar",
      "Darchen",
      "Diraphuk",
      "Zuthulphuk",
      "Purang",
      "Hilsa",
      "Simikot",
      "Nepalgunj",
      "Lucknow",
    ],
    highlights: [
      "Scenic flights over the Karnali region and a Helicopter flight from Simikot to Hilsa.",
      "Divine Darshan of Sacred Lake Mansarovar, Rakshas Tal (Ravan Lake) and Holy Mount Kailash.",
      "Parikrama of Lake Mansarovar with Puja and Vedic rituals on its shore.",
      "The three-day Parikrama of Holy Mount Kailash.",
      "Darshan of the four faces of Mount Kailash, Yama Dwar, Diraphuk Gompa, Shivasthali, Ganesh Kund, Ganesh Parvat, Dolma La and Gauri Kund.",
    ],
    itinerary: [
      {
        dayNumber: "01",
        title: "Lucknow to Nepalgunj (150 m)",
        startEndLocation: "Lucknow → Rupaidiha Border → Nepalgunj",
        maxAltitude: "150 m",
        distance: "approx. 200 km",
        duration: "5 hours",
        transportMode: "Road transfer",
        accommodationLocation: "Nepalgunj",
        accommodationDetail: "4-star deluxe hotel",
        programme:
          "On arrival in Lucknow, you are received by our representative and driven to Nepalgunj, crossing the India–Nepal border at Rupaidiha. The remainder of the day is at leisure.",
      },
      {
        dayNumber: "02",
        title: "Nepalgunj to Simikot (2,910 m)",
        startEndLocation: "Nepalgunj → Simikot",
        maxAltitude: "2,910 m",
        duration: "approx. 50 minutes",
        transportMode: "Mountain flight",
        accommodationLocation: "Simikot",
        accommodationDetail: "Best available hotel",
        programme:
          "A scenic flight from Nepalgunj to Simikot with bird's-eye views of the Himalaya and the remote Karnali region. The rest of the day is free to rest and acclimatise in this small mountain town.",
      },
      {
        dayNumber: "03",
        title: "Simikot to Hilsa and Purang (3,640 m / 3,900 m)",
        startEndLocation: "Simikot → Hilsa → Sher → Purang",
        maxAltitude: "3,900 m",
        distance: "15 min walk + approx. 27 km road",
        duration: "approx. 20 min helicopter + 15 min walk + 1 hour drive",
        transportMode: "Helicopter, border walk & Xizang coach",
        accommodationLocation: "Purang",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Early morning Helicopter flight to Hilsa (approx. 20 minutes). Assemble in a hotel for lunch, walk 15 minutes across the Friendship Bridge over the Karnali River, complete immigration formalities at Sher, and continue by road to Purang.",
      },
      {
        dayNumber: "04",
        title: "Acclimatisation Day at Purang",
        startEndLocation: "Purang",
        maxAltitude: "3,900 m",
        accommodationLocation: "Purang",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "A restful day at Purang to allow your body to adjust to the altitude. Take short walks around the town, visit nearby monasteries, and enjoy the surrounding Himalayan landscape.",
      },
      {
        dayNumber: "05",
        title: "Purang to Sacred Lake Mansarovar (4,590 m)",
        startEndLocation: "Purang → Lake Mansarovar",
        maxAltitude: "4,590 m",
        distance: "approx. 110 km",
        duration: "2 to 3 hours",
        transportMode: "Overland vehicle",
        accommodationLocation: "Mansarovar",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Drive to Sacred Lake Mansarovar. Divine Darshan of the sacred lake and its Parikrama, with Darshan of the southern face (Guru Mukh) of Holy Mount Kailash, Gurla Mandhata (7,694 m), Chiu Gompa, and Rakshas Tal (Ravan Lake).",
      },
      {
        dayNumber: "06",
        title: "Lake Mansarovar to Darchen (4,670 m)",
        startEndLocation: "Lake Mansarovar → Darchen",
        maxAltitude: "4,670 m",
        transportMode: "Overland vehicle",
        accommodationLocation: "Darchen",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Morning spiritual activities, sunrise over Lake Mansarovar with Darshan of Mount Kailash, and Puja and Vedic rituals on the sacred shore. Drive to Darchen visiting Chiu Gompa and Rakshas Tal en route. Optional drive to Astapad & Serlung Monastery for inner darshan.",
      },
      {
        dayNumber: "07",
        title: "Darchen to Diraphuk (4,900 m) · Parikrama Day 1",
        startEndLocation: "Darchen → Yama Dwar → Diraphuk",
        maxAltitude: "4,900 m",
        distance: "approx. 13 km",
        duration: "approx. 20 min drive + 7 to 8 hours trek",
        transportMode: "Drive to Yama Dwar & Trek",
        accommodationLocation: "Diraphuk",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Drive to Yama Dwar (approx. 20 minutes) and begin the trek to Diraphuk with Darshan of the west face of Mount Kailash along the Lha Chu river. At Diraphuk, behold the north face, Kailash Purna Lingam, Nag (Vasuki) Swaroop, and Diraphuk Gompa.",
      },
      {
        dayNumber: "08",
        title: "Diraphuk to Zuthulphuk (4,790 m) · Parikrama Day 2",
        startEndLocation: "Diraphuk → Dolma La (5,630 m) → Zuthulphuk",
        maxAltitude: "5,630 m · Dolma La",
        distance: "approx. 22 km",
        duration: "9 to 10 hours",
        transportMode: "High-altitude Parikrama trek",
        accommodationLocation: "Zuthulphuk",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Cross Dolma La (5,630 m), the highest point of the journey, with Darshan of Shivasthali, Ganesh Kund, Ganesh Parvat, and Gauri Kund (5,608 m). On the descent, witness the east face of Mount Kailash, revered as the Shree Yantra.",
      },
      {
        dayNumber: "09",
        title: "Zuthulphuk to Hilsa · Parikrama Day 3",
        startEndLocation: "Zuthulphuk → Darchen → Purang → Hilsa",
        distance: "approx. 8 km trek + approx. 105 km drive",
        duration: "3 hours trek + approx. 20 min drive + 2 to 3 hours drive",
        transportMode: "Trek, Overland vehicle & border crossing",
        accommodationLocation: "Hilsa",
        accommodationDetail: "Best available hotel",
        programme:
          "A gentle 8 km trek (3 hours) completes the Kailash Parikrama. Drive 20 minutes to Darchen, take a short rest, drive to Purang (approx. 105 km, 2 to 3 hours), complete border formalities, and cross to Hilsa.",
      },
      {
        dayNumber: "10",
        title: "Hilsa to Simikot, Nepalgunj and Lucknow",
        startEndLocation: "Hilsa → Simikot → Nepalgunj → Lucknow",
        distance: "approx. 200 km road",
        duration: "Helicopter + Flight + 5 hours road",
        transportMode: "Helicopter, Domestic flight & Road transfer",
        accommodationLocation: "Lucknow",
        accommodationDetail: "Drop-off",
        programme:
          "Helicopter from Hilsa to Simikot, connecting with the scheduled flight to Nepalgunj. Freshen up at the hotel in Nepalgunj, then continue by road to Lucknow (approx. 200 km, 5 hours) for your onward destination.",
      },
    ],
    itineraryFootnote:
      "Altitudes, distances and durations are approximate; the itinerary may be re-ordered per CIPSC/Xizang authority guidelines or natural conditions.",
    departures2027: buildBatches("LKH", {
      MAY: ["10", "13◯", "14◯", "16◯", "22", "28"],
      JUN: ["3", "9", "11◯", "12◯", "14◯", "20", "26"],
      JUL: ["2", "8", "11◯", "12◯", "14◯", "20", "26"],
      AUG: ["1", "7", "11◯", "12◯", "14◯", "20", "26"],
      SEP: ["1", "7", "11◯", "12◯", "14◯", "20"],
    }),
    privateDepartureNote:
      "Private group departures can be arranged on any date outside this calendar, subject to permit lead times.",
    publicPricingApproved: false,
    pricingDimensions: [
      {
        id: "lkh-ind-group",
        groupBracket: "Group joining · or private group of 21 pax and above",
        nationalityCategory: "Indian Nationals",
        publicApprovedRate: null,
        notes: "Includes Lucknow–Nepalgunj transfers, Nepalgunj–Simikot airfare, and Simikot–Hilsa helicopter.",
      },
      {
        id: "lkh-ind-priv",
        groupBracket: "Private group · 11 to 20 pax",
        nationalityCategory: "Indian Nationals",
        publicApprovedRate: null,
        notes: "Private group departure from Lucknow for 11–20 pilgrims.",
      },
      {
        id: "lkh-nri-group",
        groupBracket: "Group joining (21+ pax) / Private group (5+ pax)",
        nationalityCategory: "NRIs / Foreign Nationals",
        publicApprovedRate: null,
        notes: "Foreign-national rate applies to private groups of 5+ persons; 1–4 foreign nationals joining an Indian group pay an additional USD 250 per person over the Indian-national rate.",
      },
    ],
    pricingConditions: [
      "2027 rates are based on 2026 tariffs; any revision by CIPSC or Foreign Affairs of Xizang Autonomous Region will apply accordingly.",
      "Any changes in programme and operation system by Chinese Authorities for 2027 apply without negotiation.",
      "Foreign-national rate applies to private groups of 5 persons or more. Foreign nationals joining an Indian group of up to 4 persons are charged an additional USD 250 per person over the applicable Indian-national rate.",
      "Package rates are inclusive of applicable taxes on the Nepal and Xizang sides. Accommodation on the India side is excluded.",
    ],
    adminVerificationFlags: [
      "Partner Pack net rates withheld from public display pending approved retail tariff.",
      "Source check: Summary table (p.1) lists LKH NRI/Foreign Joining 5+ equal to Private 11–20 tier (p.13) rather than Group Joining 21+ tier (p.13) — verify retail NRI tariff before publishing.",
    ],
    includes: [
      "Arrival and departure transfers (Lucknow – Nepalgunj – Lucknow).",
      "Twin or triple sharing accommodation in Nepalgunj, Simikot and Hilsa.",
      "Nepalgunj – Simikot – Nepalgunj airfare.",
      "Simikot – Hilsa – Simikot Helicopter flight.",
      "Good-quality vehicles on the Xizang Autonomous Region side.",
      "Parikrama of Sacred Lake Mansarovar and Holy Mount Kailash.",
      "All accommodation during the journey as per the itinerary.",
      "Full-board vegetarian Indian and Continental meals throughout the trip.",
      "Full-board vegetarian meals, including 2 bottles of mineral water per day.",
      "Team leader and experienced staff with personalised service.",
      "All Xizang Autonomous Region permits.",
      "China group visa fee (Indian passport holders only).",
      "Duffel bag and down jacket (down jacket on a returnable basis).",
      "First-aid kit, medical oxygen, pulse oximeter, Diamox and other essential medicines.",
      "All associated taxes and service charges on the Nepal and Xizang Autonomous Region sides.",
    ],
    excludes: [
      "Accommodation on the India side.",
      "Single supplement on both the Nepal and Xizang Autonomous Region sides.",
      "Mainland China visa fee.",
      "Beverages and expenses of a personal nature.",
      "Visit to Astapad for the Kailash inner Darshan.",
      "Accommodation at Darchen for those returning midway through the Kailash Parikrama.",
      "Hospital treatment, rescue and evacuation costs.",
      "Trekking poles and personal gear.",
      "Guest travel insurance.",
      "Personal horse and porter charges during the Kailash Parikrama.",
      "Additional costs arising from unforeseen or unavoidable circumstances.",
      "Visa split and transportation costs in the event of early exit.",
      "Tips and gratuities.",
    ],
    additionalExpenses: SHARED_ADDITIONAL_EXPENSES,
    additionalExpensesAdvisory: SHARED_ADDITIONAL_ADVISORY,
    currencyConversionNote: SHARED_CURRENCY_NOTE,
    accommodationDetails: {
      summary: "Twin or triple sharing accommodation in Nepalgunj, Simikot, Hilsa, and CIPSC lodges in Xizang (India-side hotel excluded).",
      items: [
        "Nepalgunj (1 night + Day 10 freshen-up): 4-star deluxe hotel",
        "Simikot (1 night) & Hilsa (1 night): Best available hotel",
        "Purang, Mansarovar, Darchen, Diraphuk & Zuthulphuk (6 nights): CIPSC-designated hotel · best available",
      ],
    },
    mealsDetails: {
      summary: "Pure vegetarian Indian and Continental full-board catering.",
      items: [
        "Full-board vegetarian meals throughout Nepal and Xizang.",
        "Packed lunches provided during the three-day Kailash Parikrama.",
        "Includes 2 bottles of mineral water per pilgrim per day.",
      ],
    },
    transportDetails: {
      summary: "Road-Fly-Heli connection directly from Lucknow.",
      items: [
        "Road transfer: Lucknow – Nepalgunj – Lucknow (approx. 200 km, 5 hours each way).",
        "Domestic flight: Nepalgunj – Simikot – Nepalgunj (approx. 50 minutes).",
        "Helicopter shuttle: Simikot – Hilsa – Simikot (approx. 20 minutes).",
        "Good-quality vehicles throughout the Xizang Autonomous Region leg.",
      ],
    },
  },

  // =========================================================================
  // 4. LKJ — JEEP JOURNEY VIA HUMLA (11 DAYS · FROM LUCKNOW)
  // =========================================================================
  {
    id: "kailash-lkj",
    code: "LKJ",
    slug: "lkj-jeep-via-humla",
    parentCategorySlug: "kailash-mansarovar-yatra",
    parentCategoryName: "Kailash Mansarovar Yatra",
    routeName: "Jeep Journey via Humla",
    shortTitle: "LKJ — Jeep Journey via Humla (from Lucknow)",
    durationDays: 11,
    durationLabel: "11 Days",
    grading: "Moderate to Strenuous",
    maxAltitude: "5,630 m · Dolma La",
    idealMonths: "May to September",
    startLocation: "Lucknow",
    endLocation: "Lucknow",
    borderTransport: "Simikot–Hilsa: Jeep",
    heroImage: "/images/trips/mustang.jpg",
    gallery: [
      { src: "/images/trips/mustang.jpg", caption: "Rugged trans-Himalayan highland road terrain along the Humla corridor" },
      { src: "/images/trips/tibet.jpg", caption: "Overland plateau approach toward Sacred Lake Mansarovar" },
      { src: "/assets/mustang-vip.jpg", caption: "Traditional Himalayan highland villages and terraced valleys" },
      { src: "/images/trips/foothills.jpg", caption: "River gorge scenery between Simikot and the Hilsa border" },
    ],
    shortDescription:
      "An adventurous 11-day Lucknow departure combining the Nepalgunj–Simikot mountain flight with a 92 km scenic Jeep drive along the Karnali River through remote Humla to Hilsa, Sacred Lake Mansarovar, and the Kailash Parikrama.",
    programmeBrief:
      "An adventurous departure from Lucknow. Following the same flight to Simikot as our helicopter route, this itinerary continues by jeep along the Karnali River through the remote valleys of Humla to the border at Hilsa. Eleven days of overland travel through some of the most remote country on the journey, for pilgrims who wish to see Humla by road at a lower fare than the helicopter route.",
    overviewParagraphs: [
      "An adventurous alternative to the helicopter shuttle, LKJ carries pilgrims from Lucknow to Nepalgunj by road and by mountain flight to Simikot (2,910 m), before continuing by Jeep (approx. 92 km, 5 to 6 hours) along the Karnali River through the remote valleys of Humla to Hilsa (3,640 m).",
      "The rugged mountain road winds past traditional villages and terraced hillsides, offering close-up views of daily life in the Karnali highlands at a gentler altitude progression before walking 20 minutes across the Karnali bridge to Sher and driving to Purang (3,900 m).",
      "Trading one extra day of mountain driving in place of the Simikot–Hilsa helicopter leg, LKJ reaches Sacred Lake Mansarovar and completes the three-day Kailash Parikrama within eleven days round-trip from Lucknow.",
    ],
    routeChain: [
      "Lucknow",
      "Nepalgunj",
      "Simikot",
      "Hilsa",
      "Purang",
      "Lake Mansarovar",
      "Darchen",
      "Diraphuk",
      "Zuthulphuk",
      "Purang",
      "Simikot",
      "Nepalgunj",
      "Lucknow",
    ],
    highlights: [
      "A scenic flight over the Karnali region and a Jeep journey through the remote valleys of Humla.",
      "Divine Darshan of Sacred Lake Mansarovar, Rakshas Tal (Ravan Lake) and Holy Mount Kailash.",
      "Parikrama of Lake Mansarovar with Puja and Vedic rituals on its shore.",
      "The three-day Parikrama of Holy Mount Kailash.",
      "Darshan of the four faces of Mount Kailash, Yama Dwar, Diraphuk Gompa, Shivasthali, Ganesh Kund, Ganesh Parvat, Dolma La and Gauri Kund.",
    ],
    itinerary: [
      {
        dayNumber: "01",
        title: "Lucknow to Nepalgunj (150 m)",
        startEndLocation: "Lucknow → Rupaidiha Border → Nepalgunj",
        maxAltitude: "150 m",
        distance: "approx. 200 km",
        duration: "4 to 5 hours",
        transportMode: "Road transfer",
        accommodationLocation: "Nepalgunj",
        accommodationDetail: "4-star deluxe hotel",
        programme:
          "On arrival in Lucknow, you are received by our representative and driven to Nepalgunj, crossing the India–Nepal border at Rupaidiha. The remainder of the day is at leisure.",
      },
      {
        dayNumber: "02",
        title: "Nepalgunj to Simikot (2,910 m)",
        startEndLocation: "Nepalgunj → Simikot",
        maxAltitude: "2,910 m",
        duration: "approx. 50 minutes",
        transportMode: "Mountain flight",
        accommodationLocation: "Simikot",
        accommodationDetail: "Best available hotel",
        programme:
          "A scenic flight from Nepalgunj to Simikot with bird's-eye views of the Himalaya and the remote Karnali region. The rest of the day is free to rest and acclimatise in this small mountain town.",
      },
      {
        dayNumber: "03",
        title: "Simikot to Hilsa (3,640 m)",
        startEndLocation: "Simikot → Humla Karnali Valley → Hilsa",
        maxAltitude: "3,640 m",
        distance: "approx. 92 km",
        duration: "5 to 6 hours",
        transportMode: "4WD Mountain Jeep",
        accommodationLocation: "Hilsa",
        accommodationDetail: "Best available hotel",
        programme:
          "An early morning Jeep journey from Simikot to Hilsa. The rugged mountain road winds through remote valleys and traditional villages along the Karnali River with spectacular Himalayan views. On arrival in Hilsa, rest and prepare for crossing into the Xizang Autonomous Region.",
      },
      {
        dayNumber: "04",
        title: "Hilsa to Purang (3,900 m)",
        startEndLocation: "Hilsa → Sher → Purang",
        maxAltitude: "3,900 m",
        distance: "20 min walk + approx. 27 km road",
        duration: "20 min walk + 1 hour drive",
        transportMode: "Border walk & Xizang vehicle",
        accommodationLocation: "Purang",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Walk for 20 minutes across the bridge over the Karnali River to Sher, complete immigration formalities, and continue by road to Purang. Spend the afternoon on short acclimatisation walks around town and nearby monasteries.",
      },
      {
        dayNumber: "05",
        title: "Purang to Sacred Lake Mansarovar (4,590 m)",
        startEndLocation: "Purang → Lake Mansarovar",
        maxAltitude: "4,590 m",
        distance: "approx. 110 km",
        duration: "2 to 3 hours",
        transportMode: "Overland vehicle",
        accommodationLocation: "Mansarovar",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Drive to Sacred Lake Mansarovar. Divine Darshan of the sacred lake and its Parikrama, with Darshan of the southern face (Guru Mukh) of Holy Mount Kailash, Gurla Mandhata (7,694 m), Chiu Gompa, and Rakshas Tal (Ravan Lake).",
      },
      {
        dayNumber: "06",
        title: "Lake Mansarovar to Darchen (4,670 m)",
        startEndLocation: "Lake Mansarovar → Darchen",
        maxAltitude: "4,670 m",
        transportMode: "Overland vehicle",
        accommodationLocation: "Darchen",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Morning spiritual activities, sunrise over Lake Mansarovar with Darshan of Mount Kailash, and Puja and Vedic rituals on the sacred shore. Drive to Darchen visiting Chiu Gompa and Rakshas Tal en route. Optional drive to Astapad & Serlung Monastery for inner darshan.",
      },
      {
        dayNumber: "07",
        title: "Darchen to Diraphuk (4,900 m) · Parikrama Day 1",
        startEndLocation: "Darchen → Yama Dwar → Diraphuk",
        maxAltitude: "4,900 m",
        distance: "approx. 13 km",
        duration: "approx. 20 min drive + 7 to 8 hours trek",
        transportMode: "Drive to Yama Dwar & Trek",
        accommodationLocation: "Diraphuk",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Drive to Yama Dwar (approx. 20 minutes) and begin the trek to Diraphuk with Darshan of the west face of Mount Kailash along the Lha Chu river. At Diraphuk, behold the north face, Kailash Purna Lingam, Nag (Vasuki) Swaroop, and Diraphuk Gompa.",
      },
      {
        dayNumber: "08",
        title: "Diraphuk to Zuthulphuk (4,790 m) · Parikrama Day 2",
        startEndLocation: "Diraphuk → Dolma La (5,630 m) → Zuthulphuk",
        maxAltitude: "5,630 m · Dolma La",
        distance: "approx. 22 km",
        duration: "9 to 10 hours",
        transportMode: "High-altitude Parikrama trek",
        accommodationLocation: "Zuthulphuk",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "Cross Dolma La (5,630 m), the highest point of the journey, with Darshan of Shivasthali, Ganesh Kund, Ganesh Parvat, and Gauri Kund (5,608 m). On the descent, witness the east face of Mount Kailash, revered as the Shree Yantra.",
      },
      {
        dayNumber: "09",
        title: "Zuthulphuk to Purang · Parikrama Day 3",
        startEndLocation: "Zuthulphuk → Darchen → Purang",
        distance: "approx. 8 km trek + approx. 105 km drive",
        duration: "3 hours trek + approx. 20 min drive + 2 to 3 hours drive",
        transportMode: "Trek & Overland vehicle",
        accommodationLocation: "Purang",
        accommodationDetail: "CIPSC-designated hotel · best available",
        programme:
          "A gentle 8 km trek (3 hours) completes the Kailash Parikrama. Drive 20 minutes to Darchen, take a short rest, and drive onward to Purang (approx. 105 km, 2 to 3 hours).",
      },
      {
        dayNumber: "10",
        title: "Purang to Simikot",
        startEndLocation: "Purang → Sher → Hilsa → Simikot",
        distance: "20 min walk + approx. 92 km Jeep",
        duration: "Drive to Sher + 20 min walk + 5 to 6 hours Jeep",
        transportMode: "Overland vehicle, border walk & 4WD Jeep",
        accommodationLocation: "Simikot",
        accommodationDetail: "Best available hotel",
        programme:
          "Drive from Purang to Sher, complete border formalities, and walk 20 minutes to the hotel in Hilsa. After lunch, continue by Jeep from Hilsa to Simikot (approx. 92 km, 5 to 6 hours).",
      },
      {
        dayNumber: "11",
        title: "Simikot to Nepalgunj and Lucknow",
        startEndLocation: "Simikot → Nepalgunj → Lucknow",
        distance: "approx. 200 km road",
        duration: "Flight + 4 to 5 hours road",
        transportMode: "Mountain flight & Road transfer",
        accommodationLocation: "Lucknow",
        accommodationDetail: "Drop-off",
        programme:
          "Fly from Simikot to Nepalgunj. Freshen up at the hotel in Nepalgunj, then continue by road to Lucknow (approx. 200 km, 4 to 5 hours) for your onward destination.",
      },
    ],
    itineraryFootnote:
      "Altitudes, distances and durations are approximate; the itinerary may be re-ordered per CIPSC/Xizang authority guidelines or natural conditions.",
    departures2027: buildBatches("LKJ", {
      MAY: ["10", "13◯", "14◯", "16◯", "22", "28"],
      JUN: ["3", "9", "11◯", "12◯", "14◯", "20", "26", "30"],
      JUL: ["2", "8", "11◯", "12◯", "14◯", "20", "26"],
      AUG: ["1", "7", "11◯", "12◯", "14◯", "20", "26"],
      SEP: ["1", "7", "11◯", "12◯", "14◯", "20"],
    }),
    privateDepartureNote:
      "Private group departures can be arranged on any date outside this calendar, subject to permit lead times.",
    publicPricingApproved: false,
    pricingDimensions: [
      {
        id: "lkj-ind-group",
        groupBracket: "Group joining · or private group of 21 pax and above",
        nationalityCategory: "Indian Nationals",
        publicApprovedRate: null,
        notes: "Includes Lucknow–Nepalgunj road transfers, Nepalgunj–Simikot airfare, and Simikot–Hilsa round-trip Jeep.",
      },
      {
        id: "lkj-ind-priv",
        groupBracket: "Private group · 11 to 20 pax",
        nationalityCategory: "Indian Nationals",
        publicApprovedRate: null,
        notes: "Private group departure from Lucknow for 11–20 pilgrims.",
      },
      {
        id: "lkj-nri-group",
        groupBracket: "NRIs / Foreign Nationals (5+ pax or joining 1–4 pax)",
        nationalityCategory: "NRIs / Foreign Nationals",
        publicApprovedRate: null,
        notes: "Source pack lists NRI/Foreign column as '—' on LKJ table while noting +USD 250 supplement for 1–4 foreign nationals joining an Indian group; request confirmed quotation.",
      },
    ],
    pricingConditions: [
      "2027 rates are based on 2026 tariffs; any revision by CIPSC or Foreign Affairs of Xizang Autonomous Region will apply accordingly.",
      "Any changes in programme and operation system by Chinese Authorities for 2027 apply without negotiation.",
      "Foreign nationals joining an Indian group of up to 4 persons are charged an additional USD 250 per person over the applicable Indian-national rate; standalone NRI/Foreign group rate on LKJ is upon request.",
      "Package rates are inclusive of applicable taxes on the Nepal and Xizang sides. Accommodation on the India side is excluded.",
    ],
    adminVerificationFlags: [
      "Partner Pack net rates withheld from public display pending approved retail tariff.",
      "Source check: LKJ Costing table (p.1 & p.18) marks NRIs / Foreign Nationals column as '—' while bullet 3 references foreign-national group rules — confirm NRI eligibility/tariff for LKJ.",
    ],
    includes: [
      "Arrival and departure transfers (Lucknow – Nepalgunj – Lucknow).",
      "Twin or triple sharing accommodation in Nepalgunj, Simikot and Hilsa.",
      "Nepalgunj – Simikot – Nepalgunj airfare.",
      "Simikot – Hilsa – Simikot round-trip transportation by Jeep.",
      "Good-quality vehicles on the Xizang Autonomous Region side.",
      "Parikrama of Sacred Lake Mansarovar and Holy Mount Kailash.",
      "All accommodation during the journey as per the itinerary.",
      "Full-board vegetarian Indian and Continental meals throughout the trip.",
      "Full-board vegetarian meals, including 2 bottles of mineral water per day.",
      "Team leader and experienced staff with personalised service.",
      "All Xizang Autonomous Region permits.",
      "China group visa fee (Indian passport holders only).",
      "Duffel bag and down jacket (down jacket on a returnable basis).",
      "First-aid kit, medical oxygen, pulse oximeter, Diamox and other essential medicines.",
      "All associated taxes and service charges on the Nepal and Xizang Autonomous Region sides.",
    ],
    excludes: [
      "Accommodation on the India side.",
      "Single supplement on both the Nepal and Xizang Autonomous Region sides.",
      "Mainland China visa fee.",
      "Beverages and expenses of a personal nature.",
      "Visit to Astapad for the Kailash inner Darshan.",
      "Accommodation at Darchen for those returning midway through the Kailash Parikrama.",
      "Hospital treatment, rescue and evacuation costs.",
      "Trekking poles and personal gear.",
      "Guest travel insurance.",
      "Personal horse and porter charges during the Kailash Parikrama.",
      "Additional costs arising from unforeseen or unavoidable circumstances.",
      "Visa split and transportation costs in the event of early exit.",
      "Tips and gratuities.",
    ],
    additionalExpenses: SHARED_ADDITIONAL_EXPENSES,
    additionalExpensesAdvisory: SHARED_ADDITIONAL_ADVISORY,
    currencyConversionNote: SHARED_CURRENCY_NOTE,
    accommodationDetails: {
      summary: "Twin or triple sharing hotels in Nepalgunj, Simikot (2 nights), Hilsa (1 night), and CIPSC lodges in Xizang.",
      items: [
        "Nepalgunj (1 night + Day 11 freshen-up): 4-star deluxe hotel",
        "Simikot (2 nights) & Hilsa (1 night): Best available hotel",
        "Purang (2 nights), Mansarovar, Darchen, Diraphuk & Zuthulphuk (6 nights total): CIPSC-designated hotel · best available",
      ],
    },
    mealsDetails: {
      summary: "Pure vegetarian Indian and Continental full-board catering.",
      items: [
        "Full-board vegetarian meals throughout Nepal and Xizang.",
        "Packed lunches provided during Jeep drives and the three-day Kailash Parikrama.",
        "Includes 2 bottles of mineral water per pilgrim per day.",
      ],
    },
    transportDetails: {
      summary: "Road-Fly-Jeep corridor through the remote Humla Karnali valley.",
      items: [
        "Road transfer: Lucknow – Nepalgunj – Lucknow (approx. 200 km, 4 to 5 hours each way).",
        "Domestic flight: Nepalgunj – Simikot – Nepalgunj (approx. 50 minutes).",
        "4WD Jeep shuttle: Simikot – Hilsa – Simikot (approx. 92 km, 5 to 6 hours each way).",
        "Good-quality vehicles throughout the Xizang Autonomous Region leg.",
      ],
    },
  },
];

export function getKailashRouteBySlug(slug: string): KailashRouteRecord | null {
  return KAILASH_ROUTES.find((r) => r.slug === slug) ?? null;
}

export function getOtherKailashRoutes(currentSlug: string): KailashRouteRecord[] {
  return KAILASH_ROUTES.filter((r) => r.slug !== currentSlug);
}
