export type VehicleCategorySlug =
  | "4wd-jeep-suv"
  | "premium-suv"
  | "standard-car"
  | "van-hiace"
  | "coaster-minibus"
  | "tourist-bus";

export type PricingMode =
  | "hourly"
  | "daily"
  | "per-km"
  | "route-based"
  | "multi-day"
  | "custom";

export interface VehicleAdditionalCharge {
  name: string;
  status: "Included" | "Excluded" | "Upon Request";
  note: string;
}

export type RateVehicleCode = "CAR" | "VAN" | "HIACE" | "COASTER" | "BUS";

export interface VehicleRecord {
  id: string;
  slug: string;
  rateVehicleCode: RateVehicleCode | null; // null = Scorpio / Prado -> always "Request a Quote"
  name: string;
  brand: string;
  model: string;
  category: VehicleCategorySlug;
  categoryLabel: string;
  tagline: string;
  description: string;
  mainImage: string;
  gallery: { src: string; caption: string }[];
  passengerCapacity: number;
  seatArrangement: string;
  luggageCapacity: string;
  fuelType: string;
  transmission: string;
  driveType: "4WD" | "AWD" | "2WD";
  airConditioning: boolean;
  groundClearance?: string;
  driverAvailability: "With Licensed Driver";
  pricingMode: PricingMode;
  pricingUnitLabel: string;
  publicRateUsd: number | null; // null = Request a Quote
  minimumBookingDuration: string;
  operatingLocation: string;
  serviceAreas: string[];
  bookingLeadTime: string;
  amenities: string[];
  comfortFeatures: string[];
  safetyFeatures: string[];
  suitableTerrain: string[];
  suitableDestinations: string[];
  includedServices: string[];
  excludedServices: string[];
  additionalCharges: VehicleAdditionalCharge[];
  rentalPolicies: {
    cancellation: string;
    advancePayment: string;
    conditions: string;
    damageLiability: string;
  };
  faqs: { id: string; question: string; answer: string }[];
}

export const VEHICLE_CATEGORIES: {
  slug: VehicleCategorySlug;
  label: string;
  description: string;
}[] = [
  {
    slug: "4wd-jeep-suv",
    label: "4WD Jeeps & SUVs",
    description: "Built for mountain highways, rough trailheads, and Mustang / Manaslu access.",
  },
  {
    slug: "premium-suv",
    label: "Premium SUVs",
    description: "Refined comfort for private tours, executives, and scenic highway journeys.",
  },
  {
    slug: "standard-car",
    label: "Standard Cars",
    description: "Ideal for Kathmandu airport pickups, valley sightseeing, and 2–3 travellers.",
  },
  {
    slug: "van-hiace",
    label: "Vans & Hiace",
    description: "Spacious family and small-group transport for Pokhara, Chitwan, and Nagarkot.",
  },
  {
    slug: "coaster-minibus",
    label: "Coaster & Minibus",
    description: "Mid-size group coaches for trekking teams, retreats, and private pilgrimages.",
  },
  {
    slug: "tourist-bus",
    label: "Tourist Buses",
    description: "Full-size air-conditioned coaches for large group departures across Nepal.",
  },
];

