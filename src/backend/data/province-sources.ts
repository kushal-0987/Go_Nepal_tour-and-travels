export interface SourceEvidenceSeed {
  code: string;
  title: string;
  url: string;
  publisher: string;
  sourceType: "official" | "government" | "association" | "operator";
  notes: string;
}

export interface ProvinceSeed {
  slug:
    | "koshi"
    | "madhesh"
    | "bagmati"
    | "gandaki"
    | "lumbini"
    | "karnali"
    | "sudurpashchim";
  officialName: string;
  shortLabel: string;
  legacyNames: string[];
  shortDescription: string;
  identitySummary: string;
  thumbnailImage: string;
  thumbnailSubject: string;
  sortOrder: number;
  sourceCodes: string[];
}

export interface DestinationSeed {
  slug: string;
  name: string;
  district: string;
  provinceSlug: ProvinceSeed["slug"];
  additionalProvSlugs?: ProvinceSeed["slug"][];
  latitude: number;
  longitude: number;
  elevationM?: number;
  category: string;
  summary: string;
  routeNotes?: string;
  isResearchLead?: boolean;
  sourceCodes: string[];
}

export const NEPAL_PROVINCES: ProvinceSeed[] = [
  {
    slug: "koshi",
    officialName: "Koshi Province",
    shortLabel: "Koshi",
    legacyNames: ["Province 1", "Province No. 1"],
    shortDescription:
      "Eastern Nepal — from Everest, Gokyo, and Kanchenjunga peaks through Pathibhara, Halesi, and Ilam tea gardens to Koshi Tappu wetlands.",
    identitySummary:
      "Eastern Nepal, spanning Solukhumbu & Taplejung high Himalaya, Pathibhara & Halesi pilgrimage sanctuaries, Kanyam/Ilam tea hills, and Koshi Tappu wetlands.",
    thumbnailImage: "/images/provinces/koshi-kanyam-tea.jpg",
    thumbnailSubject: "Kanyam tea gardens, Ilam, Koshi Province, Nepal",
    sortOrder: 1,
    sourceCodes: ["S01", "S02", "S09", "S10", "S19"],
  },
  {
    slug: "madhesh",
    officialName: "Madhesh Province",
    shortLabel: "Madhesh",
    legacyNames: ["Province 2", "Province No. 2"],
    shortDescription:
      "Southern Terai heritage — Janaki Mandir & Mithila art in Janakpur, Dhanushadham, Jaleshwar, Gadhimai, Simraungadh, and Parsa wildlife.",
    identitySummary:
      "Southern Terai province centered on Mithila culture and sacred pilgrimage sites including Janakpur, Dhanushadham, Jaleshwar, Gadhimai, Simraungadh, and Parsa National Park.",
    thumbnailImage: "/images/provinces/madhesh-janaki-mandir.jpg",
    thumbnailSubject: "Janaki Mandir, Janakpur, Dhanusha, Madhesh Province, Nepal",
    sortOrder: 2,
    sourceCodes: ["S01", "S03", "S11"],
  },
  {
    slug: "bagmati",
    officialName: "Bagmati Province",
    shortLabel: "Bagmati",
    legacyNames: ["Province 3", "Province No. 3"],
    shortDescription:
      "Kathmandu Valley UNESCO heritage, Kalinchowk, Sailung, Aama Yangri, Langtang, Gosaikunda, Tamang Heritage, and Chitwan National Park.",
    identitySummary:
      "Kathmandu Valley royal squares and stupas, Dolakha (Kalinchowk & Sailung), Helambu (Aama Yangri), Rasuwa (Langtang & Gosaikunda), and Chitwan / Sauraha wildlife.",
    thumbnailImage: "/assets/tour-ktm-valley-heritage.jpg",
    thumbnailSubject: "Boudhanath Stupa, Kathmandu Valley, Bagmati Province, Nepal",
    sortOrder: 3,
    sourceCodes: ["S01", "S04", "S32", "S36"],
  },
  {
    slug: "gandaki",
    officialName: "Gandaki Province",
    shortLabel: "Gandaki",
    legacyNames: ["Province 4", "Province No. 4"],
    shortDescription:
      "Pokhara lakes, Annapurna & Mardi Himal, Ghandruk, Sikles, Khumai Danda, Manaslu, Tilicho, Mustang / Muktinath, Manakamana, and Dhorpatan.",
    identitySummary:
      "Lake valley of Pokhara, Annapurna & Manaslu massifs, Gurung villages of Ghandruk & Sikles, Khumai ridge, Manang/Tilicho, Mustang/Muktinath, and Baglung/Dhorpatan.",
    thumbnailImage: "/assets/pokhara-phewa-upright.jpg",
    thumbnailSubject: "Phewa Lake and Annapurna range, Pokhara, Kaski, Gandaki Province, Nepal",
    sortOrder: 4,
    sourceCodes: ["S01", "S05", "S24", "S38"],
  },
  {
    slug: "lumbini",
    officialName: "Lumbini Province",
    shortLabel: "Lumbini",
    legacyNames: ["Province 5", "Province No. 5"],
    shortDescription:
      "Birthplace of Lord Buddha at Lumbini, Kapilvastu Buddhist circuit, Tansen & Rani Mahal, Supa Deurali, Swargadwari, and Bardiya National Park.",
    identitySummary:
      "Lumbini Sacred Garden and Greater Kapilvastu Buddhist circuit, hill heritage at Palpa/Tansen, Supa Deurali and Swargadwari shrines, and Bardiya wildlife.",
    thumbnailImage: "/images/provinces/lumbini-maya-devi.jpg",
    thumbnailSubject: "Maya Devi Temple, Lumbini, Rupandehi, Lumbini Province, Nepal",
    sortOrder: 5,
    sourceCodes: ["S01", "S06", "S13", "S14"],
  },
  {
    slug: "karnali",
    officialName: "Karnali Province",
    shortLabel: "Karnali",
    legacyNames: ["Province 6", "Province No. 6"],
    shortDescription:
      "Highland lakes and trans-Himalayan trails — Rara Lake, Jumla & Sinja Valley, Shey Phoksundo Lake, and Lower & Upper Dolpo.",
    identitySummary:
      "Nepal's largest highland province featuring Rara Lake (Mugu), Jumla and historical Sinja Valley, Shey Phoksundo Lake, and remote Dolpo trails.",
    thumbnailImage: "/images/provinces/karnali-rara-lake.jpg",
    thumbnailSubject: "Rara Lake, Mugu District, Karnali Province, Nepal",
    sortOrder: 6,
    sourceCodes: ["S01", "S07", "S15", "S33"],
  },
  {
    slug: "sudurpashchim",
    officialName: "Sudurpashchim Province",
    shortLabel: "Sudurpashchim",
    legacyNames: ["Province 7", "Province No. 7", "Far-Western Nepal"],
    shortDescription:
      "Far-western alpine meadows, sacred ridges, and Terai grasslands — Khaptad National Park, Badimalika, Ramaroshan, Shuklaphanta, and Api Himal.",
    identitySummary:
      "Far-western Nepal spanning Khaptad plateau meadows, Badimalika & Ramaroshan highlands, Api Nampa / Api Himal trails, and Shuklaphanta National Park.",
    thumbnailImage: "/images/provinces/sudurpashchim-khaptad.jpg",
    thumbnailSubject: "Khaptad National Park meadows, Sudurpashchim Province, Nepal",
    sortOrder: 7,
    sourceCodes: ["S01", "S08", "S16", "S18", "S30"],
  },
];

