import { PrismaClient } from "@prisma/client";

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

const TRIP_SEO_FIXES: Record<
  string,
  { metaTitle: string; metaDescription: string; focusKeyword: string }
> = {
  "aama-yangri-helambu-short-trek": {
    metaTitle: "Aama Yangri Trek via Tarkeghyang (1N/2D) | Go Nepal",
    metaDescription:
      "2-day Aama Yangri peak hike from Kathmandu via Tarkeghyang in Helambu. Panoramic Langtang views, Sherpa village stay & easy weekend itinerary.",
    focusKeyword: "Aama Yangri trek",
  },
  "annapurna-base-camp-helicopter-tour": {
    metaTitle: "Annapurna Base Camp Helicopter Tour | Go Nepal",
    metaDescription:
      "Fly from Pokhara to Annapurna Base Camp (4,130m) in one morning. Landing at the snow amphitheater with panoramic views of Annapurna I & Fishtail.",
    focusKeyword: "Annapurna Base Camp helicopter tour",
  },
  "badimalika-pilgrimage-trek": {
    metaTitle: "Badimalika Pilgrimage Camping Trek (6N/7D) | Go Nepal",
    metaDescription:
      "7-day sacred Badimalika Temple trek in Bajura, Sudurpaschim Province. Alpine meadows, Martadi trailhead & remote Himalayan pilgrimage camping.",
    focusKeyword: "Badimalika trek",
  },
  "bhedetar-dharan-budhasubba-tour": {
    metaTitle: "Bhedetar, Dharan & Budhasubba Tour | Go Nepal",
    metaDescription:
      "Explore eastern Nepal's hilltop viewpoints at Bhedetar, vibrant Dharan city & sacred Budhasubba Temple in Koshi Province. Easy family getaway.",
    focusKeyword: "Bhedetar Dharan tour",
  },
  "chitwan-lumbini-combined-circuit": {
    metaTitle: "Chitwan & Lumbini Flight Tour (2N/3D) | Go Nepal",
    metaDescription:
      "3-day combined Chitwan wildlife safari & Lumbini Maya Devi Temple pilgrimage with fast domestic flights. Ideal short cultural & nature break.",
    focusKeyword: "Chitwan Lumbini tour",
  },
  "everest-base-camp-helicopter-tour": {
    metaTitle: "Everest Base Camp Helicopter Tour | Go Nepal",
    metaDescription:
      "Experience Mount Everest from above on a private or shared helicopter tour from Kathmandu with Kala Patthar landing & breakfast at Everest View.",
    focusKeyword: "Everest Base Camp helicopter tour",
  },
  "everest-base-camp-trek-helicopter-return": {
    metaTitle: "Everest Base Camp Trek + Heli Return | Go Nepal",
    metaDescription:
      "Trek up the classic Khumbu trail to Everest Base Camp (5,364m) and fly straight back to Kathmandu by helicopter, saving days on the descent.",
    focusKeyword: "EBC trek helicopter return",
  },
  "everest-expedition": {
    metaTitle: "Mount Everest Expedition (South Col) | Go Nepal",
    metaDescription:
      "Guided Mount Everest Expedition via the South Col route in Nepal. Experienced Sherpa leadership, full high-camp logistics & safety protocols.",
    focusKeyword: "Mount Everest expedition",
  },
  "ghandruk-sikles-gurung-villages-tour": {
    metaTitle: "Ghandruk & Sikles Gurung Villages Tour (3N/4D)",
    metaDescription:
      "4-day cultural escape from Pokhara visiting stone-slate Gurung villages of Ghandruk & Sikles with Annapurna & Machapuchare mountain views.",
    focusKeyword: "Ghandruk Sikles tour",
  },
  "ghandruk-sikles-khumai-danda-combined-draft": {
    metaTitle: "Ghandruk, Sikles & Khumai Danda Tour (4N/5D)",
    metaDescription:
      "5-day scenic Gandaki journey combining Gurung heritage villages Ghandruk and Sikles with sunrise views from Khumai Danda above Pokhara.",
    focusKeyword: "Khumai Danda tour",
  },
  "halesi-mahadev-pilgrimage-tour": {
    metaTitle: "Halesi Mahadev Cave Temple Pilgrimage | Go Nepal",
    metaDescription:
      "Sacred pilgrimage tour to Halesi Mahadev Cave Temple in Khotang, Koshi Province—venerated by Hindu, Buddhist & Kirat devotees across Nepal.",
    focusKeyword: "Halesi Mahadev pilgrimage",
  },
  "ilam-kanyam-fikkal-antu-danda-tour": {
    metaTitle: "Ilam, Kanyam, Fikkal & Antu Danda Tour | Go Nepal",
    metaDescription:
      "Scenic eastern Nepal tour through rolling Kanyam tea gardens, Fikkal hills, Ilam bazaar & golden sunrise ridges at Shree Antu Danda.",
    focusKeyword: "Ilam Kanyam tour",
  },
  "janakpur-mithila-heritage-pilgrimage": {
    metaTitle: "Janakpur Mithila Heritage & Janaki Mandir Tour",
    metaDescription:
      "Visit Janaki Mandir, Ram-Sita Vivah Mandap & Dhanushadham in Janakpur, Madhesh Province. Experience authentic Mithila art, culture & pilgrimage.",
    focusKeyword: "Janakpur pilgrimage tour",
  },
  "jiri-to-everest-base-camp-trek": {
    metaTitle: "Jiri to Everest Base Camp Classic Trek | Go Nepal",
    metaDescription:
      "Follow the pioneering 1953 trail from Jiri through Solu villages to Lukla, Namche Bazaar & Everest Base Camp with full Sherpa support.",
    focusKeyword: "Jiri to Everest Base Camp",
  },
  "kalinchowk-dolakha-bhimsen-tour": {
    metaTitle: "Kalinchowk & Dolakha Bhimsen Tour (1N/2D) | Go Nepal",
    metaDescription:
      "Quick 2-day getaway from Kathmandu to Kalinchowk Bhagawati Temple (3,842m) via Kuri Village and sacred Dolakha Bhimsen Temple in Bagmati.",
    focusKeyword: "Kalinchowk tour",
  },
  "kathmandu-valley-heritage-tour": {
    metaTitle: "Kathmandu Valley Heritage Tour | Go Nepal",
    metaDescription:
      "Guided sightseeing across Kathmandu's UNESCO landmarks: Swayambhunath, Pashupatinath, Boudhanath, Kathmandu, Patan & Bhaktapur Durbar Squares.",
    focusKeyword: "Kathmandu Valley heritage tour",
  },
  "koshi-tappu-wetlands-birdwatching-tour": {
    metaTitle: "Koshi Tappu Wetlands & Birdwatching Tour | Go Nepal",
    metaDescription:
      "Wildlife & birdwatching tour at Koshi Tappu Wildlife Reserve in eastern Nepal. Spot migratory birds, Gangetic dolphins & wild water buffalo.",
    focusKeyword: "Koshi Tappu birdwatching",
  },
  "lobuche-east-peak-climbing": {
    metaTitle: "Lobuche East Peak Climbing (6,119m) | Go Nepal",
    metaDescription:
      "Guided ascent of Lobuche East Peak (6,119m) in the Everest region with Khumbu acclimatization, rope training & experienced Sherpa guides.",
    focusKeyword: "Lobuche East peak climbing",
  },
  "lumbini-buddhist-circuit-tour": {
    metaTitle: "Lumbini Buddhist Circuit Pilgrimage | Go Nepal",
    metaDescription:
      "Visit Maya Devi Temple, Ashoka Pillar, Eternal Peace Flame, Monastic Zone & Tilaurakot at Lord Buddha's UNESCO birthplace in Lumbini, Nepal.",
    focusKeyword: "Lumbini Buddhist circuit",
  },
  "manakamana-chhabdi-barahi-pilgrimage": {
    metaTitle: "Manakamana & Chhabdi Barahi Tour (1N/2D) | Go Nepal",
    metaDescription:
      "2-day pilgrimage combining the cable-car shrine of Manakamana Temple with sacred Chhabdi Barahi in Gandaki Province. Private vehicle included.",
    focusKeyword: "Manakamana Chhabdi Barahi tour",
  },
  "muktinath-via-jomsom-overland-tour": {
    metaTitle: "Muktinath Overland Jeep Tour via Jomsom | Go Nepal",
    metaDescription:
      "4WD overland pilgrimage from Pokhara through Tatopani, Marpha, Jomsom & Kagbeni to sacred Muktinath Temple (3,710m) in Mustang, Nepal.",
    focusKeyword: "Muktinath overland jeep tour",
  },
  "nagarkot-sunrise-day-tour": {
    metaTitle: "Nagarkot Sunrise & Bhaktapur Day Tour | Go Nepal",
    metaDescription:
      "Catch golden Himalayan sunrise from Nagarkot ridge, then explore medieval pottery squares & temples of Bhaktapur Durbar Square in one day.",
    focusKeyword: "Nagarkot sunrise Bhaktapur tour",
  },
  "nagarkot-dhulikhel-namobuddha-tour": {
    metaTitle: "Nagarkot, Dhulikhel & Namobuddha Tour | Go Nepal",
    metaDescription:
      "Scenic cultural hill tour near Kathmandu covering Nagarkot views, Dhulikhel heritage town & peaceful Namobuddha Buddhist monastery.",
    focusKeyword: "Nagarkot Dhulikhel Namobuddha",
  },
  "nepal-heritage-and-wildlife-tour": {
    metaTitle: "Nepal Heritage, Lakes & Wildlife Tour | Go Nepal",
    metaDescription:
      "Classic Nepal tour combining Kathmandu UNESCO sites, Pokhara Phewa Lake & Sarangkot sunrise with Chitwan National Park wildlife safari.",
    focusKeyword: "Nepal heritage and wildlife tour",
  },
  "pathibhara-kanyam-bhedetar-extended-tour": {
    metaTitle: "Pathibhara, Kanyam & Bhedetar Tour (5N/6D)",
    metaDescription:
      "6-day eastern Nepal pilgrimage & hill circuit covering Pathibhara Devi Temple (3,794m), Ilam Kanyam tea gardens & Bhedetar viewpoint.",
    focusKeyword: "Pathibhara Kanyam Bhedetar tour",
  },
  "pathibhara-kanyam-ilam-tour": {
    metaTitle: "Pathibhara, Kanyam & Ilam Tour (4N/5D) | Go Nepal",
    metaDescription:
      "5-day Koshi Province journey visiting sacred Pathibhara Devi Temple in Taplejung alongside lush Kanyam & Ilam tea estates.",
    focusKeyword: "Pathibhara Kanyam Ilam tour",
  },
  "pokhara-sarangkot-day-tour": {
    metaTitle: "Pokhara & Sarangkot Sunrise Day Tour | Go Nepal",
    metaDescription:
      "Full-day Pokhara tour with Sarangkot sunrise, Phewa Lake boating, Davis Falls, Gupteshwor Cave & World Peace Pagoda sightseeing.",
    focusKeyword: "Pokhara Sarangkot day tour",
  },
  "pokhara-lakes-viewpoints-3-days": {
    metaTitle: "Pokhara Lakes & Viewpoints Tour (3 Days)",
    metaDescription:
      "Relaxed 3-day Pokhara holiday exploring Phewa & Begnas lakes, Sarangkot sunrise, Peace Pagoda, waterfalls & Annapurna vistas.",
    focusKeyword: "Pokhara 3 day tour",
  },
  "pokhara-dhorpatan-baglung-kalika-tour": {
    metaTitle: "Pokhara, Dhorpatan & Baglung Kalika (4N/5D)",
    metaDescription:
      "5-day road circuit from Pokhara to Dhorpatan Hunting Reserve valleys and sacred Baglung Kalika Temple with experienced 4WD drivers.",
    focusKeyword: "Dhorpatan Baglung Kalika tour",
  },
  "ramaroshan-lakes-meadows-tour": {
    metaTitle: "Ramaroshan Lakes & Meadows Tour | Go Nepal",
    metaDescription:
      "Explore the 12 lakes and 18 alpine meadows of Ramaroshan in Achham, Sudurpaschim Province—an untouched far-western Nepal nature escape.",
    focusKeyword: "Ramaroshan tour",
  },
  "rara-lake-by-air-tour": {
    metaTitle: "Rara Lake by Air Tour (7N/8D) | Go Nepal",
    metaDescription:
      "8-day fly-in tour to Nepal's largest alpine lake, Rara Lake (2,990m), via Nepalgunj & Talcha Airport with Murma Top panoramic hike.",
    focusKeyword: "Rara Lake tour by air",
  },
  "sailung-ridge-short-tour": {
    metaTitle: "Sailung Ridge Tour via Mude (1N/2D) | Go Nepal",
    metaDescription:
      "2-day Sailung Hill getaway from Kathmandu via Mude and Kalapani. Rolling green meadows, 100 hillocks & sweeping Langtang/Everest vistas.",
    focusKeyword: "Sailung tour",
  },
  "shey-phoksundo-lake-trek": {
    metaTitle: "Shey Phoksundo Lake Trek (9N/10D) | Go Nepal",
    metaDescription:
      "10-day Lower Dolpo trek to turquoise Shey Phoksundo Lake (3,611m) via Juphal. Explore Ringmo Village, Bon Po culture & Suligad Waterfall.",
    focusKeyword: "Shey Phoksundo Lake trek",
  },
  "shuklaphanta-wildlife-safari": {
    metaTitle: "Shuklaphanta Wildlife Safari | Go Nepal",
    metaDescription:
      "Far-western Nepal wildlife safari in Shuklaphanta National Park featuring vast grasslands, swamp deer herds, Bengal tigers & birdlife.",
    focusKeyword: "Shuklaphanta wildlife safari",
  },
  "supa-deurali-swargadwari-pilgrimage": {
    metaTitle: "Supa Deurali & Swargadwari Tour (4N/5D)",
    metaDescription:
      "5-day pilgrimage route across Lumbini Province visiting sacred Supa Deurali Temple in Arghakhanchi and hilltop Swargadwari in Pyuthan.",
    focusKeyword: "Supa Deurali Swargadwari tour",
  },
  "tansen-rani-mahal-heritage-tour": {
    metaTitle: "Tansen & Rani Mahal Heritage Tour | Go Nepal",
    metaDescription:
      "Discover historic Newari hillside town Tansen (Palpa) and the romantic riverfront Rani Mahal palace overlooking the Kali Gandaki River.",
    focusKeyword: "Tansen Rani Mahal tour",
  },
  "tibet-everest-base-camp-tour": {
    metaTitle: "Tibet Everest North Base Camp Tour | Go Nepal",
    metaDescription:
      "Overland Tibet journey to Rongbuk Monastery and Everest North Base Camp featuring dramatic north-face views, Shigatse & Lhasa highlights.",
    focusKeyword: "Tibet Everest Base Camp tour",
  },
};