export const VEHICLES: VehicleRecord[] = [
  {
    id: "veh-scorpio-4wd",
    slug: "mahindra-scorpio-4wd-jeep",
    rateVehicleCode: null,
    name: "Mahindra Scorpio 4WD Jeep",
    brand: "Mahindra",
    model: "Scorpio S11 4WD",
    category: "4wd-jeep-suv",
    categoryLabel: "4WD Jeeps & SUVs",
    tagline: "Reliable high-clearance 4WD for mountain highways and trekking trailheads.",
    description:
      "The Mahindra Scorpio 4WD is Nepal's most trusted workhorse for mountain approaches, trekking trailheads, and winding highway transfers. Operated with an experienced mountain driver familiar with steep hairpins, river crossings, and seasonal road conditions.",
    mainImage: "/assets/vehicle-rental-hero-hd.jpg",
    gallery: [
      { src: "/assets/vehicle-rental-hero-hd.jpg", caption: "4WD SUV overlooking a Nepalese mountain valley road" },
      { src: "/assets/manaslu.jpg", caption: "Suitable for Manaslu & Budhi Gandaki trailhead access" },
      { src: "/images/trips/mustang.jpg", caption: "Trans-Himalayan corridor access toward Jomsom & Mustang" },
    ],
    passengerCapacity: 6,
    seatArrangement: "2 front + 3 middle + 2 rear jump (recommended 5–6 with luggage)",
    luggageCapacity: "4–5 duffel bags (roof rack available on request)",
    fuelType: "Diesel",
    transmission: "Manual",
    driveType: "4WD",
    airConditioning: true,
    groundClearance: "210 mm",
    driverAvailability: "With Licensed Driver",
    pricingMode: "route-based",
    pricingUnitLabel: "Route-based / Multi-day quote",
    publicRateUsd: null,
    minimumBookingDuration: "1 day or one-way trailhead transfer",
    operatingLocation: "Kathmandu & Pokhara",
    serviceAreas: ["Kathmandu Valley", "Pokhara", "Maccha Khola (Manaslu)", "Syabrubesi (Langtang)", "Besisahar (Annapurna)", "Jomsom (Mustang)"],
    bookingLeadTime: "24 hours for city/highway · 48 hours for mountain trailheads",
    amenities: ["Dual-Zone AC", "Roof Luggage Carrier", "USB Charging", "First-Aid Kit", "Licensed Mountain Driver"],
    comfortFeatures: ["High seating visibility", "Reclining middle row", "Cabin heating for high altitudes", "Spacious legroom for 4–5 adults"],
    safetyFeatures: ["4WD low-range traction", "ABS braking", "Seatbelts on front & middle rows", "First-aid & basic recovery kit"],
    suitableTerrain: ["Paved highways", "Gravel mountain tracks", "Steep trailhead approaches", "Seasonal off-road corridors"],
    suitableDestinations: ["Syabrubesi (Langtang Gateway)", "Maccha Khola / Soti Khola", "Besisahar & Dharapani", "Jomsom / Muktinath (Lower Mustang)", "Pokhara & Nagarkot"],
    includedServices: [
      "Vehicle with experienced government-licensed driver",
      "Standard roof rack for trekking duffel bags",
      "Kathmandu / Pokhara hotel pickup & drop-off",
      "Basic vehicle insurance",
    ],
    excludedServices: [
      "National park or restricted area passenger permits",
      "Parking fees, road tolls, and bridge fees (unless quoted all-inclusive)",
      "Driver meals & accommodation on overnight trips (confirmed per quote)",
      "Personal travel insurance & gratuities",
    ],
    additionalCharges: [
      { name: "Fuel", status: "Upon Request", note: "Included in fixed route quotes; billed separately on dry-rental/per-km plans." },
      { name: "Driver Accommodation & Meals", status: "Upon Request", note: "Confirmed explicitly inside each written multi-day quotation." },
      { name: "Parking & Highway Tolls", status: "Excluded", note: "Paid at actuals unless marked included in your quote." },
      { name: "Waiting Time / Night Charges", status: "Upon Request", note: "Applies after scheduled standby window or late-night airport delays." },
    ],
    rentalPolicies: {
      cancellation: "Free rescheduling up to 48 hours prior to pickup; confirmed cancellations reviewed per booking terms.",
      advancePayment: "20% advance confirms vehicle & driver dispatch; balance payable upon pickup or per invoice.",
      conditions: "Driven strictly by our licensed operator chauffeur. Self-drive is not offered for mountain routes.",
      damageLiability: "Standard road wear and mechanical support are covered by the operator; intentional passenger damage is chargeable.",
    },
    faqs: [
      { id: "v1-q1", question: "Can the Scorpio 4WD fit 5 trekkers with large duffel bags?", answer: "Yes. Five trekkers ride comfortably inside while trekking duffels travel securely on the weather-covered roof carrier." },
      { id: "v1-q2", question: "Is self-drive available for mountain routes?", answer: "No. All vehicles are dispatched with an experienced, licensed Nepalese mountain driver familiar with Himalayan road conditions." },
      { id: "v1-q3", question: "How is the price calculated?", answer: "Pricing is confirmed by route (one-way, round-trip, or multi-day) based on pickup point, destination, road season, and whether fuel and driver stay are bundled." },
    ],
  },
  {
    id: "veh-land-cruiser-prado",
    slug: "toyota-land-cruiser-prado-suv",
    rateVehicleCode: null,
    name: "Toyota Land Cruiser Prado",
    brand: "Toyota",
    model: "Land Cruiser Prado 4WD",
    category: "premium-suv",
    categoryLabel: "Premium SUVs",
    tagline: "Executive comfort and refined 4WD suspension across Nepal's highways and hills.",
    description:
      "Designed for travellers seeking extra cabin refinement, quiet highway cruising, and confident 4WD capability. Ideal for private Nepal tours, VIP airport transfers, diplomatic travel, and multi-day Kathmandu–Pokhara–Chitwan circuits.",
    mainImage: "/assets/vehicle-land-cruiser-prado.jpg",
    gallery: [
      { src: "/assets/vehicle-land-cruiser-prado.jpg", caption: "Toyota Land Cruiser Prado 4WD along a scenic Himalayan highway" },
      { src: "/assets/vehicle-rental-hero-hd.jpg", caption: "High-clearance 4WD SUV travel along Nepal's mountain roads" },
    ],
    passengerCapacity: 4,
    seatArrangement: "2 front + 3 leather rear seats (optimal 3–4 guests)",
    luggageCapacity: "3–4 large suitcases",
    fuelType: "Diesel",
    transmission: "Automatic",
    driveType: "4WD",
    airConditioning: true,
    groundClearance: "215 mm",
    driverAvailability: "With Licensed Driver",
    pricingMode: "daily",
    pricingUnitLabel: "Daily / Multi-day quote",
    publicRateUsd: null,
    minimumBookingDuration: "Half-day city transfer or 1-day tour",
    operatingLocation: "Kathmandu",
    serviceAreas: ["Kathmandu Valley", "Nagarkot", "Dhulikhel", "Pokhara", "Chitwan", "Lumbini", "Bandipur"],
    bookingLeadTime: "24 hours advance notice recommended",
    amenities: ["Premium Climate Control", "Leather Seating", "Quiet Cabin", "Bottle Water Holder", "English-Speaking Driver"],
    comfortFeatures: ["Plush coil-spring suspension", "Rear AC vents", "Armrests & generous legroom", "Tinted UV windows"],
    safetyFeatures: ["Full-time 4WD", "Multi-airbag cabin", "ABS & stability control", "First-aid kit"],
    suitableTerrain: ["Paved highways", "City roads", "Hill station ascents", "Light gravel resort roads"],
    suitableDestinations: ["Tribhuvan Airport VIP Transfers", "Kathmandu UNESCO Sightseeing", "Pokhara Private Tour", "Chitwan National Park", "Nagarkot & Dhulikhel"],
    includedServices: [
      "Private vehicle with English-speaking licensed chauffeur",
      "Hotel pickup and airport meet-and-greet",
      "Basic vehicle insurance",
    ],
    excludedServices: [
      "Sightseeing monument entry fees",
      "Parking fees & road tolls (unless included in quote)",
      "Driver accommodation & meals outside Kathmandu",
    ],
    additionalCharges: [
      { name: "Fuel", status: "Upon Request", note: "Quoted explicitly per itinerary or route." },
      { name: "Driver Meals & Accommodation", status: "Upon Request", note: "Applies on overnight trips outside Kathmandu." },
      { name: "Parking & Tolls", status: "Excluded", note: "Payable at actuals unless bundled." },
    ],
    rentalPolicies: {
      cancellation: "Flexible rescheduling up to 48 hours prior to scheduled pickup.",
      advancePayment: "20% advance deposit secures the vehicle for your dates.",
      conditions: "Operator-driven service only. Itinerary changes outside quoted kilometres are billed proportionally.",
      damageLiability: "Operator handles mechanical maintenance; guests remain liable for personal belongings.",
    },
    faqs: [
      { id: "v2-q1", question: "Does the Prado come with an English-speaking driver?", answer: "Yes, English-speaking chauffeurs are available upon request when submitting your quotation enquiry." },
      { id: "v2-q2", question: "Can we book it for a multi-city Nepal tour?", answer: "Yes. Share your day-by-day route (e.g., Kathmandu → Pokhara → Chitwan → Kathmandu) for a single bundled multi-day quote." },
    ],
  },
  {
    id: "veh-sedan-car",
    slug: "private-sedan-city-car",
    rateVehicleCode: "CAR",
    name: "Private Sedan Car",
    brand: "Hyundai / Suzuki",
    model: "AC Touring Sedan",
    category: "standard-car",
    categoryLabel: "Standard Cars",
    tagline: "Smooth, economical private transfers for airport pickups and city sightseeing.",
    description:
      "A clean, air-conditioned touring sedan best suited for couples, solo travellers, and business visitors needing reliable Tribhuvan Airport transfers, Kathmandu UNESCO day tours, or paved-highway rides to Nagarkot and Pokhara.",
    mainImage: "/images/trips/kathmandu.jpg",
    gallery: [
      { src: "/images/trips/kathmandu.jpg", caption: "Kathmandu Valley heritage sightseeing transfers" },
    ],
    passengerCapacity: 3,
    seatArrangement: "1 front + 2–3 rear passenger seats",
    luggageCapacity: "2 medium suitcases + 2 carry-ons",
    fuelType: "Petrol",
    transmission: "Manual / Automatic",
    driveType: "2WD",
    airConditioning: true,
    driverAvailability: "With Licensed Driver",
    pricingMode: "hourly",
    pricingUnitLabel: "Hourly / Transfer quote",
    publicRateUsd: null,
    minimumBookingDuration: "Airport transfer or 4-hour city hire",
    operatingLocation: "Kathmandu & Pokhara",
    serviceAreas: ["Kathmandu Valley", "Tribhuvan Airport (KTM)", "Bhaktapur", "Patan", "Nagarkot", "Pokhara City"],
    bookingLeadTime: "Same-day subject to availability · 24h recommended",
    amenities: ["Air Conditioning", "Clean Cabin", "Airport Meet & Greet", "Music System"],
    comfortFeatures: ["Smooth city ride", "Low-step entry", "Quiet interior"],
    safetyFeatures: ["Front & rear seatbelts", "ABS braking", "Licensed city driver"],
    suitableTerrain: ["Paved city roads", "Paved highway routes"],
    suitableDestinations: ["Tribhuvan Airport Transfers", "Pashupatinath & Boudhanath Tour", "Patan & Bhaktapur Durbar Squares", "Nagarkot Sunrise"],
    includedServices: [
      "Private AC car with licensed driver",
      "Pickup & drop-off inside city ring road",
    ],
    excludedServices: [
      "Monument entry tickets & guide fees",
      "Parking charges & airport waiting beyond 2 hours",
    ],
    additionalCharges: [
      { name: "Extra Hour / Waiting Time", status: "Upon Request", note: "Applies beyond agreed city sightseeing duration." },
      { name: "Night Pickup Surcharge", status: "Upon Request", note: "May apply for late-night arrivals after 10:00 PM." },
    ],
    rentalPolicies: {
      cancellation: "Free cancellation or date change up to 24 hours before pickup.",
      advancePayment: "No advance needed for local transfers when confirmed by email; 20% for multi-day tours.",
      conditions: "Strict paved-road usage only; not suited for rough trekking trailheads.",
      damageLiability: "Standard operator coverage.",
    },
    faqs: [
      { id: "v3-q1", question: "Can this car travel to Manaslu or Upper Mustang?", answer: "No. Standard 2WD sedans are strictly for paved city and highway routes. Choose our 4WD Scorpio Jeep for mountain trailheads." },
    ],
  },
  {
    id: "veh-toyota-hiace",
    slug: "toyota-hiace-tourist-van",
    rateVehicleCode: "HIACE",
    name: "Toyota Hiace Tourist Van",
    brand: "Toyota",
    model: "Hiace High-Roof AC Van",
    category: "van-hiace",
    categoryLabel: "Vans & Hiace",
    tagline: "Spacious high-roof transport for families, trekking groups, and intercity tours.",
    description:
      "The Toyota Hiace is Nepal's preferred small-group tourist van, balancing generous aisle headroom, large AC cooling capacity, and reliable highway performance for 7 to 14 passengers travelling with luggage.",
    mainImage: "/assets/vehicle-toyota-hiace.jpg",
    gallery: [
      { src: "/assets/vehicle-toyota-hiace.jpg", caption: "Modern white Toyota Hiace tourist van on a Nepal highway overlook" },
    ],
    passengerCapacity: 13,
    seatArrangement: "High-roof individual touring seats (optimal 9–12 with luggage)",
    luggageCapacity: "10–12 medium bags / trekking duffels (roof rack available)",
    fuelType: "Diesel",
    transmission: "Manual",
    driveType: "2WD",
    airConditioning: true,
    driverAvailability: "With Licensed Driver",
    pricingMode: "multi-day",
    pricingUnitLabel: "Daily / Route-based quote",
    publicRateUsd: null,
    minimumBookingDuration: "1 day or intercity transfer",
    operatingLocation: "Kathmandu & Pokhara",
    serviceAreas: ["Kathmandu Valley", "Pokhara", "Chitwan", "Lumbini", "Bandipur", "Nagarkot", "Kodari Border"],
    bookingLeadTime: "48 hours recommended",
    amenities: ["High-Roof Cabin", "Full AC & Heating", "Roof Luggage Rack", "Microphone (on request)", "Licensed Tourist Driver"],
    comfortFeatures: ["Wide reclining seats", "Panoramic side windows", "Overhead parcel shelf"],
    safetyFeatures: ["ABS braking", "First-aid kit", "Fire extinguisher", "Experienced highway driver"],
    suitableTerrain: ["Paved highways", "Intercity tourist corridors", "Standard hill roads"],
    suitableDestinations: ["Kathmandu – Pokhara", "Kathmandu – Chitwan", "Lumbini Pilgrimage", "Family Nepal Tours", "Airport Group Transfers"],
    includedServices: [
      "Private Hiace tourist van with driver",
      "Standard roof carrier for group luggage",
      "Hotel pickup and drop-off",
    ],
    excludedServices: [
      "Parking fees & tolls (unless included in quote)",
      "Driver meals & accommodation on overnight routes",
      "Tour guide & entry tickets",
    ],
    additionalCharges: [
      { name: "Fuel", status: "Upon Request", note: "Included in fixed route quotes." },
      { name: "Driver Accommodation & Meals", status: "Upon Request", note: "Itemized clearly in your quotation." },
      { name: "Extra Kilometres", status: "Upon Request", note: "Quoted per route beyond agreed itinerary." },
    ],
    rentalPolicies: {
      cancellation: "Free rescheduling up to 48 hours prior to departure.",
      advancePayment: "20% deposit locks in group vehicle allocation.",
      conditions: "Operator-driven tourist vehicle. For steep unpaved trailheads, split into 4WD jeeps.",
      damageLiability: "Standard operator maintenance coverage.",
    },
    faqs: [
      { id: "v4-q1", question: "How many trekking bags fit in a Hiace?", answer: "Up to 10–12 medium duffels fit comfortably using the rear space and covered roof luggage carrier." },
    ],
  },
  {
    id: "veh-coaster-minibus",
    slug: "toyota-coaster-minibus",
    rateVehicleCode: "COASTER",
    name: "Toyota Coaster Minibus",
    brand: "Toyota",
    model: "Coaster 22-Seater AC",
    category: "coaster-minibus",
    categoryLabel: "Coaster & Minibus",
    tagline: "Comfortable mid-size group coach for trekking teams, retreats, and pilgrimages.",
    description:
      "The Toyota Coaster offers smooth suspension, wide panoramic windows, and comfortable coach seating for mid-sized groups of 14 to 20 passengers across Nepal's main tourist corridors.",
    mainImage: "/assets/annapurna-luxury-resort.jpg",
    gallery: [
      { src: "/assets/annapurna-luxury-resort.jpg", caption: "Popular group tour stop overlooking Pokhara & lakeside hills" },
    ],
    passengerCapacity: 20,
    seatArrangement: "2+1 reclining coach seats (optimal 14–18 guests with luggage)",
    luggageCapacity: "Large rear/roof luggage capacity",
    fuelType: "Diesel",
    transmission: "Manual",
    driveType: "2WD",
    airConditioning: true,
    driverAvailability: "With Licensed Driver",
    pricingMode: "route-based",
    pricingUnitLabel: "Route-based / Multi-day quote",
    publicRateUsd: null,
    minimumBookingDuration: "1 day or intercity charter",
    operatingLocation: "Kathmandu",
    serviceAreas: ["Kathmandu Valley", "Pokhara", "Chitwan", "Lumbini", "Kodari / Tatopani"],
    bookingLeadTime: "3–5 days recommended for group dates",
    amenities: ["Full Air Conditioning", "PA Microphone", "Reclining Seats", "Curtains", "Helper/Assistant on Multi-Day Trips"],
    comfortFeatures: ["Wide aisle", "Panoramic touring windows", "Smooth leaf/coil highway ride"],
    safetyFeatures: ["First-aid kit", "Fire extinguisher", "Experienced commercial coach driver"],
    suitableTerrain: ["Paved highways", "Major tourist valley roads"],
    suitableDestinations: ["Kathmandu – Kodari (Kailash Overland)", "Corporate & Yoga Retreats", "Kathmandu – Pokhara – Chitwan", "Lumbini Group Tour"],
    includedServices: [
      "Private AC Coaster with licensed driver",
      "Basic vehicle insurance & group pickup",
    ],
    excludedServices: [
      "Driver & helper accommodation/meals (confirmed per quote)",
      "Tolls, parking & entry permits",
    ],
    additionalCharges: [
      { name: "Fuel & Road Tolls", status: "Upon Request", note: "Clearly itemized in final group quote." },
      { name: "Driver & Helper Stay", status: "Upon Request", note: "Applies for overnight charters." },
    ],
    rentalPolicies: {
      cancellation: "Written notice required 72 hours prior for group charters.",
      advancePayment: "25% deposit confirms coach reservation.",
      conditions: "Highway and paved valley access only.",
      damageLiability: "Standard commercial insurance coverage.",
    },
    faqs: [
      { id: "v5-q1", question: "Is a helper included on long highway drives?", answer: "Yes, for multi-day charters outside Kathmandu Valley a dedicated assistant/helper can be assigned to assist with luggage and highway stops." },
    ],
  },
  {
    id: "veh-tourist-bus",
    slug: "deluxe-ac-tourist-bus",
    rateVehicleCode: "BUS",
    name: "Deluxe AC Tourist Bus",
    brand: "Ashok Leyland / Tata",
    model: "Deluxe 35-Seater Coach",
    category: "tourist-bus",
    categoryLabel: "Tourist Buses",
    tagline: "Full-size air-conditioned touring coach for large groups and institutional departures.",
    description:
      "Built for larger trekking expeditions, pilgrimage groups, school/university delegations, and conference transfers across Nepal's main highways with underbelly luggage bays and air-conditioned reclining seating.",
    mainImage: "/images/trips/bhutan.jpg",
    gallery: [
      { src: "/images/trips/bhutan.jpg", caption: "Long-distance scenic highway touring across Himalayan foothills" },
    ],
    passengerCapacity: 35,
    seatArrangement: "2+2 reclining tourist coach seats",
    luggageCapacity: "Large underbelly luggage compartments",
    fuelType: "Diesel",
    transmission: "Manual",
    driveType: "2WD",
    airConditioning: true,
    driverAvailability: "With Licensed Driver",
    pricingMode: "custom",
    pricingUnitLabel: "Custom group quotation",
    publicRateUsd: null,
    minimumBookingDuration: "1 day or multi-day charter",
    operatingLocation: "Kathmandu",
    serviceAreas: ["Kathmandu Valley", "Pokhara", "Chitwan", "Lumbini", "Border Transfers"],
    bookingLeadTime: "5–7 days recommended",
    amenities: ["Air Conditioning", "Underbelly Luggage Bays", "PA System", "Curtained Panoramic Windows", "Driver & Helper"],
    comfortFeatures: ["High-back reclining seats", "Generous overhead racks", "Smooth highway gearing"],
    safetyFeatures: ["Emergency exit", "First-aid kit", "Fire extinguisher", "Dual-crew long-distance readiness"],
    suitableTerrain: ["Major national highways", "Wide city roads"],
    suitableDestinations: ["Large Pilgrimage Charters", "School & University Tours", "Kathmandu – Pokhara / Chitwan", "Conference Airport Shuttles"],
    includedServices: [
      "Private AC tourist bus with driver & helper",
      "Standard luggage bay loading assistance",
    ],
    excludedServices: [
      "Tolls, parking & permit fees (unless bundled)",
      "Crew overnight expenses",
    ],
    additionalCharges: [
      { name: "Fuel & Tolls", status: "Upon Request", note: "Itemized in custom charter quotation." },
      { name: "Overnight Crew Expenses", status: "Upon Request", note: "Quoted per route duration." },
    ],
    rentalPolicies: {
      cancellation: "Written notice 7 days before departure for full-size coaches.",
      advancePayment: "30% deposit confirms full-size coach dispatch.",
      conditions: "Major paved highways only; narrow hill/mountain tracks require Coaster or 4WD jeeps.",
      damageLiability: "Standard commercial coach insurance.",
    },
    faqs: [
      { id: "v6-q1", question: "Do we get a luggage bay underneath the bus?", answer: "Yes, full-size underbelly compartments hold large suitcases and trekking duffels securely out of the cabin." },
    ],
  },
];

