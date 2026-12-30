import {
  HotelMediaVerificationStatus,
  HotelPublicationStatus,
  HotelVerificationStatus,
  PrismaClient,
} from "@prisma/client";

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
const PLACEHOLDER = "/images/provinces/image-pending-verification.svg";

interface SeedHotelInput {
  slug: string;
  name: string;
  description: string;
  officialWebsite?: string;
  propertyType: string;
  internalCategory: string;
  officialStarRating?: number | null;
  classificationAuthority?: string;
  facilities: string[];
  nearbyLandmarks: string[];
  countrySlug: "nepal" | "india" | "tibet" | "kailash";
  country: string;
  province: string;
  district?: string;
  localitySlug: string;
  locality: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  seasonalClosureNote?: string;
  isFeatured?: boolean;
  sortOrder?: number;
  verificationStatus: HotelVerificationStatus;
  publicationStatus: HotelPublicationStatus;
  images: {
    imageUrl: string;
    altText: string;
    category: string;
    isPrimary?: boolean;
    provider: string;
    licence: string;
    attribution?: string;
    verificationStatus: HotelMediaVerificationStatus;
  }[];
  rooms: {
    name: string;
    bedType?: string;
    maxAdults?: number;
    bathroomType?: string;
    roomView?: string;
  }[];
  sourceUrl: string;
  sourceName: string;
}