const BLOG_SEO_FIXES: Record<
  string,
  { metaTitle: string; metaDescription: string; focusKeyword: string }
> = {
  "kathmandu-valley-heritage-tour-guide": {
    metaTitle: "Kathmandu Valley Heritage Guide (1–2 Days)",
    metaDescription:
      "Plan your Kathmandu Valley heritage tour across Swayambhunath, Pashupatinath, Boudhanath, Kathmandu, Patan & Bhaktapur Durbar Squares.",
    focusKeyword: "Kathmandu Valley heritage tour",
  },
  "khumbu-icefall-logistics": {
    metaTitle: "Khumbu Icefall Logistics & Route Field Notes",
    metaDescription:
      "Inside Khumbu Icefall safety, ladder rigging, morning crossing windows & acclimatization planning for Everest Base Camp & summit teams.",
    focusKeyword: "Khumbu Icefall logistics",
  },
  "langtang-valley-traverse": {
    metaTitle: "Langtang Valley Traverse: Field Guide | Go Nepal",
    metaDescription:
      "Trail notes from the Langtang Valley trek: Kyanjin Gompa, Tserko Ri views, Tamang hospitality, permits & best spring/autumn seasons.",
    focusKeyword: "Langtang Valley trek",
  },
  "makalu-base-camp-field-log": {
    metaTitle: "Makalu Base Camp Field Log & Route Notes",
    metaDescription:
      "Remote trekking notes from Makalu Barun National Park: Shipton La crossing, cloud forests, camping logistics & views of Mt. Makalu.",
    focusKeyword: "Makalu Base Camp trek",
  },
  "manaslu-circuit-notes": {
    metaTitle: "Manaslu Circuit Field Notes & Larkya La Tips",
    metaDescription:
      "Practical field notes from the Manaslu Circuit: acclimatization pacing, teahouse stops, restricted permits & crossing Larkya La (5,106m).",
    focusKeyword: "Manaslu Circuit trek",
  },
};