export const TRANSPORT_SERVICES = [
  {
    title: "Airport Transfers",
    description: "Reliable meet-and-greet pickups and drop-offs at Tribhuvan International Airport (KTM) and Pokhara.",
    category: "standard-car" as VehicleCategorySlug,
  },
  {
    title: "Kathmandu Sightseeing",
    description: "Private full-day or half-day heritage circuits across Pashupatinath, Boudhanath, Patan, and Bhaktapur.",
    category: "standard-car" as VehicleCategorySlug,
  },
  {
    title: "Nepal Private Tours",
    description: "Flexible multi-day chauffeur-driven circuits connecting Kathmandu, Pokhara, Chitwan, Bandipur, and Lumbini.",
    category: "premium-suv" as VehicleCategorySlug,
  },
  {
    title: "Mountain Transportation",
    description: "High-clearance 4WD jeeps driven by mountain specialists for steep hill highways and seasonal tracks.",
    category: "4wd-jeep-suv" as VehicleCategorySlug,
  },
  {
    title: "Trekking Gateway Transfers",
    description: "Direct drops to Syabrubesi (Langtang), Maccha Khola (Manaslu), Besisahar (Annapurna), and trailheads.",
    category: "4wd-jeep-suv" as VehicleCategorySlug,
  },
  {
    title: "Long-Distance Travel",
    description: "Comfortable intercity touring across major paved highways with rest stops tailored to your schedule.",
    category: "van-hiace" as VehicleCategorySlug,
  },
  {
    title: "Family & Group Transportation",
    description: "Spacious Hiace vans, Coaster minibuses, and 35-seater coaches so your entire group travels together.",
    category: "coaster-minibus" as VehicleCategorySlug,
  },
  {
    title: "Custom Travel Routes",
    description: "Tell us any pickup and drop-off point anywhere in Nepal—we arrange the right vehicle and written quote.",
    category: "4wd-jeep-suv" as VehicleCategorySlug,
  },
];

