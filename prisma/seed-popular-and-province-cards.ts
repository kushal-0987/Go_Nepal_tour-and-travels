import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const POPULAR_TOURS = [
  {
    slug: "kathmandu-heritage-day-tour",
    popularOrder: 1,
    popularNote:
      "UNESCO Durbar Squares, Swayambhunath, Pashupatinath & Boudhanath",
  },
  {
    slug: "pokhara-sarangkot-tour",
    popularOrder: 2,
    popularNote:
      "Leading domestic leisure hub · Lakes, caves & Sarangkot sunrise",
  },
  {
    slug: "chitwan-jungle-safari",
    popularOrder: 3,
    popularNote: "272,923 visitors (FY 2025/26) · Jeep safari & Tharu heritage",
  },
  {
    slug: "lumbini-buddhist-circuit-tour",
    popularOrder: 4,
    popularNote: "1.1M+ visits (2025) · UNESCO birthplace of Lord Buddha",
  },
  {
    slug: "muktinath-via-jomsom-overland-tour",
    popularOrder: 5,
    popularNote: "Top ACAP destination · Hindu & Buddhist Mustang pilgrimage",
  },
  {
    slug: "janakpur-mithila-heritage-pilgrimage",
    popularOrder: 6,
    popularNote: "Key NTB destination · Janaki Mandir & Mithila culture",
  },
  {
    slug: "nepal-heritage-and-wildlife-tour",
    popularOrder: 7,
    popularNote: "Flagship combined circuit · Kathmandu, Pokhara & Chitwan",
  },
];

const POPULAR_TREKS = [
  {
    slug: "everest-base-camp-trek",
    popularOrder: 1,
    popularTier: "classic",
    popularNote: "47,524 foreign visitors (Sagarmatha NP, 2025) · Khumbu classic",
  },
  {
    slug: "annapurna-base-camp-trek",
    popularOrder: 2,
    popularTier: "classic",
    popularNote: "508,476 ACAP visitors (FY 2025/26) · Annapurna Sanctuary",
  },
  {
    slug: "annapurna-circuit-trek",
    popularOrder: 3,
    popularTier: "classic",
    popularNote: "Iconic high-pass circuit across Thorong La to Muktinath",
  },
  {
    slug: "ghorepani-poon-hill-trek",
    popularOrder: 4,
    popularTier: "classic",
    popularNote: "Best first-time Annapurna sunrise viewpoint trek",
  },
  {
    slug: "mardi-himal-trek",
    popularOrder: 5,
    popularTier: "accessible",
    popularNote: "Shorter high-ridge route beneath Machhapuchhre",
  },
  {
    slug: "langtang-valley-trek",
    popularOrder: 6,
    popularTier: "accessible",
    popularNote:
      "10,637 foreign visitors (2025) · Closest Himalayan valley to Kathmandu",
  },
  {
    slug: "gokyo-valley-trek",
    popularOrder: 7,
    popularTier: "specialist",
    popularNote: "Glacial turquoise lakes & Gokyo Ri panorama (Khumbu)",
  },
  {
    slug: "manaslu-circuit-trek",
    popularOrder: 8,
    popularTier: "specialist",
    popularNote: "Remote restricted-area circuit over Larkya La Pass",
  },
  {
    slug: "upper-mustang-trek",
    popularOrder: 9,
    popularTier: "specialist",
    popularNote: "Trans-Himalayan walled kingdom of Lo Manthang",
  },
];

const REGIONAL_FAVOURITES = [
  {
    slug: "ghandruk-sikles-gurung-villages-tour",
    popularOrder: 1,
    popularNote: "Gurung heritage villages · 3N / 4D",
  },
  {
    slug: "ghandruk-sikles-khumai-danda-combined-draft",
    popularOrder: 2,
    popularNote: "Combined Kaski ridge route · 4N / 5D",
  },
  {
    slug: "aama-yangri-helambu-short-trek",
    popularOrder: 3,
    popularNote: "Short Helambu ridge escape · 1N / 2D",
  },
  {
    slug: "sailung-ridge-short-tour",
    popularOrder: 4,
    popularNote: "Weekend hundred-hill ridge · 1N / 2D",
  },
  {
    slug: "rara-lake-by-air-tour",
    popularOrder: 5,
    popularNote: "Remote alpine lake by air · 7N / 8D",
  },
  {
    slug: "badimalika-pilgrimage-trek",
    popularOrder: 6,
    popularNote: "Far-west camping pilgrimage · 6N / 7D",
  },
  {
    slug: "ilam-kanyam-fikkal-antu-danda-tour",
    popularOrder: 7,
    popularNote: "Eastern tea hills & sunrise · 3N / 4D",
  },
  {
    slug: "kalinchowk-dolakha-bhimsen-tour",
    popularOrder: 8,
    popularNote: "Seasonal winter favourite · 1N / 2D",
  },
];