const REGION_SEO_FIXES: Record<
  string,
  { metaTitle: string; metaDescription: string; focusKeyword: string }
> = {
  annapurna: {
    metaTitle: "Annapurna Region Treks & Tours | Go Nepal",
    metaDescription:
      "Explore Annapurna Base Camp, Annapurna Circuit, Mardi Himal & Poon Hill treks from Pokhara with licensed local guides & custom itineraries.",
    focusKeyword: "Annapurna region treks",
  },
  everest: {
    metaTitle: "Everest Region Treks & Expeditions | Go Nepal",
    metaDescription:
      "Discover Everest Base Camp, Gokyo Lakes, Three Passes & helicopter tours in the Khumbu region with experienced Sherpa guides.",
    focusKeyword: "Everest region treks",
  },
  langtang: {
    metaTitle: "Langtang Region Treks & Short Hikes | Go Nepal",
    metaDescription:
      "Trek close to Kathmandu in Langtang Valley, Gosainkunda Lakes & Helambu. Ideal 2–10 day mountain routes with Tamang cultural stays.",
    focusKeyword: "Langtang region treks",
  },
  restricted: {
    metaTitle: "Restricted Area Treks in Nepal | Go Nepal",
    metaDescription:
      "Guided restricted-area treks in Manaslu, Upper Mustang, Tsum Valley & Lower Dolpo with official immigration permits & local leadership.",
    focusKeyword: "Nepal restricted area treks",
  },
};