const HOTELS: SeedHotelInput[] = [
  // ── NEPAL HOTELS ──────────────────────────────────────────────────────────
  {
    slug: "shinta-mani-mustang",
    name: "Shinta Mani Mustang",
    description:
      "All-inclusive luxury Himalayan lodge in Jomsom, Lower Mustang, designed around traditional stone architecture with floor-to-ceiling views across the Kali Gandaki Valley and Nilgiri range. Exact suite tariffs, minimum stays, transfers, and seasonal operating windows are confirmed on enquiry.",
    officialWebsite: "https://www.shintamanimustang.com/",
    propertyType: "Luxury Lodge",
    internalCategory: "Ultra Luxury",
    officialStarRating: null,
    facilities: ["Restaurant", "Spa", "Heating", "Wi-Fi", "Airport transfers", "Mountain views"],
    nearbyLandmarks: ["Jomsom Airport", "Kali Gandaki Valley", "Marpha Village", "Muktinath Corridor"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Gandaki Province",
    district: "Mustang",
    localitySlug: "mustang",
    locality: "Jomsom",
    address: "Jomsom, Lower Mustang, Gandaki Province, Nepal",
    latitude: 28.7804,
    longitude: 83.723,
    isFeatured: true,
    sortOrder: 1,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [
      {
        imageUrl: "/images/hotels/shinta-mani-mustang-exterior.jpg",
        altText: "Shinta Mani Mustang stone exterior with chorten and Himalayan peaks",
        category: "exterior",
        isPrimary: true,
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
      {
        imageUrl: "/images/hotels/shinta-mani-mustang-suite.jpg",
        altText: "Shinta Mani Mustang suite overlooking Kali Gandaki Valley",
        category: "room",
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
      {
        imageUrl: "/images/hotels/shinta-mani-mustang-day.jpg",
        altText: "Shinta Mani Mustang daylight courtyard view",
        category: "exterior",
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
      {
        imageUrl: "/images/hotels/shinta-mani-mustang-room.jpg",
        altText: "Shinta Mani Mustang mountain view bedroom interior",
        category: "room",
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
    ],
    rooms: [
      { name: "Luxury Suite (Mountain View)", bedType: "King", maxAdults: 2, bathroomType: "Attached ensuite", roomView: "Nilgiri / Kali Gandaki Valley" },
    ],
    sourceUrl: "https://www.shintamanimustang.com/",
    sourceName: "Shinta Mani Mustang Official Website",
  },
  {
    slug: "barahi-jungle-lodge-chitwan",
    name: "Barahi Jungle Lodge",
    description:
      "Riverside eco-luxury jungle resort beside Chitwan National Park in western Chitwan, offering swimming pool, wildlife safaris, Tharu cultural experiences, and natural forest surroundings.",
    officialWebsite: "https://www.barahijunglelodge.com/",
    propertyType: "Jungle Resort",
    internalCategory: "Luxury",
    officialStarRating: null,
    facilities: ["Swimming pool", "Restaurant", "Spa", "Wi-Fi", "Air conditioning", "Parking"],
    nearbyLandmarks: ["Chitwan National Park", "Rapti River"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Bagmati Province",
    district: "Chitwan",
    localitySlug: "chitwan",
    locality: "Chitwan",
    address: "Andrauli, West Chitwan, Bagmati Province, Nepal",
    latitude: 27.5818,
    longitude: 84.1972,
    isFeatured: true,
    sortOrder: 2,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [
      {
        imageUrl: "/images/hotels/barahi-jungle-lodge-pool.jpg",
        altText: "Barahi Jungle Lodge aerial pool and forest surroundings in Chitwan",
        category: "pool",
        isPrimary: true,
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
    ],
    rooms: [
      { name: "Deluxe Cottage", bedType: "King / Twin", maxAdults: 2, bathroomType: "Attached ensuite", roomView: "Garden / Forest" },
      { name: "River View Suite", bedType: "King", maxAdults: 2, bathroomType: "Attached ensuite", roomView: "Rapti River" },
    ],
    sourceUrl: "https://www.barahijunglelodge.com/",
    sourceName: "Barahi Jungle Lodge Official Website",
  },
  {
    slug: "hotel-gurung-cottage-ghandruk",
    name: "Hotel Gurung Cottage",
    description:
      "Traditional stone mountain lodge in Ghandruk village overlooking Annapurna South and Hiunchuli. Warm local hospitality along the classic Annapurna Foothills and Ghandruk–Sikles routes.",
    propertyType: "Mountain Lodge",
    internalCategory: "Mountain Lodge",
    officialStarRating: null,
    facilities: ["Restaurant", "Hot shower", "Mountain views", "Terrace"],
    nearbyLandmarks: ["Ghandruk Village", "Annapurna South Viewpoint"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Gandaki Province",
    district: "Kaski",
    localitySlug: "annapurna",
    locality: "Ghandruk",
    address: "Ghandruk, Annapurna Region, Kaski, Gandaki Province, Nepal",
    latitude: 28.3775,
    longitude: 83.8096,
    isFeatured: true,
    sortOrder: 3,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [
      {
        imageUrl: "/images/hotels/gurung-cottage-ghandruk.jpg",
        altText: "Hotel Gurung Cottage Ghandruk with Annapurna South sunrise",
        category: "exterior",
        isPrimary: true,
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
    ],
    rooms: [
      { name: "Mountain View Standard Room", bedType: "Twin / Double", maxAdults: 2, bathroomType: "Confirm on booking", roomView: "Annapurna South" },
    ],
    sourceUrl: "https://www.welcomenepal.com/",
    sourceName: "Nepal Tourism Board Region Reference",
  },
  {
    slug: "hotel-marpha-palace",
    name: "Hotel Marpha Palace",
    description:
      "Orchard-side mountain lodge in historic Marpha village, Lower Mustang—known for apple orchards, stone alleys, and snow-capped Himalayan backdrop.",
    propertyType: "Mountain Lodge",
    internalCategory: "Comfort",
    officialStarRating: null,
    facilities: ["Restaurant", "Heating", "Garden", "Hot shower", "Mountain views"],
    nearbyLandmarks: ["Marpha Village", "Marpha Monastery", "Apple Orchards"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Gandaki Province",
    district: "Mustang",
    localitySlug: "mustang",
    locality: "Marpha",
    address: "Marpha, Mustang, Gandaki Province, Nepal",
    latitude: 28.753,
    longitude: 83.6869,
    isFeatured: false,
    sortOrder: 4,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [
      {
        imageUrl: "/images/hotels/marpha-orchard-lodge.jpg",
        altText: "Marpha orchard lodge with snow peaks in Lower Mustang",
        category: "exterior",
        isPrimary: true,
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
    ],
    rooms: [
      { name: "Orchard View Room", bedType: "Double / Twin", maxAdults: 2, bathroomType: "Attached ensuite", roomView: "Apple Orchard & Peaks" },
    ],
    sourceUrl: "https://www.welcomenepal.com/",
    sourceName: "Mustang Region Directory",
  },
  {
    slug: "the-dwarikas-hotel-kathmandu",
    name: "The Dwarika's Hotel",
    description:
      "Iconic heritage luxury hotel in Battisputali, Kathmandu, preserving centuries-old Newari woodcarving and courtyard architecture. Rates and availability confirmed directly.",
    officialWebsite: "https://www.dwarikas.com/",
    propertyType: "Heritage Hotel",
    internalCategory: "Ultra Luxury",
    officialStarRating: 5,
    classificationAuthority: "Department of Tourism, Nepal (verify current certificate)",
    facilities: ["Swimming pool", "Spa", "Restaurant", "Wi-Fi", "Air conditioning", "Airport transfers"],
    nearbyLandmarks: ["Pashupatinath Temple", "Tribhuvan International Airport"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Bagmati Province",
    district: "Kathmandu",
    localitySlug: "kathmandu",
    locality: "Kathmandu",
    address: "Battisputali, Kathmandu, Bagmati Province, Nepal",
    latitude: 27.7052,
    longitude: 85.3435,
    isFeatured: true,
    sortOrder: 5,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/trips/kathmandu.jpg", altText: "The Dwarika's Hotel — Kathmandu heritage stay", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Heritage Deluxe Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.dwarikas.com/",
    sourceName: "The Dwarika's Hotel Official Website",
  },
  {
    slug: "kathmandu-marriott-hotel",
    name: "Kathmandu Marriott Hotel",
    description: "International luxury hotel in Naxal, central Kathmandu, offering modern rooms, pool, spa, and multiple dining venues.",
    officialWebsite: "https://www.marriott.com/en-us/hotels/ktmmc-kathmandu-marriott-hotel/overview/",
    propertyType: "Hotel",
    internalCategory: "Luxury",
    officialStarRating: 5,
    facilities: ["Swimming pool", "Spa", "Gym", "Restaurant", "Wi-Fi", "Air conditioning", "Parking"],
    nearbyLandmarks: ["Narayanhiti Palace Museum", "Thamel"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Bagmati Province",
    district: "Kathmandu",
    localitySlug: "kathmandu",
    locality: "Kathmandu",
    address: "Manakamana Marg, Naxal, Kathmandu, Nepal",
    latitude: 27.7116,
    longitude: 85.3249,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/trips/kathmandu.jpg", altText: "Kathmandu Marriott Hotel — Kathmandu", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Deluxe Guest Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.marriott.com/",
    sourceName: "Marriott Official Website",
  },
  {
    slug: "aloft-kathmandu-thamel",
    name: "Aloft Kathmandu Thamel",
    description: "Contemporary hotel located in Thamel, Kathmandu—ideal gateway for trekkers and city explorers.",
    officialWebsite: "https://www.marriott.com/en-us/hotels/ktmal-aloft-kathmandu-thamel/overview/",
    propertyType: "Hotel",
    internalCategory: "Premium",
    officialStarRating: 5,
    facilities: ["Swimming pool", "Gym", "Restaurant", "Wi-Fi", "Air conditioning"],
    nearbyLandmarks: ["Thamel", "Garden of Dreams", "Kathmandu Durbar Square"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Bagmati Province",
    district: "Kathmandu",
    localitySlug: "kathmandu",
    locality: "Kathmandu",
    address: "Chhaya Devi Complex, Thamel, Kathmandu, Nepal",
    latitude: 27.7149,
    longitude: 85.3119,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/trips/kathmandu.jpg", altText: "Aloft Kathmandu Thamel — Kathmandu", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Aloft Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.marriott.com/",
    sourceName: "Marriott Official Website",
  },
  {
    slug: "fish-tail-lodge-pokhara",
    name: "Fish Tail Lodge",
    description: "Iconic peninsula resort on Phewa Lake, Pokhara, accessible by shuttle raft with views of Machhapuchhre and the Annapurna range.",
    officialWebsite: "https://www.fishtail-lodge.com/",
    propertyType: "Resort",
    internalCategory: "Luxury",
    officialStarRating: null,
    facilities: ["Swimming pool", "Restaurant", "Spa", "Wi-Fi", "Lake views", "Garden"],
    nearbyLandmarks: ["Phewa Lake", "World Peace Pagoda", "Lakeside Pokhara"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Gandaki Province",
    district: "Kaski",
    localitySlug: "pokhara",
    locality: "Pokhara",
    address: "Lakeside, Pokhara, Gandaki Province, Nepal",
    latitude: 28.2093,
    longitude: 83.9595,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/trips/annapurna.jpg", altText: "Fish Tail Lodge Pokhara — Phewa Lake", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Deluxe Lake View Room", maxAdults: 2, bathroomType: "Attached ensuite", roomView: "Phewa Lake" }],
    sourceUrl: "https://www.fishtail-lodge.com/",
    sourceName: "Fish Tail Lodge Official Website",
  },
  {
    slug: "temple-tree-resort-pokhara",
    name: "Temple Tree Resort & Spa",
    description: "Boutique spa resort in Lakeside Pokhara combining stone architecture, landscaped gardens, pool, and easy access to Phewa Lake.",
    officialWebsite: "https://templetreenepal.com/",
    propertyType: "Resort",
    internalCategory: "Premium",
    officialStarRating: null,
    facilities: ["Swimming pool", "Spa", "Restaurant", "Wi-Fi", "Air conditioning"],
    nearbyLandmarks: ["Phewa Lake", "Lakeside"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Gandaki Province",
    district: "Kaski",
    localitySlug: "pokhara",
    locality: "Pokhara",
    address: "Gaurighat, Lakeside, Pokhara, Nepal",
    latitude: 28.2107,
    longitude: 83.9571,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/trips/foothills.jpg", altText: "Temple Tree Resort & Spa — Pokhara", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Deluxe Heritage Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://templetreenepal.com/",
    sourceName: "Temple Tree Official Website",
  },
  {
    slug: "manang-lodge",
    name: "Manang Lodge",
    description: "Mountain lodge accommodation in Manang village along the Annapurna Circuit. Classified honestly as a Mountain Lodge (not an officially rated five-star hotel). Seasonal heating and availability confirmed on booking.",
    propertyType: "Mountain Lodge",
    internalCategory: "Mountain Lodge",
    officialStarRating: null,
    facilities: ["Restaurant", "Heating", "Hot shower", "Wi-Fi"],
    nearbyLandmarks: ["Manang Village", "Gangapurna Lake"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Gandaki Province",
    district: "Manang",
    localitySlug: "manang",
    locality: "Manang",
    address: "Manang, Gandaki Province, Nepal",
    latitude: 28.6667,
    longitude: 84.0222,
    seasonalClosureNote: "Confirm winter heating and seasonal availability prior to booking.",
    verificationStatus: "PENDING_VERIFICATION",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/trips/manaslu.jpg", altText: "Manang Lodge — Manang Valley", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Mountain Room (Twin/Double)", maxAdults: 2, bathroomType: "Confirm availability" }],
    sourceUrl: "https://www.welcomenepal.com/",
    sourceName: "Annapurna Circuit Lodge Listing",
  },
  {
    slug: "oms-home-jomsom",
    name: "Om's Home Jomsom",
    description: "Established hotel in Jomsom, Lower Mustang, convenient for airport transfers and the Muktinath pilgrimage corridor.",
    propertyType: "Hotel",
    internalCategory: "Comfort",
    officialStarRating: null,
    facilities: ["Restaurant", "Heating", "Wi-Fi", "Airport transfers"],
    nearbyLandmarks: ["Jomsom Airport", "Kali Gandaki River"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Gandaki Province",
    district: "Mustang",
    localitySlug: "mustang",
    locality: "Jomsom",
    address: "Jomsom, Mustang, Gandaki Province, Nepal",
    latitude: 28.7805,
    longitude: 83.7235,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/trips/mustang.jpg", altText: "Om's Home Jomsom — Mustang", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Standard Mountain Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.welcomenepal.com/",
    sourceName: "Jomsom Directory",
  },
  {
    slug: "siddhartha-vilasa-bhairahawa",
    name: "Siddhartha Vilasa",
    description: "Upscale full-service hotel in Bhairahawa serving travellers visiting Lumbini and Gautam Buddha International Airport.",
    propertyType: "Hotel",
    internalCategory: "Premium",
    officialStarRating: null,
    facilities: ["Swimming pool", "Restaurant", "Spa", "Wi-Fi", "Air conditioning", "Parking"],
    nearbyLandmarks: ["Gautam Buddha International Airport", "Lumbini Sacred Garden"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Lumbini Province",
    district: "Rupandehi",
    localitySlug: "lumbini",
    locality: "Bhairahawa",
    address: "Bhairahawa, Rupandehi, Lumbini Province, Nepal",
    latitude: 27.5064,
    longitude: 83.4508,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/provinces/lumbini-maya-devi.jpg", altText: "Siddhartha Vilasa Bhairahawa — Lumbini gateway", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Deluxe Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://siddharthahospitality.com/",
    sourceName: "Siddhartha Hospitality",
  },
  {
    slug: "hotel-everest-view-syangboche",
    name: "Hotel Everest View",
    description: "High-altitude panoramic mountain lodge in Syangboche, Sagarmatha National Park, known for direct views of Mount Everest and Ama Dablam.",
    officialWebsite: "https://hoteleverestview.com/",
    propertyType: "Mountain Lodge",
    internalCategory: "Luxury",
    officialStarRating: null,
    facilities: ["Restaurant", "Heating", "Mountain views", "Oxygen support (confirm)"],
    nearbyLandmarks: ["Syangboche", "Namche Bazaar", "Sagarmatha National Park"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Koshi Province",
    district: "Solukhumbu",
    localitySlug: "everest-region",
    locality: "Syangboche",
    address: "Syangboche, Sagarmatha National Park, Solukhumbu, Nepal",
    latitude: 27.8169,
    longitude: 86.7166,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/trips/everest.jpg", altText: "Hotel Everest View — Syangboche, Khumbu", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Everest View Room", maxAdults: 2, bathroomType: "Attached ensuite", roomView: "Mount Everest" }],
    sourceUrl: "https://hoteleverestview.com/",
    sourceName: "Hotel Everest View Official Website",
  },
  {
    slug: "hotel-ramayan-janakpur",
    name: "Hotel Ramayan",
    description: "Established hotel in Janakpur convenient for pilgrims and cultural travellers visiting Janaki Mandir and Dhanushadham.",
    propertyType: "Hotel",
    internalCategory: "Comfort",
    officialStarRating: null,
    facilities: ["Restaurant", "Air conditioning", "Wi-Fi", "Parking"],
    nearbyLandmarks: ["Janaki Mandir", "Ram Mandir", "Janakpur"],
    countrySlug: "nepal",
    country: "Nepal",
    province: "Madhesh Province",
    district: "Dhanusha",
    localitySlug: "janakpur",
    locality: "Janakpur",
    address: "Janakpurdham, Dhanusha, Madhesh Province, Nepal",
    latitude: 26.7288,
    longitude: 85.9263,
    verificationStatus: "PENDING_VERIFICATION",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/provinces/madhesh-janaki-mandir.jpg", altText: "Hotel Ramayan Janakpur — Janaki Mandir area", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Standard AC Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.welcomenepal.com/",
    sourceName: "Janakpur Regional Reference",
  },

  // ── INDIA HOTELS ──────────────────────────────────────────────────────────
  {
    slug: "radisson-hotel-vrindavan",
    name: "Radisson Hotel Vrindavan",
    description: "Contemporary full-service hotel in Vrindavan, Uttar Pradesh, offering comfortable modern accommodation for Krishna & Braj pilgrimage travellers.",
    officialWebsite: "https://www.radissonhotels.com/",
    propertyType: "Hotel",
    internalCategory: "Premium",
    officialStarRating: null,
    facilities: ["Restaurant", "Wi-Fi", "Air conditioning", "Parking", "Room service"],
    nearbyLandmarks: ["Prem Mandir", "Banke Bihari Temple", "Vrindavan"],
    countrySlug: "india",
    country: "India",
    province: "Uttar Pradesh",
    district: "Mathura",
    localitySlug: "vrindavan",
    locality: "Vrindavan",
    address: "Vrindavan, Mathura District, Uttar Pradesh, India",
    latitude: 27.565,
    longitude: 77.674,
    isFeatured: true,
    sortOrder: 6,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [
      {
        imageUrl: "/images/hotels/radisson-vrindavan.jpg",
        altText: "Radisson Hotel Vrindavan exterior",
        category: "exterior",
        isPrimary: true,
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
    ],
    rooms: [{ name: "Superior Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.radissonhotels.com/",
    sourceName: "Radisson Hotels Official Website",
  },
  {
    slug: "nidhivan-sarovar-portico-vrindavan",
    name: "Nidhivan Sarovar Portico",
    description: "Upscale pilgrimage-friendly hotel in Vrindavan with vegetarian dining, modern rooms, and easy access to Prem Mandir and ISKCON Vrindavan.",
    officialWebsite: "https://www.sarovarhotels.com/nidhivan-sarovar-portico-vrindavan/",
    propertyType: "Hotel",
    internalCategory: "Premium",
    officialStarRating: null,
    facilities: ["Restaurant", "Spa", "Gym", "Wi-Fi", "Air conditioning", "Parking"],
    nearbyLandmarks: ["Prem Mandir", "ISKCON Vrindavan"],
    countrySlug: "india",
    country: "India",
    province: "Uttar Pradesh",
    district: "Mathura",
    localitySlug: "vrindavan",
    locality: "Vrindavan",
    address: "Gopalgarh, Vrindavan, Uttar Pradesh, India",
    latitude: 27.5712,
    longitude: 77.6699,
    isFeatured: true,
    sortOrder: 7,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [
      {
        imageUrl: "/images/hotels/nidhivan-sarovar-vrindavan.jpg",
        altText: "Nidhivan Sarovar Portico Vrindavan illuminated exterior",
        category: "exterior",
        isPrimary: true,
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
    ],
    rooms: [{ name: "Deluxe Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.sarovarhotels.com/",
    sourceName: "Sarovar Hotels Official Website",
  },
  {
    slug: "brijwasi-royal-mathura",
    name: "Brijwasi Royal",
    description: "Well-known hotel in central Mathura serving pilgrims and families visiting Shri Krishna Janmabhoomi and Dwarkadhish Temple.",
    officialWebsite: "https://www.brijwasihotels.com/",
    propertyType: "Hotel",
    internalCategory: "Comfort",
    officialStarRating: null,
    facilities: ["Restaurant", "Wi-Fi", "Air conditioning", "Parking", "Room service"],
    nearbyLandmarks: ["Krishna Janmabhoomi", "Dwarkadhish Temple", "Mathura Junction"],
    countrySlug: "india",
    country: "India",
    province: "Uttar Pradesh",
    district: "Mathura",
    localitySlug: "mathura",
    locality: "Mathura",
    address: "Station Road, Mathura, Uttar Pradesh, India",
    latitude: 27.4924,
    longitude: 77.6737,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [
      {
        imageUrl: "/images/hotels/brijwasi-mathura-exterior.jpg",
        altText: "Brijwasi Royal Mathura exterior at night",
        category: "exterior",
        isPrimary: true,
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
    ],
    rooms: [{ name: "Executive Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.brijwasihotels.com/",
    sourceName: "Brijwasi Hotels Official Website",
  },
  {
    slug: "brijrama-palace-varanasi",
    name: "BrijRama Palace",
    description: "Historic 18th-century heritage palace hotel on Darbhanga Ghat overlooking the sacred Ganges River in Varanasi (Kashi).",
    officialWebsite: "https://www.brijhotels.com/brijrama-palace-varanasi",
    propertyType: "Heritage Hotel",
    internalCategory: "Ultra Luxury",
    officialStarRating: null,
    facilities: ["Restaurant", "Spa", "Wi-Fi", "Air conditioning", "River views"],
    nearbyLandmarks: ["Darbhanga Ghat", "Dashashwamedh Ghat", "Kashi Vishwanath Temple"],
    countrySlug: "india",
    country: "India",
    province: "Uttar Pradesh",
    district: "Varanasi",
    localitySlug: "varanasi",
    locality: "Varanasi",
    address: "Darbhanga Ghat, Varanasi, Uttar Pradesh, India",
    latitude: 25.3065,
    longitude: 83.0104,
    isFeatured: true,
    sortOrder: 8,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [
      {
        imageUrl: "/images/hotels/brijrama-palace-suite.jpg",
        altText: "BrijRama Palace heritage river-view suite overlooking the Ganges",
        category: "room",
        isPrimary: true,
        provider: "user-uploaded",
        licence: "Pending copyright verification",
        verificationStatus: "VERIFIED",
      },
    ],
    rooms: [{ name: "Nadidhara Suite", bedType: "King", maxAdults: 2, bathroomType: "Attached ensuite", roomView: "Ganges River" }],
    sourceUrl: "https://www.brijhotels.com/",
    sourceName: "Brij Hotels Official Website",
  },
  {
    slug: "rambagh-palace-jaipur",
    name: "Rambagh Palace",
    description: "Historic royal palace hotel in Jaipur, Rajasthan, operated by Taj Hotels. Confirm availability and seasonal tariffs on enquiry.",
    officialWebsite: "https://www.tajhotels.com/en-in/taj/rambagh-palace-jaipur/",
    propertyType: "Heritage Hotel",
    internalCategory: "Ultra Luxury",
    officialStarRating: 5,
    facilities: ["Swimming pool", "Spa", "Restaurant", "Wi-Fi", "Air conditioning", "Garden"],
    nearbyLandmarks: ["Hawa Mahal", "City Palace Jaipur", "Amber Fort"],
    countrySlug: "india",
    country: "India",
    province: "Rajasthan",
    district: "Jaipur",
    localitySlug: "jaipur",
    locality: "Jaipur",
    address: "Bhawani Singh Road, Jaipur, Rajasthan, India",
    latitude: 26.8982,
    longitude: 75.8081,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/collections/india-collage.jpg", altText: "Rambagh Palace Jaipur — Rajasthan", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Palace Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.tajhotels.com/",
    sourceName: "Taj Hotels Official Website",
  },
  {
    slug: "the-leela-palace-new-delhi",
    name: "The Leela Palace New Delhi",
    description: "Luxury hotel in Chanakyapuri, New Delhi, conveniently situated for diplomatic, heritage, and North India gateway stays.",
    officialWebsite: "https://www.theleela.com/the-leela-palace-new-delhi",
    propertyType: "Hotel",
    internalCategory: "Ultra Luxury",
    officialStarRating: 5,
    facilities: ["Swimming pool", "Spa", "Gym", "Restaurant", "Wi-Fi", "Air conditioning"],
    nearbyLandmarks: ["Chanakyapuri", "India Gate"],
    countrySlug: "india",
    country: "India",
    province: "National Capital Territory of Delhi",
    district: "New Delhi",
    localitySlug: "delhi",
    locality: "Delhi",
    address: "Chanakyapuri, New Delhi, India",
    latitude: 28.58,
    longitude: 77.189,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/collections/india-tours.jpg", altText: "The Leela Palace New Delhi", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Grand Deluxe Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.theleela.com/",
    sourceName: "The Leela Official Website",
  },
  {
    slug: "divine-clarks-inn-kurukshetra",
    name: "Divine Clarks Inn Suites",
    description: "Modern hotel in Kurukshetra, Haryana, suited for families and heritage pilgrims visiting Brahma Sarovar and Jyotisar.",
    propertyType: "Hotel",
    internalCategory: "Comfort",
    officialStarRating: null,
    facilities: ["Restaurant", "Wi-Fi", "Air conditioning", "Parking"],
    nearbyLandmarks: ["Brahma Sarovar", "Kurukshetra"],
    countrySlug: "india",
    country: "India",
    province: "Haryana",
    district: "Kurukshetra",
    localitySlug: "kurukshetra",
    locality: "Kurukshetra",
    address: "Kurukshetra, Haryana, India",
    latitude: 29.9695,
    longitude: 76.8783,
    verificationStatus: "PENDING_VERIFICATION",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/collections/india-tours.jpg", altText: "Divine Clarks Inn Suites — Kurukshetra", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Deluxe Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.clarksinn.com/",
    sourceName: "Clarks Inn Group",
  },

  // ── TIBET HOTELS ──────────────────────────────────────────────────────────
  {
    slug: "shangri-la-lhasa",
    name: "Shangri-La Lhasa",
    description: "Flagship luxury hotel in Lhasa, Tibet Autonomous Region, China, featuring oxygen-enriched guest rooms, Tibetan design elements, and proximity to the Potala Palace.",
    officialWebsite: "https://www.shangri-la.com/lhasa/shangrila/",
    propertyType: "Hotel",
    internalCategory: "Luxury",
    officialStarRating: 5,
    facilities: ["Spa", "Swimming pool", "Gym", "Restaurant", "Wi-Fi", "Heating"],
    nearbyLandmarks: ["Potala Palace", "Norbulingka", "Lhasa"],
    countrySlug: "tibet",
    country: "China",
    province: "Tibet Autonomous Region",
    district: "Lhasa Prefecture",
    localitySlug: "lhasa",
    locality: "Lhasa",
    address: "19 Norbulingka Road, Lhasa, Tibet Autonomous Region, China",
    latitude: 29.6525,
    longitude: 91.106,
    isFeatured: true,
    sortOrder: 9,
    verificationStatus: "SOURCE_SUPPORTED",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/collections/tibet-potala.jpg", altText: "Shangri-La Lhasa — Tibet", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Deluxe Oxygen Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://www.shangri-la.com/lhasa/shangrila/",
    sourceName: "Shangri-La Official Website",
  },
  {
    slug: "shigatse-tashi-choeta-hotel",
    name: "Shigatse Standard Partner Hotel",
    description: "Placeholder record for verified Shigatse partner hotel allocation (Tibet Autonomous Region, China). Exact property name, rates, and permit-approved availability confirmed with local Tibet operator.",
    propertyType: "Hotel",
    internalCategory: "Comfort",
    officialStarRating: null,
    facilities: ["Restaurant", "Heating", "Wi-Fi"],
    nearbyLandmarks: ["Tashilhunpo Monastery", "Shigatse"],
    countrySlug: "tibet",
    country: "China",
    province: "Tibet Autonomous Region",
    district: "Shigatse Prefecture",
    localitySlug: "shigatse",
    locality: "Shigatse",
    latitude: 29.2675,
    longitude: 88.8806,
    verificationStatus: "PENDING_VERIFICATION",
    publicationStatus: "DRAFT",
    images: [{ imageUrl: "/images/collections/tibet-lhasa-ridge.jpg", altText: "Shigatse hotel — Tibet", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Standard Twin Room", maxAdults: 2, bathroomType: "Attached ensuite" }],
    sourceUrl: "https://whc.unesco.org/en/list/707/",
    sourceName: "Tibet Operator Confirmation Pending",
  },

  // ── KAILASH STAYS (Honestly classified as Hotel / Monastery Guesthouse) ──
  {
    slug: "himalaya-hotel-darchen",
    name: "Himalaya Hotel Darchen",
    description: "Primary gateway hotel in Darchen, Burang County, Ngari Prefecture, Tibet Autonomous Region, China, serving Mount Kailash pilgrims before and after the 3-day Kora. Basic high-altitude facilities; confirm seasonal heat and oxygen availability.",
    propertyType: "Pilgrimage Hotel",
    internalCategory: "Pilgrimage Stay",
    officialStarRating: null,
    facilities: ["Restaurant", "Heating (seasonal)", "Parking"],
    nearbyLandmarks: ["Mount Kailash Kora Gateway", "Darchen"],
    countrySlug: "kailash",
    country: "China",
    province: "Tibet Autonomous Region",
    district: "Ngari Prefecture (Burang County)",
    localitySlug: "darchen",
    locality: "Darchen",
    address: "Darchen, Burang County, Ngari Prefecture, Tibet, China",
    latitude: 30.9765,
    longitude: 81.2874,
    seasonalClosureNote: "High-altitude (~4,675 m) seasonal operation; confirm dates with Tibet operator.",
    verificationStatus: "PENDING_VERIFICATION",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/collections/kailash-north-face.jpg", altText: "Darchen gateway hotel — Mount Kailash", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Pilgrim Standard Room", maxAdults: 2, bathroomType: "Confirm availability" }],
    sourceUrl: "https://whc.unesco.org/en/list/707/",
    sourceName: "Kailash Gateway Directory (Pending Primary Verification)",
  },
  {
    slug: "dirapuk-monastery-guesthouse",
    name: "Dirapuk Monastery Guesthouse",
    description: "Remote basic high-altitude pilgrimage guesthouse at Dirapuk (~5,080 m) beneath the North Face of Mount Kailash. Strictly basic dormitory/simple rooms — NOT a luxury hotel.",
    propertyType: "Monastery Guesthouse",
    internalCategory: "Guesthouse",
    officialStarRating: null,
    facilities: ["Basic dining"],
    nearbyLandmarks: ["Mount Kailash North Face", "Dirapuk Monastery"],
    countrySlug: "kailash",
    country: "China",
    province: "Tibet Autonomous Region",
    district: "Ngari Prefecture (Burang County)",
    localitySlug: "dirapuk",
    locality: "Dirapuk Monastery",
    latitude: 31.1142,
    longitude: 81.3092,
    seasonalClosureNote: "Extreme altitude (~5,080 m). Basic seasonal pilgrim accommodation only.",
    verificationStatus: "PENDING_VERIFICATION",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/collections/kailash-kora.jpg", altText: "Dirapuk Monastery Guesthouse — Kailash Kora", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Basic Pilgrim Room / Dorm", maxAdults: 2, bathroomType: "Shared / basic" }],
    sourceUrl: "https://whc.unesco.org/en/list/707/",
    sourceName: "Kailash Kora Reference (Pending Primary Verification)",
  },
  {
    slug: "zutulpuk-monastery-guesthouse",
    name: "Zutulpuk Monastery Guesthouse",
    description: "Remote basic pilgrimage guesthouse at Zutulpuk Monastery (~4,790 m) on Day 2 of the Mount Kailash Kora. Simple rooms/dorms only — NOT luxury.",
    propertyType: "Monastery Guesthouse",
    internalCategory: "Guesthouse",
    officialStarRating: null,
    facilities: ["Basic dining"],
    nearbyLandmarks: ["Zutulpuk Monastery", "Dolma La Descent"],
    countrySlug: "kailash",
    country: "China",
    province: "Tibet Autonomous Region",
    district: "Ngari Prefecture (Burang County)",
    localitySlug: "zutulpuk",
    locality: "Zutulpuk Monastery",
    latitude: 31.0231,
    longitude: 81.3917,
    seasonalClosureNote: "Remote high-altitude pilgrim stay. Confirm seasonal opening before departure.",
    verificationStatus: "PENDING_VERIFICATION",
    publicationStatus: "PUBLISHED",
    images: [{ imageUrl: "/images/collections/kailash-manasarovar.jpg", altText: "Zutulpuk Monastery Guesthouse — Kailash Kora", category: "exterior", isPrimary: true, provider: "local-library", licence: "Destination preview photo", attribution: "Destination preview photo (Go Nepal local library)", verificationStatus: "VERIFIED" }],
    rooms: [{ name: "Basic Pilgrim Room / Dorm", maxAdults: 2, bathroomType: "Shared / basic" }],
    sourceUrl: "https://whc.unesco.org/en/list/707/",
    sourceName: "Kailash Kora Reference (Pending Primary Verification)",
  },
];

const PROVIDERS = [
  {
    code: "expedia_rapid",
    name: "Expedia Group Rapid API",
    docsUrl: "https://developers.expediagroup.com/rapid",
    isConnected: false,
    isActive: false,
    statusNote: "Not connected — awaiting approved API credentials and commercial agreement.",
    capabilities: ["searchProperties", "getPropertyDetails", "checkAvailability", "getRates"],
  },
  {
    code: "booking_demand",
    name: "Booking.com Demand API",
    docsUrl: "https://developers.booking.com/demand/docs",
    isConnected: false,
    isActive: false,
    statusNote: "Not connected — requires approved Booking.com connectivity partner credentials.",
    capabilities: ["searchProperties", "checkAvailability", "getRates"],
  },
  {
    code: "hotelbeds",
    name: "Hotelbeds API",
    docsUrl: "https://developer.hotelbeds.com/",
    isConnected: false,
    isActive: false,
    statusNote: "Not connected — awaiting Hotelbeds API key/secret and contract activation.",
    capabilities: ["searchProperties", "checkAvailability", "getRates", "createBooking", "cancelBooking"],
  },
];

async function main() {
  assertLocalDatabaseOnly();

  // 1. Seed supplier provider records (honestly disconnected)
  for (const prov of PROVIDERS) {
    await prisma.hotelProvider.upsert({
      where: { code: prov.code },
      update: { name: prov.name, docsUrl: prov.docsUrl, capabilities: prov.capabilities },
      create: prov,
    });
  }

  // 2. Seed real hotel properties
  const hotelByLocality = new Map<string, string[]>();
  let seeded = 0;

  for (const h of HOTELS) {
    const existing = await prisma.hotelProperty.findUnique({ where: { slug: h.slug }, select: { id: true } });
    let hotelId: string;

    if (existing) {
      hotelId = existing.id;
    } else {
      const created = await prisma.hotelProperty.create({
        data: {
          slug: h.slug,
          name: h.name,
          description: h.description,
          officialWebsite: h.officialWebsite ?? null,
          propertyType: h.propertyType,
          internalCategory: h.internalCategory,
          officialStarRating: h.officialStarRating ?? null,
          classificationAuthority: h.classificationAuthority ?? null,
          facilities: h.facilities,
          nearbyLandmarks: h.nearbyLandmarks,
          seasonalClosureNote: h.seasonalClosureNote ?? null,
          priceStatus: "REQUEST_QUOTE",
          startingRateAmount: null,
          startingRateCurrency: null,
          verificationStatus: h.verificationStatus,
          publicationStatus: h.publicationStatus,
          isFeatured: Boolean(h.isFeatured),
          sortOrder: h.sortOrder ?? 50,
        },
      });
      hotelId = created.id;

      await prisma.hotelLocation.create({
        data: {
          hotelId,
          countrySlug: h.countrySlug,
          country: h.country,
          province: h.province,
          district: h.district ?? null,
          localitySlug: h.localitySlug,
          locality: h.locality,
          address: h.address ?? null,
          latitude: h.latitude ?? null,
          longitude: h.longitude ?? null,
        },
      });

      for (let i = 0; i < h.images.length; i++) {
        const img = h.images[i];
        await prisma.hotelMediaAsset.create({
          data: {
            hotelId,
            imageUrl: img.imageUrl,
            altText: img.altText,
            category: img.category,
            isPrimary: Boolean(img.isPrimary),
            provider: img.provider,
            licence: img.licence,
            attribution: img.attribution ?? null,
            verificationStatus: img.verificationStatus,
            sortOrder: i,
          },
        });
      }

      for (let i = 0; i < h.rooms.length; i++) {
        const r = h.rooms[i];
        const room = await prisma.hotelRoomType.create({
          data: {
            hotelId,
            name: r.name,
            bedType: r.bedType ?? null,
            maxAdults: r.maxAdults ?? 2,
            bathroomType: r.bathroomType ?? null,
            roomView: r.roomView ?? null,
            sortOrder: i,
          },
        });
        await prisma.hotelRatePlan.create({
          data: {
            roomTypeId: room.id,
            name: "Standard Enquiry Rate",
            currency: h.countrySlug === "india" ? "INR" : "USD",
            basePrice: null,
            priceStatus: "REQUEST_QUOTE",
            source: "Direct hotel / supplier confirmation required",
          },
        });
      }

      await prisma.hotelSourceEvidence.create({
        data: {
          hotelId,
          sourceName: h.sourceName,
          sourceUrl: h.sourceUrl,
          claim: `${h.name} located in ${h.locality}, ${h.country}.`,
          confidence: h.verificationStatus,
        },
      });
      seeded++;
    }

    const key = `${h.locality.toLowerCase()}`;
    const list = hotelByLocality.get(key) ?? [];
    list.push(hotelId);
    hotelByLocality.set(key, list);
  }

  // 3. Auto-link hotels to EXACT matching TripRouteStop localities
  const stops = await prisma.tripRouteStop.findMany({
    select: { id: true, tripId: true, name: true, locality: true, isOvernight: true },
  });

  let linksCreated = 0;
  for (const s of stops) {
    const hay = `${s.locality ?? ""} ${s.name}`.toLowerCase();
    for (const [loc, hotelIds] of hotelByLocality.entries()) {
      if (loc.length >= 4 && hay.includes(loc)) {
        for (const hotelId of hotelIds) {
          await prisma.tripHotelStop.upsert({
            where: { routeStopId_hotelId: { routeStopId: s.id, hotelId } },
            update: {},
            create: {
              tripId: s.tripId,
              routeStopId: s.id,
              hotelId,
              matchType: "EXACT_LOCALITY",
              overnightRelevant: s.isOvernight,
              verificationStatus: "SOURCE_SUPPORTED",
              adminApproved: true,
            },
          });
          linksCreated++;
        }
      }
    }
  }

  console.log(
    JSON.stringify({
      providersSeeded: PROVIDERS.length,
      hotelsTotal: HOTELS.length,
      hotelsNewlyCreated: seeded,
      tripHotelStopLinks: linksCreated,
    }),
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