const PRIORITY_TOUR_SLUGS = [
  "kalinchowk-dolakha-bhimsen-tour",
  "sailung-ridge-short-tour",
  "aama-yangri-helambu-short-trek",
  "chitwan-lumbini-combined-circuit",
  "pathibhara-kanyam-ilam-tour",
  "pathibhara-kanyam-bhedetar-extended-tour",
  "supa-deurali-swargadwari-pilgrimage",
  "badimalika-pilgrimage-trek",
  "rara-lake-by-air-tour",
  "manakamana-chhabdi-barahi-pilgrimage",
  "pokhara-dhorpatan-baglung-kalika-tour",
  "ghandruk-sikles-gurung-villages-tour",
  "ghandruk-sikles-khumai-danda-combined-draft",
];

const PROVINCE_CARDS: Record<
  string,
  { cardTagline: string; toursCoverImage: string; treksCoverImage: string }
> = {
  gandaki: {
    cardTagline: "Majestic mountains, scenic lakes and unforgettable trails.",
    toursCoverImage: "/assets/pokhara-phewa-upright.jpg",
    treksCoverImage: "/assets/annapurna_abc.jpg",
  },
  koshi: {
    cardTagline: "Explore the eastern hills and iconic landscapes.",
    toursCoverImage: "/images/provinces/koshi-kanyam-tea.jpg",
    treksCoverImage: "/images/trips/peak.jpg",
  },
  bagmati: {
    cardTagline: "From Kathmandu’s heritage to Himalayan foothills.",
    toursCoverImage: "/assets/tour-ktm-valley-heritage.jpg",
    treksCoverImage: "/assets/trek-langtang.jpg",
  },
  lumbini: {
    cardTagline: "Walk through the birthplace of Lord Buddha.",
    toursCoverImage: "/images/provinces/lumbini-maya-devi.jpg",
    treksCoverImage: "/images/provinces/lumbini-swargadwari.jpg",
  },
  sudurpashchim: {
    cardTagline: "Untouched beauty in Nepal’s far west.",
    toursCoverImage: "/images/provinces/sudurpashchim-shuklaphanta.jpg",
    treksCoverImage: "/images/provinces/sudurpashchim-badimalika.jpg",
  },
  madhesh: {
    cardTagline: "Flatlands, culture and warm hospitality.",
    toursCoverImage: "/images/provinces/madhesh-janaki-mandir.jpg",
    treksCoverImage: "/images/trips/foothills.jpg",
  },
  karnali: {
    cardTagline: "Remote trails and untouched wilderness.",
    toursCoverImage: "/images/provinces/karnali-rara-lake.jpg",
    treksCoverImage: "/images/provinces/shey-phoksundo-lake.jpg",
  },
};

async function main() {
  let toursUpdated = 0;
  for (const item of POPULAR_TOURS) {
    const res = await prisma.trip.updateMany({
      where: { slug: item.slug },
      data: {
        isPopular: true,
        popularGroup: "popular_tour",
        popularTier: null,
        popularOrder: item.popularOrder,
        popularNote: item.popularNote,
      },
    });
    toursUpdated += res.count;
  }

  let treksUpdated = 0;
  for (const item of POPULAR_TREKS) {
    const res = await prisma.trip.updateMany({
      where: { slug: item.slug },
      data: {
        isPopular: true,
        popularGroup: "popular_trek",
        popularTier: item.popularTier,
        popularOrder: item.popularOrder,
        popularNote: item.popularNote,
      },
    });
    treksUpdated += res.count;
  }

  let regionalUpdated = 0;
  for (const item of REGIONAL_FAVOURITES) {
    const res = await prisma.trip.updateMany({
      where: { slug: item.slug },
      data: {
        isPopular: true,
        popularGroup: "regional_favourite",
        popularTier: null,
        popularOrder: item.popularOrder,
        popularNote: item.popularNote,
      },
    });
    regionalUpdated += res.count;
  }

  const priorityRes = await prisma.trip.updateMany({
    where: { slug: { in: PRIORITY_TOUR_SLUGS } },
    data: { isPriorityTour: true },
  });

  let provincesUpdated = 0;
  for (const [slug, card] of Object.entries(PROVINCE_CARDS)) {
    const res = await prisma.province.updateMany({
      where: { slug },
      data: {
        cardTagline: card.cardTagline,
        toursCoverImage: card.toursCoverImage,
        treksCoverImage: card.treksCoverImage,
      },
    });
    provincesUpdated += res.count;
  }

  console.log(
    JSON.stringify({
      toursUpdated,
      treksUpdated,
      regionalUpdated,
      priorityToursUpdated: priorityRes.count,
      provincesUpdated,
    }),
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