const SITE_SETTING_SEO_FIX = {
  defaultMetaTitle: "Go Nepal | Treks, Tours, India, Tibet, Kailash & Hotels",
  defaultMetaDescription:
    "GoNepal Tours & Travel Pvt. Ltd. — Nepal trekking & tours across all 7 provinces, India, Tibet & Kailash packages, verified hotels, and vehicle rental.",
};

const PAGE_SEO_FIXES: Record<
  string,
  {
    metaTitle: string;
    metaDescription: string;
    ogTitle: string;
    ogDescription: string;
    metaKeywords?: string[];
  }
> = {
  "/": {
    metaTitle: "Go Nepal | Nepal Treks, Tours, India, Tibet & Kailash",
    metaDescription:
      "Verified Nepal trekking, cultural & pilgrimage tours across 7 provinces, India, Tibet & Mount Kailash packages, hotels, and private vehicle rental.",
    ogTitle: "Go Nepal | Nepal Treks, Tours, India, Tibet & Kailash",
    ogDescription:
      "Verified Nepal trekking, cultural & pilgrimage tours across 7 provinces, India, Tibet & Mount Kailash packages, hotels, and private vehicle rental.",
    metaKeywords: [
      "Go Nepal",
      "GoNepal Tours and Travel",
      "Nepal trekking",
      "Nepal tour packages",
      "India pilgrimage tours",
      "Tibet tours",
      "Kailash Mansarovar Yatra",
      "Everest Base Camp Trek",
      "Nepal hotels",
      "Nepal vehicle rental",
    ],
  },
  "/destinations": {
    metaTitle: "Nepal, India, Tibet, Kailash & Bhutan Packages | Go Nepal",
    metaDescription:
      "Browse curated trekking routes, cultural tours, pilgrimage circuits, wildlife safaris, and expeditions across Nepal, India, Tibet, Kailash & Bhutan.",
    ogTitle: "Nepal, India, Tibet, Kailash & Bhutan Packages | Go Nepal",
    ogDescription:
      "Browse curated trekking routes, cultural tours, pilgrimage circuits, wildlife safaris, and expeditions across Nepal, India, Tibet, Kailash & Bhutan.",
    metaKeywords: [
      "Nepal trekking packages",
      "Nepal tours",
      "India pilgrimage tours",
      "Tibet tours",
      "Kailash tours",
      "Bhutan trekking",
    ],
  },
  "/about": {
    metaTitle: "About Go Nepal | Licensed Travel & Trekking Agency",
    metaDescription:
      "GoNepal Tours and Travel Pvt. Ltd. — NTB, TAAN & NMA registered travel and trekking agency based in Bhaktapur, Nepal with certified local guides.",
    ogTitle: "About Go Nepal | Licensed Travel & Trekking Agency",
    ogDescription:
      "GoNepal Tours and Travel Pvt. Ltd. — NTB, TAAN & NMA registered travel and trekking agency based in Bhaktapur, Nepal with certified local guides.",
    metaKeywords: [
      "Go Nepal",
      "GoNepal Tours and Travel",
      "Nepal trekking agency",
      "Bhaktapur travel agency",
      "TAAN registered Nepal trekking",
    ],
  },
  "/contact": {
    metaTitle: "Contact Go Nepal | Custom Tour & Trek Consultation",
    metaDescription:
      "Speak directly with our Nepal travel planners in Bhaktapur for custom itineraries, permits, hotels, vehicle rentals, and real-time route support.",
    ogTitle: "Contact Go Nepal | Custom Tour & Trek Consultation",
    ogDescription:
      "Speak directly with our Nepal travel planners in Bhaktapur for custom itineraries, permits, hotels, vehicle rentals, and real-time route support.",
    metaKeywords: [
      "Contact Go Nepal",
      "Nepal travel office",
      "Custom Nepal tour quote",
      "Bhaktapur travel agency",
    ],
  },
};