export const POPULAR_TRANSPORT_ROUTES = [
  {
    name: "Kathmandu → Pokhara",
    distance: "approx. 200 km",
    duration: "6–7 hours (highway)",
    suitable: "Sedan, Prado SUV, Hiace, Coaster, Tourist Bus",
    roadCondition: "Paved national highway; occasional seasonal construction delays.",
  },
  {
    name: "Kathmandu → Chitwan National Park",
    distance: "approx. 175 km",
    duration: "5–6 hours",
    suitable: "Sedan, Prado SUV, Hiace, Coaster, Tourist Bus",
    roadCondition: "Paved highway descending into the Terai plains.",
  },
  {
    name: "Kathmandu → Syabrubesi (Langtang Gateway)",
    distance: "approx. 122 km",
    duration: "6–7 hours",
    suitable: "4WD Scorpio Jeep (recommended), Hiace (dry season)",
    roadCondition: "Winding hill road with steep climbs and rough stretches.",
  },
  {
    name: "Kathmandu → Maccha Khola (Manaslu Gateway)",
    distance: "approx. 160 km",
    duration: "8–9 hours",
    suitable: "4WD Scorpio Jeep only",
    roadCondition: "Unpaved river-valley track along Budhi Gandaki beyond Arughat.",
  },
  {
    name: "Kathmandu → Besisahar (Annapurna Circuit Start)",
    distance: "approx. 175 km",
    duration: "6–7 hours",
    suitable: "4WD Jeep, Hiace, Prado SUV",
    roadCondition: "Paved highway; rough road continues beyond Besisahar toward Chame.",
  },
  {
    name: "Kathmandu → Nagarkot Sunrise",
    distance: "approx. 32 km",
    duration: "1.5 hours",
    suitable: "Sedan, Prado SUV, Hiace",
    roadCondition: "Paved winding hill ascent with panoramic views.",
  },
];

export function getActiveVehicleCategories() {
  return VEHICLE_CATEGORIES.filter((cat) =>
    VEHICLES.some((v) => v.category === cat.slug)
  );
}

export function getVehicleBySlug(slug: string): VehicleRecord | null {
  return VEHICLES.find((v) => v.slug === slug) ?? null;
}

export function getRelatedVehicles(currentSlug: string): VehicleRecord[] {
  return VEHICLES.filter((v) => v.slug !== currentSlug).slice(0, 3);
}