export const SOURCE_REGISTER: SourceEvidenceSeed[] = [
  { code: "S01", title: "Nepal Tourism Board - Provinces", url: "https://ntb.gov.np/en/provinces", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Current seven-province naming." },
  { code: "S02", title: "Nepal Tourism Board - Koshi Province", url: "https://ntb.gov.np/en/koshi-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Pathibhara, Halesi, Ilam, Bhedetar, Koshi Tappu, Everest and Makalu access notes." },
  { code: "S03", title: "Nepal Tourism Board - Madhesh Province", url: "https://ntb.gov.np/en/madhesh-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Janakpur, Dhanushadham, Parsa Wildlife Reserve, Gadhimai, Jaleshwar, Simraungadh." },
  { code: "S04", title: "Nepal Tourism Board - Bagmati Province", url: "https://ntb.gov.np/en/bagmati-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Kathmandu Valley, Chitwan/Sauraha, Dolakha, Kalinchowk, Dolakha Bhimsen, Helambu, Gosaikunda." },
  { code: "S05", title: "Nepal Tourism Board - Gandaki Province", url: "https://ntb.gov.np/en/gandaki-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Pokhara, Muktinath, Manakamana, Manang, Mustang and Tilicho." },
  { code: "S06", title: "Nepal Tourism Board - Lumbini Province", url: "https://ntb.gov.np/en/lumbini-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Lumbini, Bardiya and Rani Mahal." },
  { code: "S07", title: "Nepal Tourism Board - Karnali Province", url: "https://ntb.gov.np/en/karnali-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Rara, Shey Phoksundo, Dolpo, Jumla." },
  { code: "S08", title: "Nepal Tourism Board - Sudurpashchim Province", url: "https://ntb.gov.np/en/sudurpaschim-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Khaptad, Shuklaphanta, Badimalika, Api Himal and other far-west attractions." },
  { code: "S09", title: "Nepal Tourism Board - Everest Base Camp", url: "https://ntb.gov.np/everest-base-camp", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Two-week route context, Lukla, Namche, Tengboche, Dingboche, Lobuche, Gorak Shep and EBC." },
  { code: "S10", title: "Nepal Tourism Board - Koshi Tappu Wildlife Reserve", url: "https://ntb.gov.np/en/koshi-tappu-wildlife-reserve", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Biratnagar access, 90-minute / 40 km access note, birding season and reserve features." },
  { code: "S11", title: "Nepal Tourism Board - Janakpur", url: "https://trade.ntb.gov.np/tourist-destination/janakput", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Janaki Mandir, Dhanushadham, Parshuram Kunda and Jaleshwar access." },
  { code: "S12", title: "Government tourism itinerary portal", url: "https://www.tourismnpl.gov.np/PlanTripItinerary", publisher: "Government of Nepal Tourism Portal", sourceType: "government", notes: "Sample Annapurna Base Camp, Everest Base Camp and Manaslu route itineraries." },
  { code: "S13", title: "Lumbini Province Visitor Guide - Lumbini to Swargadwari package", url: "https://moitfe.lumbini.gov.np/media/publications/Lumbini_Visitor_Guide_Book.pdf", publisher: "Ministry of Industry, Tourism, Forests and Environment - Lumbini Province", sourceType: "government", notes: "Published 5-day / 6-day itinerary options via Palpa, Ridi, Tamghas, Supa Deurali and Swargadwari." },
  { code: "S14", title: "Nepal Tourism Board / Lumbini Development Trust - Lumbini booklet", url: "https://trade.ntb.gov.np/wp-content/uploads/2023/04/lumbini-booklet-2020.pdf", publisher: "Nepal Tourism Board / Lumbini Development Trust", sourceType: "official", notes: "Buddhist circuit 5-6 day option; Lumbini, Devadaha, Ramagrama, Kapilvastu and Chitwan connection." },
  { code: "S15", title: "TAAN - Jumla-Rara Lake Trek", url: "https://www.taan.org.np/public/index.php/trekking-trails/rara-and-jumla/established/jumla-rara-lake-trek", publisher: "TAAN", sourceType: "association", notes: "9-day / 8 walking-day established trail." },
  { code: "S16", title: "TAAN - Khaptad National Park Trek", url: "https://www.taan.org.np/public/index.php/trekking-trails/far-west/established/khaptad-national-park-trek", publisher: "TAAN", sourceType: "association", notes: "10-day established trek and day-stage route." },
  { code: "S17", title: "TAAN - Far-west combined Api / Khaptad route", url: "https://www.taan.org.np/public/index.php/trekking-trails/far-west/potential/khandeshwori-api-bc-ghajir-valley-surma-sarovar-route-combined-with-khaptad-np", publisher: "TAAN", sourceType: "association", notes: "Remote 22-day route; not a casual tour." },
  { code: "S18", title: "NTB - Khaptad National Park", url: "https://ntb.gov.np/en/khaptad-national-park-nepal", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Access via Dhangadhi / Silgadhi, and Badimalika / Ramaroshan context." },
  { code: "S19", title: "Nepal Tourism Board - Pathibhara and Koshi province search details", url: "https://ntb.gov.np/en/koshi-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Pathibhara altitude / approach; 8-9 hour trek note; Halesi and Ilam access." },
  { code: "S20", title: "Speedy Nepal - Pathibhara package example", url: "https://www.speedynepal.com/pathivara-tour-package", publisher: "Speedy Nepal", sourceType: "operator", notes: "4N/5D route example via Kanyam, Taplejung, Mathillo Phedi / Pathibhara and Itahari." },
  { code: "S21", title: "Sailung Tour Package - route / itinerary example", url: "https://lalitpurholidays.com/day-trips/sailung-tour/", publisher: "Lalitpur Holidays", sourceType: "operator", notes: "1N/2D route via Mude and Kalapani; verify current operations." },
  { code: "S22", title: "Muktinath 4N/5D route example", url: "https://www.prabhuadventure.com/packages/muktinath-tour-package-4-nights-5-days-via-jomsom", publisher: "Prabhu Adventure", sourceType: "operator", notes: "Kathmandu-Pokhara-Jomsom-Muktinath route family." },
  { code: "S23", title: "Annapurna Adventures - Khumai Danda Trek", url: "https://www.annapurna-adventures.com/khumai-danda-trek", publisher: "Annapurna Adventures", sourceType: "operator", notes: "5-day standard and 3-day short variant; day stages via Ghachok, Hile Kharka, Samsur Danda and Khumai." },
  { code: "S24", title: "Pokhara Tourism Council - major trekking destinations", url: "https://pokharatourism.org.np/major-trekking-destinations/", publisher: "Pokhara Tourism Council", sourceType: "official", notes: "Annapurna Base Camp and Annapurna Circuit route outline." },
  { code: "S25", title: "Dhorpatan tour package example", url: "https://lalitpurholidays.com/tour-packages/dhorpatan-tour/", publisher: "Lalitpur Holidays", sourceType: "operator", notes: "3N/4D and 4N/5D Dhorpatan variants via Baglung and Pokhara." },
  { code: "S26", title: "Gosaikunda 7-day route example", url: "https://www.nepalliontours.com/package/gosaikunda-trekking", publisher: "Nepal Lion Tours", sourceType: "operator", notes: "Kathmandu-Dhunche-Sing Gompa-Lauribina-Gosaikunda loop." },
  { code: "S27", title: "Shey Phoksundo 9-day route example", url: "https://vonkathmandu.com/trips/shey-phoksundo-lake-trek/", publisher: "Von Kathmandu", sourceType: "operator", notes: "Kathmandu-Nepalgunj-Juphal-Dunai-Chhepka-Ringmo route." },
  { code: "S28", title: "Rara by air 8-day route example", url: "https://www.raraecoresort.com/packages/rara-lake-tour-package-by-air-7night8days", publisher: "Rara Eco Resort", sourceType: "operator", notes: "Kathmandu-Nepalgunj-Talcha-Rara access." },
  { code: "S29", title: "Chitwan + Lumbini 6-day combined example", url: "https://www.joshitravels.com.np/tour/kathmandu-pokhara-chitwan-lumbini-tour-5n-6d", publisher: "Joshi Travels", sourceType: "operator", notes: "Combined trip structure; use as a route comparator only." },
  { code: "S30", title: "NTB - Sudurpashchim Province", url: "https://ntb.gov.np/en/sudurpaschim-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Major natural and pilgrimage attractions." },
  { code: "S31", title: "Sudurpashchim Tourism Master Plan - Ramaroshan", url: "https://giwmscdntwo.gov.np/media/pdf_upload/SP%20Tourism%20Master%20Plan%20Report%20-final%20revised-web%20version%202023_5lvnqot.pdf", publisher: "Sudurpashchim Provincial Government", sourceType: "government", notes: "Ramaroshan approach from Jayagadh / Dhangadhi; remote road and lodge context." },
  { code: "S32", title: "NTB - Bagmati official province detail", url: "https://ntb.gov.np/en/bagmati-province", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Province 3 legacy content and route destinations." },
  { code: "S33", title: "NTB - Rara Lake", url: "https://ntb.gov.np/en/rara", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Rara approach via Nepalgunj / Jumla and trek context." },
  { code: "S34", title: "Nepal Tourism Board - Top Trekking Destinations", url: "https://ntb.gov.np/en/top-trekking-destination-in-nepal-for-the-ultimate-himalayan-experience", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Major routes including EBC, Phoksundo, ABC, Langtang, Poon Hill, Kanchenjunga, Mardi Himal and Rara." },
  { code: "S35", title: "Nepal Tourism Board - Trekking in Nepal", url: "https://ntb.gov.np/en/things-to-do/trekking", publisher: "Nepal Tourism Board", sourceType: "official", notes: "Main trekking regions including Rara, Manaslu, Upper Mustang, Annapurna, Everest, Langtang, Taplejung and Khaptad." },
  { code: "S36", title: "Nepal Tourism Board - Tamang Heritage Trail booklet", url: "https://trade.ntb.gov.np/wp-content/uploads/2023/04/trekking-in-nepal-booklet-anan.pdf#page=18", publisher: "Nepal Tourism Board", sourceType: "official", notes: "8-day Tamang Heritage Trail route via Syabrubesi, Gatlang, Tatopani, Thuman, Timure and Briddim." },
  { code: "S37", title: "Government tourism portal - Manaslu outline itinerary", url: "https://tourismnpl.gov.np/PlanTripItinerary", publisher: "Government of Nepal Tourism Portal", sourceType: "government", notes: "13-day Manaslu route outline from Kathmandu via Machha Khola, Sama Gaun, Samdo, Larkya La and Dharapani." },
  { code: "S38", title: "Mardi Himal 5-day itinerary example", url: "https://hsj.com.np/trip/5-day-mardi-himal-trek-from-pokhara", publisher: "Himalayan Social Journey", sourceType: "operator", notes: "5-day route via Kande, Australian Camp, Forest Camp, Low Camp, High Camp and Siding." },
  { code: "S39", title: "Gokyo Lakes 12-day itinerary example", url: "https://himalayanpal.com/blog/gokyo-lakes-trek-guide", publisher: "Himalayan Pal", sourceType: "operator", notes: "12-day route via Lukla, Phakding, Namche, Dole, Machhermo, Gokyo and return." },
  { code: "S40", title: "Kanchenjunga combined base camp itinerary example", url: "https://www.shalomtreks.com/blogs/kanchenjunga-trek-itinerary-north-base-camp-south-base-camp-and-circuit", publisher: "Shalom Treks", sourceType: "operator", notes: "23-day north and south base camp route via Pangpema, Sele La, Cheram and Oktang." },
  { code: "S41", title: "Department of National Parks and Wildlife Conservation - Dhorpatan Hunting Reserve Management Plan", url: "https://dnpwc.gov.np/media/publication/Management_Plan_Dhorpatan_HR__English.pdf#page=23", publisher: "DNPWC Government of Nepal", sourceType: "government", notes: "Official management plan identifies the reserve across East Rukum, Baglung and Myagdi districts in Gandaki and Lumbini provinces." },
];

export const VERIFIED_DESTINATIONS: DestinationSeed[] = [
  // Koshi
  { slug: "pathibhara-temple", name: "Pathibhara Devi Temple", district: "Taplejung", provinceSlug: "koshi", latitude: 27.4288, longitude: 87.7689, elevationM: 3794, category: "Pilgrimage", summary: "Major eastern Himalayan hilltop pilgrimage shrine above Taplejung.", sourceCodes: ["S02", "S19", "S20"] },
  { slug: "kanyam-ilam", name: "Kanyam & Ilam Tea Gardens", district: "Ilam", provinceSlug: "koshi", latitude: 26.8673, longitude: 88.0764, category: "Tours", summary: "Terraced tea estates, Fikkal hills, and Antu Danda sunrise ridges in eastern Nepal.", sourceCodes: ["S02", "S20"] },
  { slug: "bhedetar-dharan", name: "Bhedetar & Dharan", district: "Sunsari / Dhankuta", provinceSlug: "koshi", latitude: 26.8548, longitude: 87.3193, category: "Tours", summary: "Hilltop viewpoint above Dharan and Budhasubba shrine.", sourceCodes: ["S02"] },
  { slug: "halesi-mahadev", name: "Halesi Mahadev Cave Temple", district: "Khotang", provinceSlug: "koshi", latitude: 27.1942, longitude: 86.6219, category: "Pilgrimage", summary: "Sacred cave venerated by Hindu, Buddhist, and Kirat pilgrims in Khotang.", sourceCodes: ["S02", "S19"] },
  { slug: "koshi-tappu", name: "Koshi Tappu Wildlife Reserve", district: "Sunsari", provinceSlug: "koshi", latitude: 26.6481, longitude: 87.0054, category: "Wildlife", summary: "Riverine wetland reserve near Biratnagar renowned for migratory birdwatching.", sourceCodes: ["S02", "S10"] },
  { slug: "makalu-base-camp-research", name: "Makalu Base Camp Trek (KOS-08 Research Lead)", district: "Sankhuwasabha", provinceSlug: "koshi", latitude: 27.8458, longitude: 87.0825, category: "Treks", summary: "Remote Barun Valley trek via Tumlingtar, Num, Tashigaon, and Shipton La.", routeNotes: "RESEARCH LEAD (KOS-08): Tumlingtar -> Num / Seduwa -> Tashigaon -> Khongma Danda -> Shipton La / Barun Valley -> Makalu Base Camp -> return. Hold day-by-day package until operator validates exact return stages, acclimatization, permits, and camping crew.", isResearchLead: true, sourceCodes: ["S02", "S35"] },

  // Madhesh
  { slug: "janakpur-mithila", name: "Janakpur & Janaki Mandir", district: "Dhanusha", provinceSlug: "madhesh", latitude: 26.7304, longitude: 85.9256, category: "Pilgrimage", summary: "Historic center of Mithila culture, Janaki Mandir, Dhanushadham, and Jaleshwar.", sourceCodes: ["S03", "S11"] },
  { slug: "gadhimai-simraungadh", name: "Gadhimai & Simraungadh", district: "Bara", provinceSlug: "madhesh", latitude: 26.9554, longitude: 85.0844, category: "Pilgrimage", summary: "Historic Bara temple complex and ancient Simraungadh archaeological sites.", sourceCodes: ["S03"] },
  { slug: "parsa-national-park", name: "Parsa National Park", district: "Parsa / Bara", provinceSlug: "madhesh", latitude: 27.2833, longitude: 84.8833, category: "Wildlife", summary: "Subtropical Terai forest and wildlife habitat accessed via Simara, Birgunj, or Hetauda.", sourceCodes: ["S03"] },

  // Bagmati
  { slug: "kathmandu-valley", name: "Kathmandu Valley UNESCO Sites", district: "Kathmandu / Lalitpur / Bhaktapur", provinceSlug: "bagmati", latitude: 27.7172, longitude: 85.324, elevationM: 1400, category: "Tours", summary: "Swayambhunath, Pashupatinath, Boudhanath, and Kathmandu, Patan, and Bhaktapur Durbar Squares.", sourceCodes: ["S04", "S32"] },
  { slug: "kalinchowk-dolakha", name: "Kalinchowk & Dolakha Bhimsen", district: "Dolakha", provinceSlug: "bagmati", latitude: 27.7574, longitude: 86.0339, elevationM: 3842, category: "Pilgrimage", summary: "Dolakha Bhimsen shrine, Charikot, Kuri village, and Kalinchowk Bhagwati ridge.", sourceCodes: ["S04"] },
  { slug: "sailung-ridge", name: "Sailung", district: "Dolakha / Ramechhap", provinceSlug: "bagmati", latitude: 27.5892, longitude: 85.9841, category: "Tours", summary: "Rolling hundred-hill ridge walked from Kalapani via Mude.", sourceCodes: ["S04", "S21"] },
  { slug: "aama-yangri", name: "Aama Yangri (Helambu)", district: "Sindhupalchok", provinceSlug: "bagmati", latitude: 27.9774, longitude: 85.5682, category: "Treks", summary: "Sacred Helambu ridge viewpoint above Tarkeghyang.", sourceCodes: ["S04"] },
  { slug: "gosaikunda-rasuwa", name: "Gosaikunda & Langtang", district: "Rasuwa", provinceSlug: "bagmati", latitude: 28.0825, longitude: 85.4141, elevationM: 4380, category: "Treks", summary: "High alpine lake and Langtang National Park valleys accessed via Dhunche and Syabrubesi.", sourceCodes: ["S04", "S26", "S36"] },
  { slug: "chitwan-sauraha", name: "Chitwan National Park (Sauraha)", district: "Chitwan", provinceSlug: "bagmati", latitude: 27.5791, longitude: 84.4946, category: "Wildlife", summary: "Subtropical Terai national park and Tharu cultural hub in southern Bagmati Province.", sourceCodes: ["S04"] },

  // Gandaki
  { slug: "pokhara-phewa", name: "Pokhara & Sarangkot", district: "Kaski", provinceSlug: "gandaki", latitude: 28.2096, longitude: 83.9856, category: "Tours", summary: "Phewa Lake, World Peace Pagoda, and Annapurna/Machhapuchhre viewpoints.", sourceCodes: ["S05", "S24"] },
  { slug: "muktinath-jomsom", name: "Muktinath & Jomsom", district: "Mustang", provinceSlug: "gandaki", latitude: 28.8167, longitude: 83.8714, elevationM: 3710, category: "Pilgrimage", summary: "Kali Gandaki valley, Kagbeni, Marpha, and sacred Muktinath Temple.", sourceCodes: ["S05", "S22"] },
  { slug: "manakamana-chhabdi", name: "Manakamana & Chhabdi Barahi", district: "Gorkha / Tanahun", provinceSlug: "gandaki", additionalProvSlugs: ["bagmati"], latitude: 27.9039, longitude: 84.5836, category: "Pilgrimage", summary: "Manakamana Temple (via Kurintar cable car transfer in Bagmati) and Chhabdi Barahi near Damauli.", sourceCodes: ["S05"] },
  { slug: "ghandruk-sikles-khumai", name: "Ghandruk, Sikles & Khumai Danda", district: "Kaski", provinceSlug: "gandaki", latitude: 28.3768, longitude: 83.8095, category: "Treks", summary: "Gurung heritage villages and Machhapuchhre south-face ridge treks above Pokhara.", sourceCodes: ["S05", "S23"] },
  { slug: "dhorpatan-reserve", name: "Dhorpatan Hunting Reserve", district: "Baglung / Myagdi / East Rukum", provinceSlug: "gandaki", additionalProvSlugs: ["lumbini"], latitude: 28.5175, longitude: 83.0508, category: "Adventure", summary: "High alpine valley reserve spanning Baglung & Myagdi (Gandaki) and East Rukum (Lumbini).", sourceCodes: ["S25", "S41"] },

  // Lumbini
  { slug: "lumbini-sacred-garden", name: "Lumbini & Greater Kapilvastu", district: "Rupandehi / Kapilvastu", provinceSlug: "lumbini", latitude: 27.4698, longitude: 83.2757, category: "Pilgrimage", summary: "UNESCO Maya Devi Temple, monastic zones, Tilaurakot, Devadaha, and Ramagrama.", sourceCodes: ["S06", "S14"] },
  { slug: "tansen-rani-mahal", name: "Tansen & Rani Mahal", district: "Palpa", provinceSlug: "lumbini", latitude: 27.8673, longitude: 83.5467, category: "Tours", summary: "Historic Newari hill town, Srinagar Danda, and Kali Gandaki riverside Rani Mahal.", sourceCodes: ["S06", "S13"] },
  { slug: "supa-deurali-swargadwari", name: "Supa Deurali & Swargadwari", district: "Arghakhanchi / Pyuthan", provinceSlug: "lumbini", latitude: 28.1258, longitude: 82.6819, category: "Pilgrimage", summary: "Cliffside Supa Deurali shrine and hilltop Swargadwari ashram complex.", sourceCodes: ["S13"] },
  { slug: "bardiya-national-park", name: "Bardiya National Park", district: "Bardiya", provinceSlug: "lumbini", latitude: 28.4426, longitude: 81.2772, category: "Wildlife", summary: "Western Terai wilderness accessed via Nepalgunj and Thakurdwara.", sourceCodes: ["S06"] },

  // Karnali
  { slug: "rara-lake", name: "Rara Lake & Murma Viewpoint", district: "Mugu", provinceSlug: "karnali", latitude: 29.5247, longitude: 82.0889, elevationM: 2990, category: "Tours", summary: "Nepal's largest alpine lake accessed via Talcha Airport or the Jumla–Sinja Valley trail.", sourceCodes: ["S07", "S15", "S28", "S33"] },
  { slug: "shey-phoksundo", name: "Shey Phoksundo Lake & Ringmo", district: "Dolpa", provinceSlug: "karnali", latitude: 29.205, longitude: 82.9481, elevationM: 3611, category: "Treks", summary: "Turquoise trans-Himalayan lake in Shey Phoksundo National Park accessed via Juphal and Dunai.", sourceCodes: ["S07", "S27"] },

  // Sudurpashchim
  { slug: "khaptad-national-park", name: "Khaptad National Park", district: "Doti / Achham / Bajhang / Bajura", provinceSlug: "sudurpashchim", latitude: 29.3861, longitude: 81.1353, category: "Treks", summary: "Rolling sub-alpine patans (meadows), Khaptad Baba Ashram, and forest ridges via Silgadhi and Jhingrana.", sourceCodes: ["S08", "S16", "S18"] },
  { slug: "badimalika-temple", name: "Badimalika", district: "Bajura", provinceSlug: "sudurpashchim", latitude: 29.3858, longitude: 81.4719, elevationM: 4153, category: "Pilgrimage", summary: "High alpine Triveni meadows and sacred Badimalika ridge shrine in Bajura.", sourceCodes: ["S08", "S18"] },
  { slug: "ramaroshan-wetlands", name: "Ramaroshan Lakes & Meadows", district: "Achham", provinceSlug: "sudurpashchim", latitude: 29.2439, longitude: 81.4481, category: "Tours", summary: "Twelve lakes and eighteen alpine pastures accessed via Jayagadh and Rame in Achham.", sourceCodes: ["S08", "S31"] },
  { slug: "shuklaphanta-park", name: "Shuklaphanta National Park", district: "Kanchanpur", provinceSlug: "sudurpashchim", latitude: 28.8414, longitude: 80.2258, category: "Wildlife", summary: "Expansive far-western Terai grasslands and wetlands near Mahendranagar and Dhangadhi.", sourceCodes: ["S08", "S30"] },
  { slug: "api-himal-research", name: "Api Himal Base Camp (SUD-06 Research Lead)", district: "Darchula", provinceSlug: "sudurpashchim", latitude: 30.0044, longitude: 80.9297, category: "Treks", summary: "Remote far-western Himalayan base camp route via Gokuleshwor, Makarigad, and Dhauli Odar.", routeNotes: "RESEARCH LEAD (SUD-06): TAAN listing shows 12-day duration alongside an inconsistent walking-days count. Flagged for TAAN/operator stage confirmation before publishing numerical duration.", isResearchLead: true, sourceCodes: ["S08", "S17"] },
];