async function main() {
  assertDatabaseSafety();

  let siteSettingUpdated = 0;
  let pagesUpdated = 0;
  let tripsUpdated = 0;
  let blogsUpdated = 0;
  let regionsUpdated = 0;

  const siteRes = await prisma.siteSetting.updateMany({
    where: { id: "default" },
    data: SITE_SETTING_SEO_FIX,
  });
  siteSettingUpdated += siteRes.count;

  for (const [routePath, seo] of Object.entries(PAGE_SEO_FIXES)) {
    const res = await prisma.pageSeo.updateMany({
      where: { routePath },
      data: seo,
    });
    pagesUpdated += res.count;
  }

  for (const [slug, seo] of Object.entries(TRIP_SEO_FIXES)) {
    const res = await prisma.trip.updateMany({ where: { slug }, data: seo });
    tripsUpdated += res.count;
  }

  for (const [slug, seo] of Object.entries(BLOG_SEO_FIXES)) {
    const res = await prisma.journalPost.updateMany({ where: { slug }, data: seo });
    blogsUpdated += res.count;
  }

  for (const [slug, seo] of Object.entries(REGION_SEO_FIXES)) {
    const res = await prisma.destinationRegion.updateMany({ where: { slug }, data: seo });
    regionsUpdated += res.count;
  }

  console.log(
    JSON.stringify({
      siteSettingUpdated,
      pagesUpdated,
      tripsUpdated,
      blogsUpdated,
      regionsUpdated,
    }),
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
