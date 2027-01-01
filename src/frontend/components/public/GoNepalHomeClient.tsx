"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import "@/frontend/styles/go-nepal.css";
import type {
  DestinationRegionDTO,
  JournalPostDTO,
  SiteSettingDTO,
  TripDTO,
} from "@/backend/lib/types";
import type { ProvinceDiscoveryItemDTO } from "@/backend/lib/provinces";
import type { PopularDiscoveryPayload } from "@/backend/lib/popular";
import type { HotelNavCountry } from "@/backend/lib/hotels/queries";
import LanguageSwitcher from "@/frontend/components/public/LanguageSwitcher";
import type { CollectionNavItemDTO } from "@/backend/lib/collections";
import ExploreByProvincePanel from "@/frontend/components/public/ExploreByProvincePanel";
import ProvinceStepExplorer from "@/frontend/components/public/ProvinceStepExplorer";

interface HomeTrekCard {
  slug: string;
  regionKey: string;
  regionLabel: string;
  name: string;
  desc: string;
  image: string;
  badgePrimary: string;
  badgeGrade: string;
  daysLabel: string;
  altitudeLabel: string;
  gradeLabel: string;
  priceUsd: number;
}

const POPULAR_TOURS_NEPAL: HomeTrekCard[] = [
  {
    slug: "nepal-heritage-and-wildlife-tour",
    regionKey: "tours",
    regionLabel: "Kathmandu, Pokhara & Chitwan • 7 Days",
    name: "Nepal Heritage & Lakes Tour",
    desc: "Experience ancient UNESCO temples, serene Phewa Lake reflections in Pokhara, and jungle safari wildlife in Chitwan.",
    image: "/assets/tour-heritage-lakes.jpg",
    badgePrimary: "Best Seller",
    badgeGrade: "Easy",
    daysLabel: "7 Days",
    altitudeLabel: "1,600 m",
    gradeLabel: "Easy",
    priceUsd: 780,
  },
  {
    slug: "pokhara-sarangkot-tour",
    regionKey: "tours",
    regionLabel: "Phewa Lake & Sunrise • 4 Days",
    name: "Pokhara & Sarangkot Tour",
    desc: "Golden Annapurna sunrise from Sarangkot, boating on Phewa Lake, World Peace Pagoda, and lakeside mountain relaxation.",
    image: "/assets/pokhara-phewa-upright.jpg",
    badgePrimary: "Scenic Getaway",
    badgeGrade: "Easy",
    daysLabel: "4 Days",
    altitudeLabel: "1,600 m",
    gradeLabel: "Easy",
    priceUsd: 420,
  },
  {
    slug: "bardia-wildlife-safari",
    regionKey: "safari",
    regionLabel: "Bardiya National Park • 5 Days",
    name: "Bardiya Tiger Safari",
    desc: "Track Royal Bengal tigers, one-horned rhinos, and wild elephants on guided walking safaris and Karnali River rafting.",
    image: "/assets/tour-bardiya-safari.jpg",
    badgePrimary: "Wildlife Safari",
    badgeGrade: "Easy",
    daysLabel: "5 Days",
    altitudeLabel: "140 m",
    gradeLabel: "Easy",
    priceUsd: 590,
  },
  {
    slug: "everest-base-camp-helicopter-tour",
    regionKey: "helicopter",
    regionLabel: "Kala Patthar Landing • 1 Day",
    name: "Everest Base Camp Helicopter Tour",
    desc: "Fly directly from Kathmandu over Khumbu Valley with a scenic landing at Kala Patthar and breakfast overlooking Mount Everest.",
    image: "/assets/tour-ebc-heli.jpg",
    badgePrimary: "Luxury Day Tour",
    badgeGrade: "Easy",
    daysLabel: "1 Day",
    altitudeLabel: "5,545 m",
    gradeLabel: "Easy",
    priceUsd: 1150,
  },
  {
    slug: "kathmandu-heritage-day-tour",
    regionKey: "day",
    regionLabel: "4 UNESCO Sites • 1 Day",
    name: "Kathmandu Heritage Day Tour",
    desc: "Private guided full-day exploration of Swayambhunath, Pashupatinath, Boudhanath Stupa, and Kathmandu Durbar Square.",
    image: "/assets/tour-ktm-heritage-day.jpg",
    badgePrimary: "1-Day Classic",
    badgeGrade: "Easy",
    daysLabel: "1 Day",
    altitudeLabel: "1,400 m",
    gradeLabel: "Easy",
    priceUsd: 95,
  },
  {
    slug: "kathmandu-valley-heritage-tour",
    regionKey: "tours",
    regionLabel: "Kathmandu Valley • 4 Days",
    name: "Kathmandu Valley Heritage Tour",
    desc: "Uncover living Newari architecture, Patan & Bhaktapur royal courtyards, ancient stupas, and Nagarkot Himalayan sunrise.",
    image: "/assets/tour-ktm-valley-heritage.jpg",
    badgePrimary: "Cultural Heritage",
    badgeGrade: "Easy",
    daysLabel: "4 Days",
    altitudeLabel: "2,175 m",
    gradeLabel: "Easy",
    priceUsd: 390,
  },
];

const CORE_HOME_TREKS: HomeTrekCard[] = [
  {
    slug: "everest-base-camp-trek",
    regionKey: "everest",
    regionLabel: "Everest / Khumbu • Nepal",
    name: "Everest Base Camp Trek",
    desc: "Fly to Lukla, acclimatize in Namche Bazaar, visit Tengboche Monastery, and stand beneath Everest at Kala Patthar.",
    image: "/assets/everest_ebc.jpg",
    badgePrimary: "Best Seller",
    badgeGrade: "Challenging",
    daysLabel: "14 Days",
    altitudeLabel: "5,545 m",
    gradeLabel: "Moderate+",
    priceUsd: 1450,
  },
  {
    slug: "annapurna-base-camp-trek",
    regionKey: "annapurna",
    regionLabel: "Annapurna Region • Nepal",
    name: "Annapurna Base Camp (ABC)",
    desc: "Walk through rhododendron forests, Gurung villages, and Jhinu hot springs into a 360° amphitheater of 8,000m peaks.",
    image: "/assets/annapurna_abc.jpg",
    badgePrimary: "Classic Route",
    badgeGrade: "Moderate",
    daysLabel: "11 Days",
    altitudeLabel: "4,130 m",
    gradeLabel: "Moderate",
    priceUsd: 1180,
  },
  {
    slug: "manaslu-circuit-trek",
    regionKey: "manaslu",
    regionLabel: "Manaslu Region • Nepal",
    name: "Manaslu Circuit & Larkya La",
    desc: "Remote Tibetan-border trails, suspension bridges over the Budhi Gandaki, and the dramatic 5,106m Larkya La Pass.",
    image: "/assets/manaslu.jpg",
    badgePrimary: "Restricted Permit",
    badgeGrade: "Challenging",
    daysLabel: "15 Days",
    altitudeLabel: "5,106 m",
    gradeLabel: "Challenging",
    priceUsd: 1590,
  },
  {
    slug: "langtang-valley-trek",
    regionKey: "langtang",
    regionLabel: "Langtang Region • Nepal",
    name: "Langtang Valley & Kyanjin",
    desc: "Explore Tamang culture, yak cheese dairies at Kyanjin Gompa, and panoramic glacier vistas just north of Kathmandu.",
    image: "/assets/trek-langtang.jpg",
    badgePrimary: "Near Kathmandu",
    badgeGrade: "Moderate",
    daysLabel: "9 Days",
    altitudeLabel: "4,984 m",
    gradeLabel: "Moderate",
    priceUsd: 980,
  },
  {
    slug: "ghorepani-poon-hill-trek",
    regionKey: "annapurna",
    regionLabel: "Annapurna Foothills • Nepal",
    name: "Ghorepani Poon Hill Sunrise",
    desc: "Ideal for first-time Himalayan trekkers: golden sunrise over Dhaulagiri and Annapurna I from 3,210m Poon Hill.",
    image: "/assets/trek-annapurna.jpg",
    badgePrimary: "Short & Scenic",
    badgeGrade: "Easy–Mod",
    daysLabel: "5 Days",
    altitudeLabel: "3,210 m",
    gradeLabel: "Easy–Mod",
    priceUsd: 640,
  },
  {
    slug: "upper-mustang-trek",
    regionKey: "mustang",
    regionLabel: "Upper Mustang • Nepal",
    name: "Upper Mustang & Lo Manthang",
    desc: "Journey through rain-shadow canyons, sky caves, and centuries-old walled Tibetan Buddhist monasteries.",
    image: "/assets/luxury-mustang.jpg",
    badgePrimary: "Monsoon-Friendly",
    badgeGrade: "Moderate",
    daysLabel: "14 Days",
    altitudeLabel: "3,840 m",
    gradeLabel: "Moderate",
    priceUsd: 2150,
  },
];

const HERO_STORIES = [
  {
    kicker: "POKHARA VALLEY • 4 DAYS • PHEWA LAKE & SUNRISE",
    titleHtml: "Pokhara &amp;<br />Sarangkot Tour.",
    cta: "Explore Pokhara Tour",
    href: "/destinations/pokhara-sarangkot-tour",
    slideImg: "/assets/pokhara-phewa-upright.jpg",
    thumbImg: "/assets/pokhara-phewa-upright.jpg",
    label: "Pokhara & Sarangkot Tour",
    num: "01",
  },
  {
    kicker: "ANNAPURNA SANCTUARY • 11 DAYS • 4,130M",
    titleHtml: "Annapurna<br />Base Camp.",
    cta: "Explore Annapurna Trek",
    href: "/destinations/annapurna-base-camp-trek",
    slideImg: "/assets/hero-slide-2.jpg",
    thumbImg: "/assets/hero-thumb-2.jpg",
    label: "Annapurna Base Camp",
    num: "02",
  },
  {
    kicker: "PRIVATE 4WD • SUVS • VANS • TOURIST BUSES",
    titleHtml: "Vehicle Rental<br />in Nepal.",
    cta: "Explore Vehicle Fleet",
    href: "/vehicle-rental",
    slideImg: "/assets/vehicle-rental-hero-hd.jpg",
    thumbImg: "/assets/vehicle-rental-hero-hd.jpg",
    label: "Vehicle Rental",
    num: "03",
  },
];

const HELI_ITEMS = [
  {
    tag: "Heli Comfort",
    title: "EBC Heli Return",
    price: "From $2,650",
    image: "/assets/heli-everest.jpg",
    modalLabel: "EBC Trek with Heli Return",
    lightboxTitle: "EBC Trek with Heli Return",
    lightboxSub: "11 Days • Fly over Khumbu Icefall back to Kathmandu",
  },
  {
    tag: "Luxury Lodge",
    title: "Luxury Everest Lodge",
    price: "From $3,290",
    image: "/assets/luxury-everest.jpg",
    modalLabel: "Luxury Everest Lodge Trek",
    lightboxTitle: "Luxury Everest Lodge Trek",
    lightboxSub: "12 Days • Heated En-Suite Mountain Lodges",
  },
  {
    tag: "Luxury • Heli",
    title: "Annapurna Luxury",
    price: "From $2,890",
    image: "/assets/annapurna-luxury-resort.jpg",
    modalLabel: "Annapurna Luxury & Heli",
    lightboxTitle: "Annapurna Luxury & Heli",
    lightboxSub: "9 Days • Luxury Mountain Resort & Private Transfers",
  },
  {
    tag: "Private Group",
    title: "Manaslu Private",
    price: "From $2,490",
    image: "/assets/manaslu-private.jpg",
    modalLabel: "Manaslu Private Group Expedition",
    lightboxTitle: "Manaslu Private Group",
    lightboxSub: "14 Days • Dedicated Guide & Custom Pacing",
  },
  {
    tag: "VIP Private",
    title: "Mustang VIP",
    price: "From $3,450",
    image: "/assets/mustang-vip.jpg",
    modalLabel: "Upper Mustang VIP & Heli",
    lightboxTitle: "Mustang & Himalayan VIP",
    lightboxSub: "12 Days • Private 4WD, Lodges & Scenic Flight",
  },
];

const DEFAULT_BLOG_CARDS = [
  {
    slug: "khumbu-icefall-logistics",
    tag: "Everest",
    meta: "Nov 2026 • 6 min read",
    title: "Landing in Lukla & 14 Days to Everest Base Camp",
    excerpt:
      "Acclimatization notes from Namche Bazaar, Tengboche Monastery, and reaching 5,545m safely.",
    author: "By Emily R.",
    image: "/assets/lukla-airport.jpg",
  },
  {
    slug: "langtang-valley-traverse",
    tag: "Annapurna",
    meta: "Oct 2026 • 5 min read",
    title: "Annapurna Sanctuary: Rhododendron Valleys to 4,130m",
    excerpt:
      "Gurung village hospitality, Jhinu hot springs, and a 360° amphitheater of snow peaks.",
    author: "By James L.",
    image: "/assets/trek-annapurna.jpg",
  },
  {
    slug: "manaslu-circuit-notes",
    tag: "Manaslu",
    meta: "Oct 2026 • 7 min read",
    title: "Crossing Larkya La (5,106m) on the Manaslu Circuit",
    excerpt:
      "Remote Tibetan-border trails, suspension bridges, and slow acclimatization tips.",
    author: "By Sarah K.",
    image: "/assets/trek-manaslu.jpg",
  },
  {
    slug: "high-altitude-layering-guide",
    tag: "Trail & Gear",
    meta: "Sep 2026 • 4 min read",
    title: "Essential Packing & Layering Guide for High Passes",
    excerpt:
      "What Go Nepal provides vs. what to pack in your daypack for spring and autumn treks.",
    author: "By Daniel M.",
    image: "/assets/trek-langtang.jpg",
  },
];

type DestinationSubItem = {
  title: string;
  subtitle: string;
  href: string;
};

type DestinationCategoryGroup = {
  key: string;
  label: string;
  eyebrow: string;
  viewAllHref: string;
  items: DestinationSubItem[];
};

const DESTINATION_MENU: DestinationCategoryGroup[] = [
  {
    key: "trekking",
    label: "Nepal Trekking",
    eyebrow: "TREKKING REGIONS",
    viewAllHref: "/destinations/category/trekking",
    items: [
      {
        title: "Everest Region",
        subtitle: "Khumbu · 5,545m",
        href: "/destinations/region/everest",
      },
      {
        title: "Annapurna Region",
        subtitle: "Sanctuary & Circuit · 4,130m",
        href: "/destinations/region/annapurna",
      },
      {
        title: "Langtang Region",
        subtitle: "Rasuwa Valley · 4,984m",
        href: "/destinations/region/langtang",
      },
      {
        title: "Manaslu Region",
        subtitle: "Larkya La Pass · 5,106m",
        href: "/destinations/manaslu-circuit-trek",
      },
      {
        title: "Mustang & Dolpo",
        subtitle: "Rain-Shadow North · 3,840m",
        href: "/destinations/upper-mustang-trek",
      },
    ],
  },
  {
    key: "tour",
    label: "Nepal Tour",
    eyebrow: "NEPAL TOURS & SAFARIS",
    viewAllHref: "/destinations/category/tours",
    items: [
      {
        title: "Nepal Heritage & Lakes Tour",
        subtitle: "Kathmandu, Pokhara & Chitwan · 7 Days",
        href: "/destinations/nepal-heritage-and-wildlife-tour",
      },
      {
        title: "Pokhara & Sarangkot Tour",
        subtitle: "Phewa Lake & Sunrise · 4 Days",
        href: "/destinations/pokhara-sarangkot-tour",
      },
      {
        title: "Bardiya Tiger Safari",
        subtitle: "Bardiya National Park · 5 Days",
        href: "/destinations/bardia-wildlife-safari",
      },
      {
        title: "Everest Base Camp Helicopter Tour",
        subtitle: "Kala Patthar Landing · 1 Day",
        href: "/destinations/everest-base-camp-helicopter-tour",
      },
      {
        title: "Kathmandu Heritage Day Tour",
        subtitle: "4 UNESCO Sites · 1 Day",
        href: "/destinations/kathmandu-heritage-day-tour",
      },
      {
        title: "Kathmandu Valley Heritage Tour",
        subtitle: "Patan, Bhaktapur & Nagarkot · 3 Days",
        href: "/destinations/kathmandu-valley-heritage-tour",
      },
    ],
  },
  {
    key: "expedition",
    label: "Nepal Expedition",
    eyebrow: "HIMALAYAN EXPEDITIONS",
    viewAllHref: "/destinations/category/peak-climbing",
    items: [
      {
        title: "Ama Dablam Expedition",
        subtitle: "Khumbu · 6,812m · 29 Days",
        href: "/destinations/ama-dablam-expedition",
      },
      {
        title: "Manaslu Expedition",
        subtitle: "Gorkha · 8,163m · 35 Days",
        href: "/destinations/manaslu-expedition",
      },
      {
        title: "Everest Expedition (South Col)",
        subtitle: "Khumbu · 8,849m · 60 Days",
        href: "/destinations/everest-expedition",
      },
      {
        title: "Himlung Himal Expedition",
        subtitle: "Nar Phu · 7,126m · 26 Days",
        href: "/destinations/himlung-himal-expedition",
      },
      {
        title: "Baruntse Expedition",
        subtitle: "Hinku & Hongu · 7,129m · 32 Days",
        href: "/destinations/baruntse-expedition",
      },
    ],
  },
  {
    key: "peak-climbing",
    label: "Nepal Peak Climbing",
    eyebrow: "6,000M+ PEAK CLIMBING",
    viewAllHref: "/destinations/category/peak-climbing",
    items: [
      {
        title: "Island Peak Climbing",
        subtitle: "Everest Region · 18 Days · 6,189m",
        href: "/destinations/island-peak-climbing",
      },
      {
        title: "Mera Peak Climbing",
        subtitle: "Everest Region · 17 Days · 6,476m",
        href: "/destinations/mera-peak-climbing",
      },
      {
        title: "Lobuche East Peak Climbing",
        subtitle: "Everest Region · 18 Days · 6,119m",
        href: "/destinations/lobuche-east-peak-climbing",
      },
      {
        title: "Pisang Peak Climbing",
        subtitle: "Annapurna Region · 16 Days · 6,091m",
        href: "/destinations/pisang-peak-climbing",
      },
      {
        title: "Chulu West Peak Climbing",
        subtitle: "Manang · 18 Days · 6,419m",
        href: "/destinations/chulu-west-peak-climbing",
      },
    ],
  },
  {
    key: "kailash",
    label: "Kailash Mansarovar",
    eyebrow: "KAILASH MANSAROVAR YATRA 2027",
    viewAllHref: "/destinations/category/tours",
    items: [
      {
        title: "KKR — Overland via Kodari",
        subtitle: "From Kathmandu · 13 Days · Overland",
        href: "/destinations/kailash-mansarovar-yatra/kkr-overland-via-kodari",
      },
      {
        title: "KHK — Helicopter via Humla",
        subtitle: "From Kathmandu · 12 Days · Simikot–Hilsa Heli",
        href: "/destinations/kailash-mansarovar-yatra/khk-helicopter-via-humla",
      },
      {
        title: "LKH — Helicopter from Lucknow",
        subtitle: "From Lucknow · 10 Days · Simikot–Hilsa Heli",
        href: "/destinations/kailash-mansarovar-yatra/lkh-helicopter-from-lucknow",
      },
      {
        title: "LKJ — Jeep Journey via Humla",
        subtitle: "From Lucknow · 11 Days · Simikot–Hilsa Jeep",
        href: "/destinations/kailash-mansarovar-yatra/lkj-jeep-via-humla",
      },
    ],
  },
];

type MegaTrekItem = {
  title: string;
  days: string;
  altitude: string;
  image: string;
  href: string;
  badge?: string;
};

type MegaRegionConfig = {
  key: string;
  label: string;
  thumb: string;
  popular: MegaTrekItem[];
  otherRoutes: MegaTrekItem[];
  featured: {
    title: string;
    days: string;
    altitude: string;
    blurb: string;
    image: string;
    href: string;
  };
};

const TREKS_MEGA_REGIONS: MegaRegionConfig[] = [
  {
    key: "everest",
    label: "Everest Region",
    thumb: "/assets/everest_ebc.jpg",
    popular: [
      {
        title: "Everest Base Camp",
        days: "14 days",
        altitude: "5,364 m",
        badge: "Classic",
        image: "/assets/everest_ebc.jpg",
        href: "/destinations/everest-base-camp-trek",
      },
      {
        title: "Annapurna Circuit",
        days: "15 days",
        altitude: "5,416 m",
        badge: "Most Popular",
        image: "/assets/trek-annapurna.jpg",
        href: "/destinations/annapurna-circuit-trek",
      },
      {
        title: "Mardi Himal Trek",
        days: "7 days",
        altitude: "4,500 m",
        badge: "Scenic",
        image: "/assets/annapurna_abc_hero.jpg",
        href: "/destinations/mardi-himal-trek",
      },
    ],
    otherRoutes: [
      {
        title: "Annapurna Base Camp",
        days: "13 days",
        altitude: "4,130 m",
        image: "/assets/annapurna_abc.jpg",
        href: "/destinations/annapurna-base-camp-trek",
      },
      {
        title: "Manaslu Circuit Trek",
        days: "15 days",
        altitude: "5,106 m",
        image: "/assets/manaslu.jpg",
        href: "/destinations/manaslu-circuit-trek",
      },
      {
        title: "Langtang Valley Trek",
        days: "8 days",
        altitude: "4,984 m",
        image: "/assets/langtang.jpg",
        href: "/destinations/langtang-valley-trek",
      },
      {
        title: "Gokyo Valley Trekking",
        days: "13 days",
        altitude: "5,357 m",
        image: "/images/trips/gokyo.jpg",
        href: "/destinations/gokyo-valley-trek",
      },
      {
        title: "EBC Helicopter Return",
        days: "10 days",
        altitude: "5,545 m",
        image: "/assets/heli-everest.jpg",
        href: "/destinations/everest-base-camp-trek-helicopter-return",
      },
      {
        title: "Everest Three Passes",
        days: "19 days",
        altitude: "5,535 m",
        image: "/assets/hero-everest.jpg",
        href: "/destinations/everest-three-high-passes-trek",
      },
    ],
    featured: {
      title: "Annapurna Base Camp",
      days: "13 days",
      altitude: "4,130 m",
      blurb: "Experience the heart of the Annapurna Himalayas.",
      image: "/assets/hero-slide-2.jpg",
      href: "/destinations/annapurna-base-camp-trek",
    },
  },
  {
    key: "annapurna",
    label: "Annapurna Region",
    thumb: "/assets/annapurna_abc.jpg",
    popular: [
      {
        title: "Annapurna Base Camp",
        days: "11 days",
        altitude: "4,130 m",
        badge: "Classic",
        image: "/assets/annapurna_abc.jpg",
        href: "/destinations/annapurna-base-camp-trek",
      },
      {
        title: "Annapurna Circuit",
        days: "15 days",
        altitude: "5,416 m",
        badge: "Most Popular",
        image: "/assets/trek-annapurna.jpg",
        href: "/destinations/annapurna-circuit-trek",
      },
      {
        title: "Mardi Himal Trek",
        days: "7 days",
        altitude: "4,500 m",
        badge: "Scenic",
        image: "/assets/annapurna_abc_hero.jpg",
        href: "/destinations/mardi-himal-trek",
      },
    ],
    otherRoutes: [
      {
        title: "Ghorepani Poon Hill",
        days: "5 days",
        altitude: "3,210 m",
        image: "/images/trips/annapurna.jpg",
        href: "/destinations/ghorepani-poon-hill-trek",
      },
      {
        title: "Tilicho Lake Trek",
        days: "16 days",
        altitude: "4,919 m",
        image: "/images/trips/gokyo.jpg",
        href: "/destinations/tilicho-lake-trek",
      },
      {
        title: "Upper Mustang Trek",
        days: "14 days",
        altitude: "3,840 m",
        image: "/assets/mustang-vip.jpg",
        href: "/destinations/upper-mustang-trek",
      },
      {
        title: "Jomsom Muktinath Trek",
        days: "10 days",
        altitude: "3,800 m",
        image: "/images/trips/mustang.jpg",
        href: "/destinations/jomsom-muktinath-trek",
      },
      {
        title: "Mesokanto Pass Trek",
        days: "14 days",
        altitude: "5,121 m",
        image: "/assets/trek-annapurna.jpg",
        href: "/destinations/mesokanto-pass-trek",
      },
      {
        title: "Australian Camp Trek",
        days: "3 days",
        altitude: "2,060 m",
        image: "/assets/tour-heritage-lakes.jpg",
        href: "/destinations/australian-camp-trek",
      },
    ],
    featured: {
      title: "Annapurna Base Camp",
      days: "11 days",
      altitude: "4,130 m",
      blurb: "Walk through rhododendron forests into a 360° amphitheater of 8,000m peaks.",
      image: "/assets/annapurna_abc.jpg",
      href: "/destinations/annapurna-base-camp-trek",
    },
  },
  {
    key: "langtang",
    label: "Langtang Region",
    thumb: "/assets/langtang.jpg",
    popular: [
      {
        title: "Langtang Valley Trek",
        days: "8 days",
        altitude: "4,984 m",
        badge: "Near Kathmandu",
        image: "/assets/langtang.jpg",
        href: "/destinations/langtang-valley-trek",
      },
      {
        title: "Gosainkunda Heli Tour",
        days: "1 day",
        altitude: "4,380 m",
        badge: "Sacred Lakes",
        image: "/images/trips/gosainkunda.jpg",
        href: "/destinations/gosainkunda-helicopter-tour",
      },
      {
        title: "Ganesh Himal Trek",
        days: "12 days",
        altitude: "4,050 m",
        badge: "Off-Beaten",
        image: "/assets/trek-langtang.jpg",
        href: "/destinations/ganesh-himal-trek",
      },
    ],
    otherRoutes: [
      {
        title: "Chisapani Nagarkot",
        days: "4 days",
        altitude: "2,175 m",
        image: "/assets/tour-heritage-lakes.jpg",
        href: "/destinations/chisapani-nagarkot-trek",
      },
      {
        title: "Everest View Trek",
        days: "6 days",
        altitude: "3,880 m",
        image: "/assets/everest_ebc.jpg",
        href: "/destinations/everest-view-trek",
      },
      {
        title: "Gokyo Lakes Trek",
        days: "13 days",
        altitude: "5,357 m",
        image: "/images/trips/gokyo.jpg",
        href: "/destinations/gokyo-valley-trek",
      },
      {
        title: "Manaslu Circuit Trek",
        days: "15 days",
        altitude: "5,106 m",
        image: "/assets/manaslu.jpg",
        href: "/destinations/manaslu-circuit-trek",
      },
      {
        title: "Tsum Valley Trek",
        days: "14 days",
        altitude: "3,700 m",
        image: "/assets/manaslu-private.jpg",
        href: "/destinations/tsum-valley-trek",
      },
      {
        title: "Kathmandu Heritage Tour",
        days: "3 days",
        altitude: "1,400 m",
        image: "/assets/tour-ktm-valley-heritage.jpg",
        href: "/destinations/kathmandu-valley-heritage-tour",
      },
    ],
    featured: {
      title: "Langtang Valley Trek",
      days: "8 days",
      altitude: "4,984 m",
      blurb: "Alpine yak pastures, Tamang villages, and Kyanjin Ri views north of Kathmandu.",
      image: "/assets/langtang.jpg",
      href: "/destinations/langtang-valley-trek",
    },
  },
  {
    key: "manaslu",
    label: "Manaslu Region",
    thumb: "/assets/manaslu.jpg",
    popular: [
      {
        title: "Manaslu Circuit Trek",
        days: "15 days",
        altitude: "5,106 m",
        badge: "Restricted Permit",
        image: "/assets/manaslu.jpg",
        href: "/destinations/manaslu-circuit-trek",
      },
      {
        title: "Tsum Valley Trek",
        days: "14 days",
        altitude: "3,700 m",
        badge: "Sacred Valley",
        image: "/assets/manaslu-private.jpg",
        href: "/destinations/tsum-valley-trek",
      },
      {
        title: "Upper Mustang Trek",
        days: "14 days",
        altitude: "3,840 m",
        badge: "Rain-Shadow",
        image: "/assets/mustang-vip.jpg",
        href: "/destinations/upper-mustang-trek",
      },
    ],
    otherRoutes: [
      {
        title: "Kanchenjunga Base Camp",
        days: "22 days",
        altitude: "5,143 m",
        image: "/images/trips/kanchenjunga.jpg",
        href: "/destinations/kanchenjunga-base-camp-trek",
      },
      {
        title: "Everest Three Passes",
        days: "19 days",
        altitude: "5,535 m",
        image: "/images/trips/gokyo.jpg",
        href: "/destinations/everest-three-high-passes-trek",
      },
      {
        title: "Annapurna Circuit",
        days: "15 days",
        altitude: "5,416 m",
        image: "/assets/trek-annapurna.jpg",
        href: "/destinations/annapurna-circuit-trek",
      },
      {
        title: "Langtang Valley Trek",
        days: "8 days",
        altitude: "4,984 m",
        image: "/assets/langtang.jpg",
        href: "/destinations/langtang-valley-trek",
      },
      {
        title: "Everest Base Camp",
        days: "14 days",
        altitude: "5,545 m",
        image: "/assets/everest_ebc.jpg",
        href: "/destinations/everest-base-camp-trek",
      },
      {
        title: "Tilicho Lake Trek",
        days: "16 days",
        altitude: "4,919 m",
        image: "/images/trips/annapurna.jpg",
        href: "/destinations/tilicho-lake-trek",
      },
    ],
    featured: {
      title: "Manaslu Circuit Trek",
      days: "15 days",
      altitude: "5,106 m",
      blurb: "Remote Tibetan-border trails and the dramatic 5,106m Larkya La Pass.",
      image: "/assets/manaslu-private.jpg",
      href: "/destinations/manaslu-circuit-trek",
    },
  },
];

const DISTINCT_TRIP_THUMBS: Record<string, string> = {
  "everest-base-camp-trek": "/assets/everest_ebc.jpg",
  "annapurna-base-camp-trek": "/assets/annapurna_abc.jpg",
  "annapurna-circuit-trek": "/assets/trek-annapurna.jpg",
  "mardi-himal-trek": "/assets/lodge-annapurna.jpg",
  "manaslu-circuit-trek": "/assets/manaslu.jpg",
  "tsum-valley-trek": "/assets/manaslu-private.jpg",
  "langtang-valley-trek": "/assets/langtang.jpg",
  "ganesh-himal-trek": "/assets/trek-langtang.jpg",
  "upper-mustang-trek": "/assets/mustang-vip.jpg",
  "jomsom-muktinath-trek": "/images/trips/mustang.jpg",
  "gokyo-valley-trek": "/images/trips/gokyo.jpg",
  "everest-three-high-passes-trek": "/assets/hero-everest.jpg",
  "everest-base-camp-trek-helicopter-return": "/assets/heli-everest.jpg",
  "everest-view-trek": "/assets/lukla-airport.jpg",
  "jiri-to-everest-base-camp-trek": "/images/trips/foothills.jpg",
  "renjo-la-pass-trek": "/images/trips/hero-ama-dablam.jpg",
  "everest-base-camp-via-gokyo-trek": "/images/trips/everest.jpg",
  "ghorepani-poon-hill-trek": "/images/trips/annapurna.jpg",
  "tilicho-lake-trek": "/images/trips/gosainkunda.jpg",
  "kanchenjunga-base-camp-trek": "/images/trips/kanchenjunga.jpg",
  "kathmandu-valley-heritage-tour": "/assets/stupa-boudhanath.jpg",
  "kathmandu-heritage-day-tour": "/assets/kathmandu_culture.jpg",
  "nepal-heritage-and-wildlife-tour": "/assets/nepal-culture.jpg",
  "pokhara-sarangkot-tour": "/assets/annapurna-luxury-resort.jpg",
  "bardia-wildlife-safari": "/images/trips/safari.jpg",
};

const CLIENT_TESTIMONIALS = [
  {
    tripName: "Everest Base Camp Trek",
    tripSlug: "everest-base-camp-trek",
    image: "/assets/why-travel-leaders.jpg",
    platform: "Google",
    headline:
      "Unforgettable Khumbu ascent with attentive Sherpa leadership every day.",
    excerpt:
      "From our early morning Lukla landing to standing beneath the Khumbu Icefall and Kala Patthar at dawn, our guide Tenzing checked oxygen levels twice daily and kept our pace steady and relaxed.",
    fullText:
      "From our early morning Lukla landing to standing beneath the Khumbu Icefall and Kala Patthar at dawn, our guide Tenzing checked oxygen levels twice daily and kept our pace steady and relaxed. Every teahouse room was pre-arranged and warm.",
    author: "Claire & Thomas Bennett",
    initials: "CB",
    meta: "United Kingdom · October 12, 2026",
  },
  {
    tripName: "Annapurna Base Camp Trek",
    tripSlug: "annapurna-base-camp-trek",
    image: "/assets/annapurna_abc_hero.jpg",
    platform: "TripAdvisor",
    headline:
      "360-degree Himalayan amphitheater and genuine Gurung village warmth.",
    excerpt:
      "Waking up inside the Annapurna Sanctuary surrounded by Machapuchare and Annapurna South felt surreal. Our Kathmandu briefing, Pokhara transfers, and mountain meals were effortless.",
    fullText:
      "Waking up inside the Annapurna Sanctuary surrounded by Machapuchare and Annapurna South felt surreal. Our Kathmandu briefing, Pokhara transfers, and mountain meals were effortless, with zero hidden fees along the trail.",
    author: "Hannah Lindholm",
    initials: "HL",
    meta: "Norway · April 19, 2026",
  },
  {
    tripName: "Manaslu Circuit Trek",
    tripSlug: "manaslu-circuit-trek",
    image: "/assets/manaslu-private.jpg",
    platform: "Google",
    headline:
      "Larkya La Pass (5,106m) crossed safely with a truly local Kathmandu crew.",
    excerpt:
      "Go Nepal Expedition handled our restricted-area permits, Samagaon acclimatization hikes, and high-pass crossing smoothly. The quiet Budhi Gandaki trails far exceeded our expectations.",
    fullText:
      "Go Nepal Expedition handled our restricted-area permits, Samagaon acclimatization hikes, and high-pass crossing smoothly. The quiet Budhi Gandaki trails far exceeded our expectations, and our porters were warmly outfitted.",
    author: "Lucas & Priya Verma",
    initials: "LV",
    meta: "Canada · November 03, 2026",
  },
  {
    tripName: "Island Peak Climbing",
    tripSlug: "island-peak-climbing",
    image: "/images/trips/peak.jpg",
    platform: "TripAdvisor",
    headline:
      "Stood on my first 6,189m Himalayan summit with rock-solid rope support.",
    excerpt:
      "The fixed-line and crampon skills day at Base Camp prepared me completely for the steep snow headwall. Having an IFMGA-trained Sherpa beside me at sunrise made all the difference.",
    fullText:
      "The fixed-line and crampon skills day at Base Camp prepared me completely for the steep snow headwall. Having an IFMGA-trained Sherpa beside me at sunrise made all the difference, and hot soup waited back at High Camp.",
    author: "David Kowalski",
    initials: "DK",
    meta: "Poland · May 08, 2026",
  },
  {
    tripName: "Upper Mustang Trek",
    tripSlug: "upper-mustang-trek",
    image: "/assets/mustang-vip.jpg",
    platform: "Facebook",
    headline:
      "Timeless cliff monasteries and ochre canyons in the rain-shadow north.",
    excerpt:
      "Everything from special Mustang permits to cozy courtyard lodges in Lo Manthang was organized seamlessly. Our local guide brought centuries of Tibetan Buddhist history to life.",
    fullText:
      "Everything from special Mustang permits to cozy courtyard lodges in Lo Manthang was organized seamlessly. Our local guide brought centuries of Tibetan Buddhist history to life with warmth and patience.",
    author: "Mei-Ling Tan",
    initials: "MT",
    meta: "Singapore · September 21, 2026",
  },
];

export default function GoNepalHomeClient({
  dbTrips,
  regions,
  journalPosts,
  settings,
  provinces = [],
  popular,
  collections = [],
  hotelNav = [],
}: {
  dbTrips: TripDTO[];
  regions: DestinationRegionDTO[];
  journalPosts: JournalPostDTO[];
  settings: SiteSettingDTO;
  provinces?: ProvinceDiscoveryItemDTO[];
  popular?: PopularDiscoveryPayload;
  collections?: CollectionNavItemDTO[];
  hotelNav?: HotelNavCountry[];
}) {
  // Intro HUD flare & ring burst loader state (0 React re-renders during progress)
  const [loaderDone, setLoaderDone] = useState(false);
  const [loaderHidden, setLoaderHidden] = useState(false);
  const [dockTransform, setDockTransform] = useState<string>("");
  const [isDocking, setIsDocking] = useState(false);
  const [navLogoVisible, setNavLogoVisible] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileOpenGroup, setMobileOpenGroup] = useState<string | null>(null);
  const [showAllShortRoutes, setShowAllShortRoutes] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [activeDestCategory, setActiveDestCategory] = useState<string | null>(null);
  const [activeTreksRegion, setActiveTreksRegion] = useState<string>("everest");
  const [activePopularCountry, setActivePopularCountry] = useState<
    "nepal" | "india" | "tibet" | "bhutan"
  >("nepal");
  const [activeActivityCat, setActiveActivityCat] = useState<string>("tours");
  const [hoveredActivitySlug, setHoveredActivitySlug] = useState<string | null>(
    null
  );
  const [megaOpen, setMegaOpen] = useState<boolean>(false);
  const [clientReviewIdx, setClientReviewIdx] = useState<number>(0);
  const [clientReviewExpanded, setClientReviewExpanded] =
    useState<boolean>(false);

  const logoCardRef = useRef<HTMLDivElement | null>(null);
  const navLogoRef = useRef<HTMLAnchorElement | null>(null);
  const loaderBarRef = useRef<HTMLDivElement | null>(null);
  const loaderPctRef = useRef<HTMLSpanElement | null>(null);

  // Hero carousel state
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroProgress, setHeroProgress] = useState(0);
  const heroPausedRef = useRef(false);

  // Stats count-up
  const statsRef = useRef<HTMLDivElement | null>(null);
  const [statsValues, setStatsValues] = useState([0, 0, 0, 0]);

  // Treks filter + show more
  const [activeFilter, setActiveFilter] = useState("all");
  const [treksExpanded, setTreksExpanded] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  // Heli / Trekking packages 5-card auto-swap carousel
  const [heliIdx, setHeliIdx] = useState(0);
  const heliPausedRef = useRef(false);
  const heliSectionRef = useRef<HTMLElement | null>(null);
  const [heliInView, setHeliInView] = useState(false);

  // Culture 2-to-4 split
  const cultureStageRef = useRef<HTMLDivElement | null>(null);
  const [cultureSplit, setCultureSplit] = useState(false);

  // Lightbox & Booking Modal (wired to live POST /api/inquiries)
  const [lightbox, setLightbox] = useState<{
    open: boolean;
    src: string;
    title: string;
    sub: string;
  }>({ open: false, src: "", title: "", sub: "" });

  const [bookingModal, setBookingModal] = useState<{
    open: boolean;
    trekName: string;
    tripSlug?: string;
  }>({ open: false, trekName: "" });

  const [formFullName, setFormFullName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formGroupSize, setFormGroupSize] = useState("2");
  const [formSeason, setFormSeason] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquiryResult, setInquiryResult] = useState<{
    ok: boolean;
    reference?: string;
    error?: string;
  } | null>(null);

  // Merge core signature cards with any newly created database treks from /admin/trips
  const mergedTreks: HomeTrekCard[] = useMemo(() => {
    const coreBySlug = new Map(CORE_HOME_TREKS.map((c) => [c.slug, c]));
    const dbBySlug = new Map(dbTrips.map((t) => [t.slug, t]));

    const syncedCore = CORE_HOME_TREKS.map((c) => {
      const dbMatch = dbBySlug.get(c.slug);
      if (!dbMatch) return c;
      const usd =
        dbMatch.priceUsd && dbMatch.priceUsd > 0
          ? dbMatch.priceUsd
          : dbMatch.price <= 15000
          ? dbMatch.price
          : c.priceUsd;
      return {
        ...c,
        name: c.name,
        daysLabel: `${dbMatch.days} Days`,
        altitudeLabel: `${dbMatch.maxAltitude.toLocaleString()} m`,
        priceUsd: usd,
      };
    });

    const customDbCards: HomeTrekCard[] = dbTrips
      .filter((t) => !coreBySlug.has(t.slug) && t.isFeatured)
      .slice(0, 6)
      .map((t) => {
        const reg = (t.region || t.country || "nepal").toLowerCase();
        const usd =
          t.priceUsd && t.priceUsd > 0
            ? t.priceUsd
            : t.price <= 15000
            ? t.price
            : Math.round(t.price / 135);
        return {
          slug: t.slug,
          regionKey: reg === "restricted" ? "manaslu" : reg,
          regionLabel: `${t.area || t.region || "Himalaya"} • Nepal`,
          name: t.name,
          desc: t.tagline || t.overview.slice(0, 130),
          image: t.image || "/assets/everest_ebc.jpg",
          badgePrimary: t.badge || "Featured Trek",
          badgeGrade: t.difficulty || "Moderate",
          daysLabel: `${t.days} Days`,
          altitudeLabel: `${t.maxAltitude.toLocaleString()} m`,
          gradeLabel: t.difficulty || "Moderate",
          priceUsd: usd,
        };
      });

    return [...syncedCore, ...customDbCards];
  }, [dbTrips]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = dbTrips.length > 0 ? dbTrips : [];
    if (!q) return list.slice(0, 8);
    return list
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          (t.region || "").toLowerCase().includes(q) ||
          (t.area || "").toLowerCase().includes(q) ||
          (t.tagline || "").toLowerCase().includes(q) ||
          (t.difficulty || "").toLowerCase().includes(q) ||
          (t.badge || "").toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [dbTrips, searchQuery]);

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => searchInputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen]);

  const matchingTreks = useMemo(() => {
    return mergedTreks.filter(
      (t) => activeFilter === "all" || t.regionKey === activeFilter
    );
  }, [mergedTreks, activeFilter]);

  const visibleTreks = useMemo(() => {
    if (isMobileViewport || treksExpanded) return matchingTreks;
    return matchingTreks.slice(0, 3);
  }, [matchingTreks, isMobileViewport, treksExpanded]);

  const blogCards = useMemo(() => {
    return DEFAULT_BLOG_CARDS.map((card, idx) => {
      const livePost = journalPosts[idx];
      if (!livePost) return card;
      return {
        ...card,
        slug: livePost.slug || card.slug,
      };
    });
  }, [journalPosts]);

  // 1. Intro HUD Flare & Ring Burst Loader (60fps rAF progress, zero React re-renders)
  const [ringsBurst, setRingsBurst] = useState(false);

  useEffect(() => {
    let rafId = 0;
    let t1 = 0;
    let t2 = 0;
    let t3 = 0;
    const DURATION_MS = 1350;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / DURATION_MS, 1);
      // Smooth ease-out progress
      const eased = 1 - Math.pow(1 - t, 2.2);

      if (loaderBarRef.current) {
        loaderBarRef.current.style.transform = `scaleX(${eased})`;
      }
      if (loaderPctRef.current) {
        loaderPctRef.current.textContent = `${Math.round(eased * 100)}%`;
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setRingsBurst(true);
        t1 = window.setTimeout(() => {
          setIsDocking(true);
          const fromEl = logoCardRef.current;
          const toEl = navLogoRef.current;
          if (fromEl && toEl) {
            const fromRect = fromEl.getBoundingClientRect();
            const toRect = toEl.getBoundingClientRect();
            if (toRect.width > 0 && toRect.height > 0) {
              const dx =
                toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
              const dy =
                toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
              const scale = toRect.width / Math.max(fromRect.width - 24, 60);
              setDockTransform(`translate(${dx}px, ${dy}px) scale(${scale})`);
            }
          }
          t2 = window.setTimeout(() => {
            setNavLogoVisible(true);
            setLoaderDone(true);
          }, 220);
          t3 = window.setTimeout(() => {
            setLoaderHidden(true);
          }, 500);
        }, 300);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  // 2. Scroll & Viewport Resize Listeners
  useEffect(() => {
    const onScroll = () => {
      setNavScrolled(window.scrollY > window.innerHeight * 0.65);
    };
    const onResize = () => {
      setIsMobileViewport(window.innerWidth <= 760);
    };
    onResize();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // 3. Hero Auto-Swap Carousel
  useEffect(() => {
    const TICK = 50;
    const DURATION = 6000;
    const id = window.setInterval(() => {
      if (heroPausedRef.current) return;
      setHeroProgress((prev) => {
        const next = prev + (TICK / DURATION) * 100;
        if (next >= 100) {
          setHeroIdx((idx) => (idx + 1) % HERO_STORIES.length);
          return 0;
        }
        return next;
      });
    }, TICK);
    return () => window.clearInterval(id);
  }, []);

  // 4. Count-up Stats Observer
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    let triggered = false;
    const targets = [25, 14500, 98, 5545];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !triggered) {
            triggered = true;
            const start = performance.now();
            const dur = 1400;
            const step = (now: number) => {
              const t = Math.min((now - start) / dur, 1);
              const eased = 1 - Math.pow(1 - t, 3);
              setStatsValues(targets.map((tg) => Math.floor(tg * eased)));
              if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }
        });
      },
      { threshold: 0.22 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // All Himalayan Trekking Packages for the 5-card auto-swap section
  const allTrekkingShowcase = useMemo(() => {
    const coreBySlug = new Map(CORE_HOME_TREKS.map((c) => [c.slug, c]));
    const dbBySlug = new Map(dbTrips.map((t) => [t.slug, t]));

    const syncedCore = CORE_HOME_TREKS.map((c) => {
      const dbMatch = dbBySlug.get(c.slug);
      const usd = dbMatch
        ? dbMatch.priceUsd && dbMatch.priceUsd > 0
          ? dbMatch.priceUsd
          : dbMatch.price <= 15000
          ? dbMatch.price
          : c.priceUsd
        : c.priceUsd;
      return {
        slug: c.slug,
        tag: c.badgePrimary,
        title: c.name,
        price: `From $${usd.toLocaleString()}`,
        image: c.image,
        modalLabel: c.name,
        lightboxTitle: c.name,
        lightboxSub: `${c.daysLabel} • ${c.altitudeLabel} • ${c.gradeLabel}`,
      };
    });

    const extraTreks = dbTrips
      .filter(
        (t) =>
          !coreBySlug.has(t.slug) &&
          (t.categories?.some((cat) =>
            ["trekking", "short-trek", "peak-climbing"].includes(cat)
          ) ??
            false)
      )
      .map((t) => {
        const usd =
          t.priceUsd && t.priceUsd > 0
            ? t.priceUsd
            : t.price <= 15000
            ? t.price
            : Math.round(t.price / 135);
        return {
          slug: t.slug,
          tag: t.badge || `${t.days} Days`,
          title: t.name,
          price: usd > 0 ? `From $${usd.toLocaleString()}` : "Request Quote",
          image: t.image || "/assets/everest_ebc.jpg",
          modalLabel: t.name,
          lightboxTitle: t.name,
          lightboxSub: `${t.days} Days • ${t.maxAltitude.toLocaleString()} m • ${t.difficulty}`,
        };
      });

    return [...syncedCore, ...extraTreks];
  }, [dbTrips]);

  const visibleTrekkingWindow = useMemo(() => {
    const total = allTrekkingShowcase.length;
    if (total === 0) return [];
    const count = Math.min(5, total);
    return Array.from({ length: count }, (_, offset) => {
      return allTrekkingShowcase[(heliIdx + offset) % total];
    });
  }, [allTrekkingShowcase, heliIdx]);

  // Observe when user is viewing Himalayan Trekking Packages section
  useEffect(() => {
    const el = heliSectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setHeliInView(entry.isIntersecting));
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // 5. Himalayan Trekking Packages 5-Card Auto-Swap (slow, calm glide)
  useEffect(() => {
    if (!heliInView || allTrekkingShowcase.length <= 1) return;
    const id = window.setInterval(() => {
      if (!heliPausedRef.current) {
        setHeliIdx((i) => (i + 1) % allTrekkingShowcase.length);
      }
    }, 4200);
    return () => window.clearInterval(id);
  }, [heliInView, allTrekkingShowcase.length]);

  // 6. Cultural & Heritage 2-to-4 Split on Scroll
  useEffect(() => {
    const el = cultureStageRef.current;
    if (!el) return;
    let timer: number | undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          window.clearTimeout(timer);
          if (entry.isIntersecting) {
            timer = window.setTimeout(() => setCultureSplit(true), 350);
          } else {
            setCultureSplit(false);
          }
        });
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => {
      window.clearTimeout(timer);
      obs.disconnect();
    };
  }, []);

  // Escape key closes modals
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox((l) => ({ ...l, open: false }));
        setBookingModal((m) => ({ ...m, open: false }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function openLightbox(src: string, title: string, sub: string) {
    setLightbox({ open: true, src, title, sub });
  }

  function openBooking(trekName: string, tripSlug?: string) {
    setInquiryResult(null);
    setBookingModal({ open: true, trekName, tripSlug });
  }

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingInquiry(true);
    setInquiryResult(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: bookingModal.tripSlug ? "TRIP_INQUIRY" : "CUSTOM_TRIP",
          fullName: formFullName,
          email: formEmail,
          phone: formPhone || null,
          interest: bookingModal.trekName,
          routeName: bookingModal.trekName,
          tripSlug: bookingModal.tripSlug || null,
          groupSize: Number(formGroupSize) || 2,
          message: [
            formSeason ? `Preferred Season: ${formSeason}` : "",
            formNotes ? `Notes: ${formNotes}` : "",
          ]
            .filter(Boolean)
            .join(" | "),
          sourcePage: "/",
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        reference?: string;
        error?: string;
      };
      if (res.ok && json.ok) {
        setInquiryResult({ ok: true, reference: json.reference });
        setFormFullName("");
        setFormEmail("");
        setFormPhone("");
        setFormSeason("");
        setFormNotes("");
      } else {
        setInquiryResult({
          ok: false,
          error: json.error || "Could not submit inquiry. Please try again.",
        });
      }
    } catch {
      setInquiryResult({
        ok: false,
        error: "Network error while sending inquiry. Please try again.",
      });
    } finally {
      setSubmittingInquiry(false);
    }
  }

  const activeHero = HERO_STORIES[heroIdx];

  return (
    <>
      {/* 1. CLEAN LOGO-ONLY LOADING EFFECT (NO BACKGROUND / NO COMPASS) */}
      {!loaderHidden && (
        <div
          className={`loader-overlay${loaderDone ? " fade-out" : ""}`}
          id="loaderOverlay"
          aria-label="Loading Go Nepal Expedition"
        >
          <div className="loader-compass-stage">
            <div
              ref={logoCardRef}
              className={`loader-logo-card${isDocking ? " docking" : ""}`}
              style={dockTransform ? { transform: dockTransform } : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/Logo-dark.png"
                alt="Go Nepal Expedition"
                className="loader-brand-img"
              />
            </div>
          </div>

          <div className={`loader-status${ringsBurst || isDocking ? " hide" : ""}`}>
            <div className="loader-bar-track">
              <div ref={loaderBarRef} className="loader-bar-fill" />
            </div>
          </div>
        </div>
      )}

      {/* 2. TOP NAVIGATION */}
      <header
        className={`top-nav${navScrolled ? " scrolled" : ""}${
          megaOpen ? " mega-open" : ""
        }`}
        id="topNav"
      >
        <a
          href="#top"
          ref={navLogoRef}
          className={`nav-logo-slot${navLogoVisible ? " visible" : ""}`}
          id="navLogoTarget"
          aria-label="Go Nepal Expedition Home"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="logo-light"
            src="/assets/Logo.png"
            alt="Go Nepal Expedition"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="logo-dark"
            src="/assets/Logo-dark.png"
            alt="Go Nepal Expedition"
          />
        </a>

        <nav className="nav-center-wrap" aria-label="Primary Navigation">
          <div className="nav-pill">
            <div
              className="nav-item nav-item-mega"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <Link href="/destinations" className="nav-link">
                Destinations
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M2.5 4.5L6 8l3.5-3.5" />
                </svg>
              </Link>
              <div className="nav-treks-mega" role="menu">
                <div className="nav-dest-collections-card">
                  <div className="nav-dest-collections-head">
                    <div>
                      <div className="nav-dest-eyebrow-row">
                        <span className="nav-popular-eyebrow">
                          Explore by Country &amp; Collection
                        </span>
                        <span className="nav-dest-eyebrow-line" aria-hidden="true" />
                      </div>
                      <h4>Destinations Across the Himalayas &amp; Beyond</h4>
                    </div>
                    <Link
                      href="/destinations"
                      className="nav-popular-view-all"
                    >
                      All destinations →
                    </Link>
                  </div>

                  <div className="nav-dest-collections-grid">
                    {(collections.length > 0
                      ? collections
                      : [
                          {
                            id: "nepal",
                            slug: "nepal",
                            title: "Nepal Tours",
                            shortLabel: "Nepal",
                            description:
                              "Heritage, treks, safaris & pilgrimages across all 7 provinces.",
                            navImage: "/images/collections/nepal-tours.jpg",
                            sortOrder: 1,
                            publishedCount: 0,
                            draftCount: 0,
                            topLinks: [],
                          },
                          {
                            id: "india",
                            slug: "india",
                            title: "India Tours",
                            shortLabel: "India",
                            description:
                              "Delhi, Kurukshetra, Jaipur, Mathura, Vrindavan, Ayodhya & Varanasi.",
                            navImage: "/images/collections/india-tours.jpg",
                            sortOrder: 2,
                            publishedCount: 0,
                            draftCount: 0,
                            topLinks: [],
                          },
                          {
                            id: "tibet",
                            slug: "tibet",
                            title: "Tibet Tours",
                            shortLabel: "Tibet",
                            description:
                              "Lhasa, Yamdrok Lake, Shigatse, Gyantse & Everest North Base Camp.",
                            navImage: "/images/collections/tibet-potala.jpg",
                            sortOrder: 3,
                            publishedCount: 0,
                            draftCount: 0,
                            topLinks: [],
                          },
                          {
                            id: "kailash",
                            slug: "kailash",
                            title: "Kailash Tours",
                            shortLabel: "Kailash",
                            description:
                              "Mount Kailash & Lake Manasarovar in Ngari, Tibet, China.",
                            navImage: "/images/collections/kailash-manasarovar.jpg",
                            sortOrder: 4,
                            publishedCount: 0,
                            draftCount: 0,
                            topLinks: [],
                          },
                        ]
                    ).map((col) => {
                      const subLabelMap: Record<string, string> = {
                        nepal: "Tours & Treks",
                        india: "Cultural & Pilgrimage Tours",
                        tibet: "Cultural & Himalayan Tours",
                        kailash: "Pilgrimage Tours",
                      };
                      const displayHeading = col.shortLabel.toUpperCase();
                      const displaySub = subLabelMap[col.slug] ?? col.title;

                      return (
                        <div key={col.slug} className="nav-dest-col">
                          <Link
                            href={`/tours/${col.slug}`}
                            className="nav-dest-col-img-wrap"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={col.navImage}
                              alt={col.title}
                              className="nav-dest-col-img"
                            />
                          </Link>
                          <div className="nav-dest-col-body">
                            <Link
                              href={`/tours/${col.slug}`}
                              style={{
                                textDecoration: "none",
                                display: "flex",
                                flexDirection: "column",
                                gap: "4px",
                                color: "inherit",
                              }}
                            >
                              <div className="nav-dest-col-title-row">
                                <span className="nav-dest-col-title">
                                  {displayHeading}
                                </span>
                                {col.slug === "nepal" && (
                                  <span className="nav-dest-col-badge">
                                    01 DESTINATION
                                  </span>
                                )}
                              </div>
                              <p className="nav-dest-col-subtitle">{displaySub}</p>
                              <p className="nav-dest-col-desc">{col.description}</p>
                            </Link>

                            {col.topLinks.length > 0 && (
                              <div className="nav-dest-exp-block">
                                <span className="nav-dest-exp-heading">
                                  Popular Experiences
                                </span>
                                <ul className="nav-dest-col-links">
                                  {col.topLinks.slice(0, 3).map((item) => (
                                    <li key={item.title}>
                                      <Link href={item.href}>
                                        <span>{item.title}</span>
                                        <span className="nav-dest-link-arrow" aria-hidden="true">→</span>
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            <Link
                              href={`/tours/${col.slug}`}
                              className="nav-dest-col-cta"
                            >
                              Explore {col.shortLabel} →
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="nav-dest-collections-footer">
                    <div className="nav-dest-footer-left">
                      <svg
                        width="32"
                        height="16"
                        viewBox="0 0 36 18"
                        fill="none"
                        stroke="#0f5c52"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2 16L10 4l6 8 5-6 6 7 4-4 3 7" />
                      </svg>
                      <span>
                        Cross-border itineraries retain their exact geographical
                        destination &mdash; e.g., Mount Kailash in Tibet, China.
                      </span>
                    </div>
                    <Link
                      href="/destinations/country/bhutan"
                      className="nav-dest-bhutan-link"
                    >
                      Also explore Bhutan Tours →
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {popular && (popular.popularTours.length > 0 || popular.popularTreks.length > 0) && (
              <div
                className="nav-item nav-item-mega"
                onMouseEnter={() => setMegaOpen(true)}
                onMouseLeave={() => setMegaOpen(false)}
              >
                <Link href="/popular" className="nav-link">
                  Popular
                  <svg
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M2.5 4.5L6 8l3.5-3.5" />
                  </svg>
                </Link>
                <div className="nav-treks-mega" role="menu">
                  {(() => {
                    const isTrekTrip = (t: TripDTO) => {
                      const cats = (t.categories || []).map((c) => c.toLowerCase());
                      return (
                        cats.some((c) => c.includes("trek") || c.includes("climb") || c.includes("expedition")) ||
                        t.slug.toLowerCase().includes("trek")
                      );
                    };

                    const countryLabelMap: Record<
                      "nepal" | "india" | "tibet" | "bhutan",
                      string
                    > = {
                      nepal: "Nepal",
                      india: "India",
                      tibet: "Tibet",
                      bhutan: "Bhutan",
                    };

                    const countryHrefMap: Record<
                      "nepal" | "india" | "tibet" | "bhutan",
                      { all: string; tours: string; treks: string }
                    > = {
                      nepal: {
                        all: "/popular",
                        tours: "/popular?tab=tours",
                        treks: "/popular?tab=treks",
                      },
                      india: {
                        all: "/tours/india",
                        tours: "/tours/india",
                        treks: "/tours/india",
                      },
                      tibet: {
                        all: "/tours/tibet",
                        tours: "/tours/tibet",
                        treks: "/tours/kailash",
                      },
                      bhutan: {
                        all: "/destinations/country/bhutan",
                        tours: "/destinations/country/bhutan",
                        treks: "/destinations/country/bhutan",
                      },
                    };

                    const activeTours =
                      activePopularCountry === "nepal"
                        ? popular.popularTours.slice(0, 6).map((item) => ({
                            slug: item.slug,
                            name: item.name,
                            image: item.image,
                            sub: `${
                              item.durationNights
                                ? `${item.days}D/${item.durationNights}N`
                                : `${item.days} ${item.days === 1 ? "Day" : "Days"}`
                            } · Nepal`,
                          }))
                        : dbTrips
                            .filter((t) => {
                              const c = (t.country || "").toLowerCase();
                              const r = (t.region || "").toLowerCase();
                              const matches =
                                activePopularCountry === "tibet"
                                  ? c.includes("tibet") ||
                                    c.includes("china") ||
                                    r.includes("tibet") ||
                                    r.includes("kailash")
                                  : c.includes(activePopularCountry);
                              return matches && !isTrekTrip(t);
                            })
                            .slice(0, 6)
                            .map((t) => ({
                              slug: t.slug,
                              name: t.name,
                              image: t.image || "/images/trips/hero-ama-dablam.jpg",
                              sub: `${t.days} ${t.days === 1 ? "Day" : "Days"} · ${countryLabelMap[activePopularCountry]}`,
                            }));

                    const activeTreks =
                      activePopularCountry === "nepal"
                        ? popular.popularTreks.slice(0, 6).map((item) => ({
                            slug: item.slug,
                            name: item.name,
                            image: item.image,
                            sub: `${item.days} ${item.days === 1 ? "Day" : "Days"}${
                              item.altitudeApplies && item.maxAltitude > 0
                                ? ` · ${item.maxAltitude.toLocaleString()} m`
                                : ""
                            }`,
                          }))
                        : dbTrips
                            .filter((t) => {
                              const c = (t.country || "").toLowerCase();
                              const r = (t.region || "").toLowerCase();
                              const matches =
                                activePopularCountry === "tibet"
                                  ? c.includes("tibet") ||
                                    c.includes("china") ||
                                    r.includes("tibet") ||
                                    r.includes("kailash")
                                  : c.includes(activePopularCountry);
                              return matches && isTrekTrip(t);
                            })
                            .slice(0, 6)
                            .map((t) => ({
                              slug: t.slug,
                              name: t.name,
                              image: t.image || "/images/trips/everest.jpg",
                              sub: `${t.days} ${t.days === 1 ? "Day" : "Days"}${
                                t.maxAltitude > 0
                                  ? ` · ${t.maxAltitude.toLocaleString()} m`
                                  : ""
                              }`,
                            }));

                    const activeLinks = countryHrefMap[activePopularCountry];

                    return (
                      <div className="nav-popular-mega-card">
                        {/* Top Header: Title + 4 Country Tabs */}
                        <div className="nav-popular-topbar">
                          <div className="nav-popular-brand">
                            <span className="nav-popular-compass" aria-hidden="true">
                              <svg
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <circle cx="12" cy="12" r="9.5" />
                                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                              </svg>
                            </span>
                            <div>
                              <strong className="nav-popular-topbar-title">
                                POPULAR DESTINATIONS
                              </strong>
                              <span className="nav-popular-topbar-sub">
                                EXPLORE THE HIMALAYAN REGION
                              </span>
                            </div>
                          </div>

                          <div
                            className="nav-popular-country-tabs"
                            role="tablist"
                            aria-label="Filter popular destinations by country"
                          >
                            {(
                              [
                                { id: "nepal", label: "Nepal" },
                                { id: "india", label: "India" },
                                { id: "tibet", label: "Tibet" },
                                { id: "bhutan", label: "Bhutan" },
                              ] as const
                            ).map((tab, idx) => {
                              const isActive = activePopularCountry === tab.id;
                              return (
                                <button
                                  key={tab.id}
                                  type="button"
                                  role="tab"
                                  aria-selected={isActive}
                                  onClick={() => setActivePopularCountry(tab.id)}
                                  onMouseEnter={() => setActivePopularCountry(tab.id)}
                                  className={`nav-popular-country-tab${
                                    isActive ? " is-active" : ""
                                  }${idx > 0 ? " has-divider" : ""}`}
                                >
                                  <span
                                    className="nav-popular-country-icon"
                                    aria-hidden="true"
                                  >
                                    {tab.id === "nepal" && (
                                      <svg width="20" height="22" viewBox="0 0 24 28">
                                        <path
                                          d="M3 2 L19 11 L10 11 L21 21 L3 21 Z"
                                          fill="#dc143c"
                                          stroke="#003893"
                                          strokeWidth="2.2"
                                          strokeLinejoin="round"
                                        />
                                        <circle cx="8" cy="16" r="2.2" fill="#fff" />
                                        <circle cx="8" cy="8.5" r="1.4" fill="#fff" />
                                        <line
                                          x1="3"
                                          y1="2"
                                          x2="3"
                                          y2="26"
                                          stroke="#003893"
                                          strokeWidth="2.2"
                                        />
                                      </svg>
                                    )}
                                    {tab.id === "india" && (
                                      <svg width="26" height="18" viewBox="0 0 26 18">
                                        <rect width="26" height="6" fill="#FF9933" rx="1" />
                                        <rect y="6" width="26" height="6" fill="#FFFFFF" />
                                        <rect y="12" width="26" height="6" fill="#138808" rx="1" />
                                        <circle
                                          cx="13"
                                          cy="9"
                                          r="2.1"
                                          fill="none"
                                          stroke="#000080"
                                          strokeWidth="0.9"
                                        />
                                        <circle cx="13" cy="9" r="0.6" fill="#000080" />
                                      </svg>
                                    )}
                                    {tab.id === "tibet" && (
                                      <svg width="26" height="20" viewBox="0 0 28 20">
                                        <path d="M2 18 L12 4 L22 18 Z" fill="#0f766e" />
                                        <path d="M12 4 L15 9 L12 8 L9 9 Z" fill="#e6f5f2" />
                                        <path d="M13 18 L20 8 L27 18 Z" fill="#115e59" />
                                      </svg>
                                    )}
                                    {tab.id === "bhutan" && (
                                      <svg width="26" height="18" viewBox="0 0 26 18">
                                        <polygon points="0,0 26,0 0,18" fill="#FFCC33" />
                                        <polygon points="26,0 26,18 0,18" fill="#FF4E12" />
                                        <path
                                          d="M8 12 Q13 7 18 6"
                                          stroke="#FFFFFF"
                                          strokeWidth="2.4"
                                          strokeLinecap="round"
                                          fill="none"
                                        />
                                      </svg>
                                    )}
                                  </span>
                                  <span>{tab.label}</span>
                                  {isActive && (
                                    <span
                                      className="nav-popular-active-dot"
                                      aria-hidden="true"
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Two-Column Body */}
                        <div className="nav-popular-mega-cols">
                          <div className="nav-popular-mega-col">
                            <div className="nav-popular-mega-head">
                              <div>
                                <span className="nav-popular-eyebrow">
                                  National Favourites
                                </span>
                                <h4>Popular Tours</h4>
                              </div>
                              <Link
                                href={activeLinks.tours}
                                className="nav-popular-view-all"
                              >
                                View all tours →
                              </Link>
                            </div>
                            <div className="nav-popular-list">
                              {activeTours.length > 0 ? (
                                activeTours.map((item) => (
                                  <Link
                                    key={item.slug}
                                    href={`/destinations/${item.slug}`}
                                    className="nav-popular-row"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="nav-popular-thumb"
                                    />
                                    <div className="nav-popular-row-meta">
                                      <span className="nav-popular-row-title">
                                        {item.name}
                                      </span>
                                      <span className="nav-popular-row-sub">
                                        {item.sub}
                                      </span>
                                    </div>
                                    <span className="treks-mega-arrow-btn">→</span>
                                  </Link>
                                ))
                              ) : (
                                <Link
                                  href={activeLinks.all}
                                  className="nav-popular-empty-card"
                                >
                                  <strong>
                                    Explore {countryLabelMap[activePopularCountry]} Tours
                                  </strong>
                                  <span>
                                    Browse our curated collection and custom itineraries →
                                  </span>
                                </Link>
                              )}
                            </div>
                          </div>

                          <div className="nav-popular-mega-col nav-popular-mega-col-divider">
                            <div className="nav-popular-mega-head">
                              <div>
                                <span className="nav-popular-eyebrow">
                                  Himalayan Classics
                                </span>
                                <h4>Popular Treks</h4>
                              </div>
                              <Link
                                href={activeLinks.treks}
                                className="nav-popular-view-all"
                              >
                                View all treks →
                              </Link>
                            </div>
                            <div className="nav-popular-list">
                              {activeTreks.length > 0 ? (
                                activeTreks.map((item) => (
                                  <Link
                                    key={item.slug}
                                    href={`/destinations/${item.slug}`}
                                    className="nav-popular-row"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="nav-popular-thumb"
                                    />
                                    <div className="nav-popular-row-meta">
                                      <span className="nav-popular-row-title">
                                        {item.name}
                                      </span>
                                      <span className="nav-popular-row-sub">
                                        {item.sub}
                                      </span>
                                    </div>
                                    <span className="treks-mega-arrow-btn">→</span>
                                  </Link>
                                ))
                              ) : (
                                <Link
                                  href={activeLinks.all}
                                  className="nav-popular-empty-card"
                                >
                                  <strong>
                                    Explore {countryLabelMap[activePopularCountry]} Journeys
                                  </strong>
                                  <span>
                                    View all cultural &amp; pilgrimage routes in{" "}
                                    {countryLabelMap[activePopularCountry]} →
                                  </span>
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Bottom Mint Banner */}
                        <div className="nav-popular-mega-footer">
                          <div className="nav-popular-footer-left">
                            <span
                              className="nav-popular-footer-icon"
                              aria-hidden="true"
                            >
                              <svg
                                width="34"
                                height="24"
                                viewBox="0 0 36 24"
                                fill="none"
                              >
                                <path d="M2 22 L14 4 L26 22 Z" fill="#0f766e" />
                                <path d="M14 4 L17 10 L14 9 L11 10 Z" fill="#ffffff" />
                                <path d="M16 22 L25 9 L34 22 Z" fill="#134e4a" />
                              </svg>
                            </span>
                            <div>
                              <strong>Explore Himalayan Adventures</strong>
                              <span>
                                Discover tours and trekking across Nepal, India, Tibet
                                and Bhutan.
                              </span>
                            </div>
                          </div>
                          <Link href={activeLinks.all} className="nav-popular-cta">
                            Explore More →
                          </Link>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            <div
              className="nav-item nav-item-mega"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => {
                setMegaOpen(false);
                setActiveTreksRegion("everest");
              }}
            >
              <Link href="/treks" className="nav-link">
                Treks in Nepal
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M2.5 4.5L6 8l3.5-3.5" />
                </svg>
              </Link>
              <div className="nav-treks-mega" role="menu">
                {(() => {
                  const activeRegionCfg =
                    TREKS_MEGA_REGIONS.find(
                      (r) => r.key === activeTreksRegion
                    ) ?? TREKS_MEGA_REGIONS[0];

                  return (
                    <div className="nav-treks-mega-card">
                      {/* Left: Go Nepal Logo + Explore by Region */}
                      <div className="treks-mega-left">
                        <div>
                          <div className="treks-mega-left-head">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src="/assets/Logo-dark.png"
                              alt="Go Nepal Expedition"
                              style={{
                                height: "52px",
                                width: "auto",
                                objectFit: "contain",
                                marginBottom: "8px",
                              }}
                            />
                            <h4>Explore by Region</h4>
                            <p>Discover Nepal&apos;s breathtaking regions.</p>
                          </div>

                          <div
                            className="treks-mega-region-list"
                            style={{ marginTop: "12px" }}
                          >
                            {TREKS_MEGA_REGIONS.map((reg) => (
                              <button
                                key={reg.key}
                                type="button"
                                className={`treks-mega-region-btn${
                                  activeTreksRegion === reg.key ? " active" : ""
                                }`}
                                onMouseEnter={() => {
                                  setActiveTreksRegion(reg.key);
                                }}
                                onClick={() => {
                                  setActiveTreksRegion(reg.key);
                                }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={reg.thumb} alt={reg.label} />
                                <span>{reg.label}</span>
                                <svg
                                  width="13"
                                  height="13"
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M6 3.5L10.5 8 6 12.5" />
                                </svg>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="treks-mega-quiz">
                          <div className="treks-mega-quiz-icon">
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <circle cx="12" cy="12" r="9" />
                              <polygon points="15.5 8.5 13 13 8.5 15.5 11 11 15.5 8.5" />
                            </svg>
                          </div>
                          <div>
                            <strong>Not sure where to go?</strong>
                            <p>Let us help you choose!</p>
                            <button
                              type="button"
                              onClick={() =>
                                openBooking("Custom Trek Recommendation")
                              }
                            >
                              Plan your trek →
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Center: Popular This Season & Other Popular Routes (6 items) */}
                      <div className="treks-mega-center">
                        <div className="treks-mega-subhead">
                          <span>🔥 Popular This Season</span>
                          <Link href="/treks">View all treks →</Link>
                        </div>

                        <div className="treks-mega-popular-grid">
                          {activeRegionCfg.popular.map((card) => (
                            <Link
                              key={card.href}
                              href={card.href}
                              className="treks-mega-card"
                            >
                              <div className="treks-mega-card-img">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={card.image} alt={card.title} />
                                {card.badge && (
                                  <span className="treks-mega-card-badge">
                                    {card.badge}
                                  </span>
                                )}
                              </div>
                              <div className="treks-mega-card-body">
                                <div style={{ minWidth: 0 }}>
                                  <strong>{card.title}</strong>
                                  <div className="treks-mega-card-meta">
                                    {card.days} • {card.altitude}
                                  </div>
                                </div>
                                <span className="treks-mega-arrow-btn">→</span>
                              </div>
                            </Link>
                          ))}
                        </div>

                        <div className="treks-mega-subhead">
                          <span>📍 Other Popular Routes</span>
                        </div>

                        <div className="treks-mega-routes-grid">
                          {activeRegionCfg.otherRoutes.map((route) => (
                            <Link
                              key={route.href}
                              href={route.href}
                              className="treks-mega-route"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={route.image} alt={route.title} />
                              <div className="treks-mega-route-info">
                                <strong>{route.title}</strong>
                                <span>
                                  {route.days} • {route.altitude}
                                </span>
                              </div>
                              <span className="treks-mega-arrow-btn">→</span>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Right: Featured Trek Card */}
                      <div className="treks-mega-featured">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeRegionCfg.featured.image}
                          alt={activeRegionCfg.featured.title}
                        />
                        <div className="treks-mega-featured-overlay" />
                        <div className="treks-mega-featured-top">
                          <span className="treks-mega-featured-pill">
                            ★ Featured Trek
                          </span>
                        </div>
                        <div className="treks-mega-featured-bottom">
                          <span
                            className="treks-mega-featured-pill"
                            style={{ width: "fit-content" }}
                          >
                            Featured Trek
                          </span>
                          <h4>{activeRegionCfg.featured.title}</h4>
                          <div className="treks-mega-featured-meta">
                            <span>{activeRegionCfg.featured.days}</span>
                            <span>|</span>
                            <span>{activeRegionCfg.featured.altitude}</span>
                          </div>
                          <p>{activeRegionCfg.featured.blurb}</p>
                          <Link
                            href={activeRegionCfg.featured.href}
                            className="treks-mega-featured-cta"
                          >
                            Explore Details →
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div
              className="nav-item nav-item-mega"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => {
                setMegaOpen(false);
                setHoveredActivitySlug(null);
              }}
            >
              <Link href="/provinces/bagmati" className="nav-link">
                Tours in Nepal
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M2.5 4.5L6 8l3.5-3.5" />
                </svg>
              </Link>
              <div className="nav-treks-mega" role="menu">
                <ExploreByProvincePanel
                  provinces={provinces}
                  variant="mega"
                  toursOnly={true}
                  syncUrlQuery={false}
                  onOpenEnquiry={openBooking}
                />
              </div>
            </div>

            <div
              className="nav-item nav-item-mega"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <Link href="/about" className="nav-link">
                Company
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M2.5 4.5L6 8l3.5-3.5" />
                </svg>
              </Link>
              <div className="nav-treks-mega" role="menu">
                <div className="nav-company-mega-card">
                  <div>
                    <div className="company-mega-head">
                      <span>Go Nepal Expedition · Since 2001</span>
                      <strong>Kathmandu Licensed Operator</strong>
                    </div>
                    <div className="company-mega-grid">
                      {[
                        {
                          title: "About Us",
                          sub: "25+ years local Sherpa leadership",
                          href: "/about",
                          icon: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
                          bg: "#e6f4f1",
                          color: "#0f766e",
                        },
                        {
                          title: "Our Team",
                          sub: "IFMGA guides & trek leaders",
                          href: "/team",
                          icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87",
                          bg: "#dbeafe",
                          color: "#2563eb",
                        },
                        {
                          title: "Our Vision",
                          sub: "Zero-shortcut safe summits",
                          href: "/vision",
                          icon: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
                          bg: "#f3e8ff",
                          color: "#7c3aed",
                        },
                        {
                          title: "Legal Documents",
                          sub: "Govt. Regd., TAAN & NMA licenses",
                          href: "/legal-documents",
                          icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
                          bg: "#fef3c7",
                          color: "#d97706",
                        },
                        {
                          title: "Photo Gallery",
                          sub: "Real Himalayan trail photography",
                          href: "/gallery",
                          icon: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
                          bg: "#ffe4e6",
                          color: "#e11d48",
                        },
                        {
                          title: "Why Go Nepal Expedition",
                          sub: "Oximeter checks & 24/7 basecamp",
                          href: "/why-go-nepal",
                          icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
                          bg: "#d1fae5",
                          color: "#059669",
                        },
                        {
                          title: "Responsible Travel",
                          sub: "Fair porter welfare & clean trails",
                          href: "/responsible-travel",
                          icon: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-1 14l-4-4 1.4-1.4L11 13.2l5.6-5.6L18 9z",
                          bg: "#dcfce7",
                          color: "#16a34a",
                        },
                        {
                          title: "Terms & Conditions",
                          sub: "Flexible 20% deposit & insurance",
                          href: "/terms",
                          icon: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
                          bg: "#e0e7ff",
                          color: "#4f46e5",
                        },
                        {
                          title: "Payment Procedure & Details",
                          sub: "20% deposit, balance in Kathmandu",
                          href: "/payment-details",
                          icon: "M2 7h20v12H2zM2 11h20",
                          bg: "#ffedd5",
                          color: "#ea580c",
                        },
                        {
                          title: "Privacy Policy",
                          sub: "Permit & passport data protection",
                          href: "/privacy",
                          icon: "M12 11c1.1 0 2 .9 2 2v3h-4v-3c0-1.1.9-2 2-2zm6-1V7a6 6 0 0 0-12 0v3H4v11h16V10h-2z",
                          bg: "#e0f2fe",
                          color: "#0284c7",
                        },
                      ].map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="company-mega-link"
                        >
                          <span
                            className="company-mega-icon"
                            style={{ background: item.bg, color: item.color }}
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d={item.icon} />
                            </svg>
                          </span>
                          <span className="company-mega-text">
                            <strong>{item.title}</strong>
                            <span>{item.sub}</span>
                          </span>
                          <span className="treks-mega-arrow-btn">→</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Unique Google Reviews Highlight Section */}
                  <div className="company-review-card">
                    <div>
                      <div className="company-review-top">
                        <span className="company-google-badge">
                          Google Verified Reviews
                        </span>
                        <span className="company-review-score">4.9</span>
                      </div>
                      <div
                        className="company-review-stars"
                        style={{ marginTop: "8px" }}
                      >
                        ★★★★★{" "}
                        <span
                          style={{
                            color: "rgba(255,255,255,0.75)",
                            fontSize: "11px",
                            letterSpacing: 0,
                          }}
                        >
                          (420+ Trekkers)
                        </span>
                      </div>
                    </div>

                    <p className="company-review-quote">
                      &ldquo;Our Sherpa guide checked oxygen levels morning and
                      evening. Everything from Lukla flights to Kala Patthar was
                      seamless.&rdquo;
                    </p>

                    <div>
                      <span className="company-review-author">
                        Emily R. · Everest Base Camp
                      </span>
                      <div style={{ marginTop: "12px" }}>
                        <Link href="/reviews" className="company-review-cta">
                          Read Google Reviews →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="nav-item nav-item-mega"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <Link href="/hotels" className="nav-link">
                Hotels
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M2.5 4.5L6 8l3.5-3.5" />
                </svg>
              </Link>
              <div className="nav-treks-mega" role="menu">
                <div className="nav-hotels-mega-card">
                  {/* Top Bar with Hotel Logo Icon */}
                  <div className="nav-hotels-topbar">
                    <div className="nav-hotels-brand">
                      <span className="nav-hotels-logo-badge" aria-hidden="true">
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 21h18" />
                          <path d="M5 21V7l8-4v18" />
                          <path d="M19 21V11l-6-4" />
                          <path d="M9 9h1" />
                          <path d="M9 13h1" />
                          <path d="M9 17h1" />
                        </svg>
                      </span>
                      <div>
                        <strong className="nav-hotels-topbar-title">
                          HOTELS &amp; STAYS
                        </strong>
                        <span className="nav-hotels-topbar-sub">
                          VERIFIED ACCOMMODATION ACROSS FOUR REGIONS
                        </span>
                      </div>
                    </div>

                    <Link href="/hotels" className="nav-popular-view-all">
                      View all hotels →
                    </Link>
                  </div>

                  {/* 4 Image Cards Grid */}
                  <div className="nav-hotels-grid">
                    {hotelNav.map((country) => {
                      const cardMeta: Record<
                        string,
                        { image: string; tagline: string }
                      > = {
                        nepal: {
                          image: "/images/hotels/shinta-mani-mustang-exterior.jpg",
                          tagline: "Luxury resorts, jungle lodges & mountain stays",
                        },
                        india: {
                          image: "/images/hotels/radisson-vrindavan.jpg",
                          tagline: "Heritage palaces & pilgrimage city hotels",
                        },
                        tibet: {
                          image: "/images/collections/tibet-potala.jpg",
                          tagline: "Plateau hotels in Lhasa, Shigatse & Gyantse",
                        },
                        kailash: {
                          image: "/images/collections/kailash-north-face.jpg",
                          tagline: "Darchen & Saga gateways plus Kora guesthouses",
                        },
                      };
                      const meta = cardMeta[country.countrySlug] ?? {
                        image: "/images/hotels/shinta-mani-mustang-exterior.jpg",
                        tagline: "Verified accommodation options",
                      };

                      return (
                        <div
                          key={country.countrySlug}
                          className="nav-hotels-col-card"
                        >
                          <Link
                            href={country.href}
                            className="nav-hotels-card-head"
                          >
                            <strong>{country.label}</strong>
                            <span className="nav-hotels-card-count">
                              {country.totalHotels}{" "}
                              {country.totalHotels === 1 ? "stay" : "stays"}
                            </span>
                          </Link>

                          <Link
                            href={country.href}
                            className="nav-hotels-card-media"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={meta.image}
                              alt={country.label}
                              className="nav-hotels-card-img"
                            />
                          </Link>

                          <ul className="nav-hotels-dest-list">
                            {country.destinations.slice(0, 5).map((dest) => (
                              <li key={dest.localitySlug}>
                                <Link
                                  href={`/hotels/${country.countrySlug}/${dest.localitySlug}`}
                                  className="nav-hotels-dest-link"
                                >
                                  <span>{dest.locality}</span>
                                  <span className="nav-hotels-dest-count">
                                    {dest.count}
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>

                          <Link
                            href={country.href}
                            className="nav-hotels-explore-link"
                          >
                            Explore {country.label.replace(" Hotels", "").replace(" Stays", "")} →
                          </Link>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom Mint CTA Banner */}
                  <div className="nav-popular-mega-footer">
                    <div className="nav-popular-footer-left">
                      <span
                        className="nav-hotels-footer-icon"
                        aria-hidden="true"
                      >
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M2 4v16" />
                          <path d="M2 8h18a2 2 0 0 1 2 2v10" />
                          <path d="M2 17h20" />
                          <path d="M6 8v9" />
                        </svg>
                      </span>
                      <div>
                        <strong>Need stays matched to your tour or trek?</strong>
                        <span>
                          Combine verified hotels, resorts, and mountain lodges
                          with any Go Nepal itinerary.
                        </span>
                      </div>
                    </div>
                    <Link href="/hotels" className="nav-popular-cta">
                      Browse All Hotels →
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="nav-item">
              <Link href="/vehicle-rental" className="nav-link">
                Vehicle Rental
              </Link>
            </div>

            <div className="nav-item">
              <Link href="/compare" className="nav-link">
                ⇄ Compare
              </Link>
            </div>
          </div>
        </nav>

        <div className="nav-right-actions">
          <LanguageSwitcher variant="glass" compact />
          <button
            type="button"
            className="nav-search-btn"
            aria-label="Search treks and tours"
            title="Search treks and tours"
            onClick={() => setSearchOpen(true)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>

          <Link
            href="/compare"
            className="nav-mobile-icon-btn"
            aria-label="Compare treks and destinations"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 8H5m0 0l4-4M5 8l4 4" />
              <path d="M5 16h14m0 0l-4-4m4 4l-4 4" />
            </svg>
          </Link>

          <a
            href="tel:+9779823456678"
            className="nav-mobile-icon-btn"
            aria-label="Call +977 9823456678"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </a>

          <button
            type="button"
            className="nav-plan-btn"
            onClick={() => openBooking("Custom Nepal Trek Inquiry")}
          >
            Plan Trips
          </button>

          <button
            type="button"
            className="nav-mobile-toggle"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(true)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>
      </header>

      {/* MOBILE NAVIGATION DRAWER (TRIPLE-LINE MENU) */}
      {mobileMenuOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="mobile-nav-drawer" role="dialog" aria-label="Mobile Navigation">
            <div>
              <div className="mobile-nav-head">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/Logo-dark.png"
                  alt="Go Nepal Expedition"
                  style={{ height: "38px", width: "auto" }}
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "50%",
                    background: "#f4f7f9",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <nav className="mobile-nav-links">
                {/* Destinations Accordion (expands only when clicked) */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileOpenGroup((g) =>
                        g === "destinations" ? null : "destinations"
                      )
                    }
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "13px 16px",
                      borderRadius: "12px",
                      background:
                        mobileOpenGroup === "destinations"
                          ? "#e6f4f1"
                          : "#f4f7f9",
                      color:
                        mobileOpenGroup === "destinations"
                          ? "#0f766e"
                          : "#0f1c2e",
                      fontSize: "14px",
                      fontWeight: 700,
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span>Destinations</span>
                    <span
                      style={{
                        fontSize: "12px",
                        transition: "transform 0.2s",
                        transform:
                          mobileOpenGroup === "destinations"
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                      }}
                    >
                      &#9662;
                    </span>
                  </button>
                  {mobileOpenGroup === "destinations" && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                        padding: "8px 0 4px 12px",
                      }}
                    >
                      <Link
                        href="/tours/nepal"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Nepal Tours <span>7 Provinces</span>
                      </Link>
                      <Link
                        href="/tours/india"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        India Tours <span>Delhi · UP · RJ</span>
                      </Link>
                      <Link
                        href="/tours/tibet"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Tibet Tours <span>Lhasa · EBC</span>
                      </Link>
                      <Link
                        href="/tours/kailash"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Kailash Tours <span>Ngari, Tibet</span>
                      </Link>
                      <Link
                        href="/destinations/country/bhutan"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Bhutan Tours <span>Secondary</span>
                      </Link>
                      <Link
                        href="/destinations"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        All Destinations <span>View All</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Explore by Province Mobile Accordion */}
                {provinces.length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setMobileOpenGroup((g) =>
                          g === "provinces" ? null : "provinces"
                        )
                      }
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "13px 16px",
                        borderRadius: "12px",
                        background:
                          mobileOpenGroup === "provinces"
                            ? "#e6f4f1"
                            : "#f4f7f9",
                        color:
                          mobileOpenGroup === "provinces"
                            ? "#0f766e"
                            : "#0f1c2e",
                        fontSize: "14px",
                        fontWeight: 700,
                        border: "none",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <span>Explore by Province</span>
                      <span
                        style={{
                          fontSize: "12px",
                          transition: "transform 0.2s",
                          transform:
                            mobileOpenGroup === "provinces"
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                        }}
                      >
                        &#9662;
                      </span>
                    </button>
                    {mobileOpenGroup === "provinces" && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                          padding: "8px 0 4px 12px",
                        }}
                      >
                        {provinces.map((p) => (
                          <Link
                            key={p.slug}
                            href={`/provinces/${p.slug}`}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            {p.officialName}{" "}
                            <span>{p.routeCount} routes</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <Link
                  href="/popular"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Popular Tours &amp; Treks <span>Top Picks</span>
                </Link>

                <Link
                  href="/treks"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Treks in Nepal <span>All Routes</span>
                </Link>

                <Link
                  href="/destinations/category/tours"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Tours in Nepal <span>Kailash &amp; Tours</span>
                </Link>

                <Link
                  href="/vehicle-rental"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Vehicle Rental <span>4WD &amp; Buses</span>
                </Link>

                <Link
                  href="/compare"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Compare <span>Side-by-Side</span>
                </Link>

                {/* Hotels Accordion */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileOpenGroup((g) =>
                        g === "hotels" ? null : "hotels"
                      )
                    }
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "13px 16px",
                      borderRadius: "12px",
                      background:
                        mobileOpenGroup === "hotels" ? "#e6f4f1" : "#f4f7f9",
                      color:
                        mobileOpenGroup === "hotels" ? "#0f766e" : "#0f1c2e",
                      fontSize: "14px",
                      fontWeight: 700,
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span>Hotels &amp; Stays</span>
                    <span
                      style={{
                        fontSize: "12px",
                        transition: "transform 0.2s",
                        transform:
                          mobileOpenGroup === "hotels"
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                      }}
                    >
                      &#9662;
                    </span>
                  </button>
                  {mobileOpenGroup === "hotels" && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                        padding: "8px 0 4px 12px",
                      }}
                    >
                      <Link href="/hotels" onClick={() => setMobileMenuOpen(false)}>
                        All Hotels &amp; Stays <span>Directory</span>
                      </Link>
                      {hotelNav.map((c) => (
                        <Link
                          key={c.countrySlug}
                          href={c.href}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {c.label} <span>{c.totalHotels}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Company Accordion (expands only when clicked) */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileOpenGroup((g) =>
                        g === "company" ? null : "company"
                      )
                    }
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "13px 16px",
                      borderRadius: "12px",
                      background:
                        mobileOpenGroup === "company" ? "#e6f4f1" : "#f4f7f9",
                      color:
                        mobileOpenGroup === "company" ? "#0f766e" : "#0f1c2e",
                      fontSize: "14px",
                      fontWeight: 700,
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span>About Company</span>
                    <span
                      style={{
                        fontSize: "12px",
                        transition: "transform 0.2s",
                        transform:
                          mobileOpenGroup === "company"
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                      }}
                    >
                      &#9662;
                    </span>
                  </button>
                  {mobileOpenGroup === "company" && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                        padding: "8px 0 4px 12px",
                      }}
                    >
                      <Link href="/about" onClick={() => setMobileMenuOpen(false)}>
                        About Us <span>Since 2001</span>
                      </Link>
                      <Link href="/team" onClick={() => setMobileMenuOpen(false)}>
                        Our Team <span>Guides</span>
                      </Link>
                      <Link href="/vision" onClick={() => setMobileMenuOpen(false)}>
                        Our Vision <span>Safety</span>
                      </Link>
                      <Link href="/legal-documents" onClick={() => setMobileMenuOpen(false)}>
                        Legal Documents <span>Licenses</span>
                      </Link>
                      <Link href="/gallery" onClick={() => setMobileMenuOpen(false)}>
                        Photo Gallery <span>Photos</span>
                      </Link>
                      <Link href="/why-go-nepal" onClick={() => setMobileMenuOpen(false)}>
                        Why Go Nepal <span>Trust</span>
                      </Link>
                      <Link href="/responsible-travel" onClick={() => setMobileMenuOpen(false)}>
                        Responsible Travel <span>Eco</span>
                      </Link>
                      <Link href="/terms" onClick={() => setMobileMenuOpen(false)}>
                        Terms &amp; Conditions <span>Policy</span>
                      </Link>
                      <Link href="/payment-details" onClick={() => setMobileMenuOpen(false)}>
                        Payment Details <span>Guide</span>
                      </Link>
                      <Link href="/privacy" onClick={() => setMobileMenuOpen(false)}>
                        Privacy Policy <span>Data</span>
                      </Link>
                    </div>
                  )}
                </div>

                <Link
                  href="/journal"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Traveler Blogs <span>Articles</span>
                </Link>

                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My Account <span>Login</span>
                </Link>
              </nav>
            </div>

            <button
              type="button"
              className="btn-teal"
              style={{ width: "100%", padding: "13px", fontSize: "13.5px" }}
              onClick={() => {
                setMobileMenuOpen(false);
                openBooking("Custom Nepal Trek Inquiry");
              }}
            >
              Plan Your Nepal Trek
            </button>
          </div>
        </div>
      )}

      {/* 3. MAIN CONTENT */}
      <main id="top">
        {/* HERO SECTION */}
        <section
          className="hero"
          id="heroSection"
          onMouseEnter={() => {
            heroPausedRef.current = true;
          }}
          onMouseLeave={() => {
            heroPausedRef.current = false;
          }}
        >
          <div className="hero-slides" id="heroSlides">
            {HERO_STORIES.map((st, idx) => (
              <div
                key={st.num}
                className={`hero-slide${idx === heroIdx ? " active" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={st.slideImg} alt={st.label} />
              </div>
            ))}
          </div>

          <div className="hero-scrim" />

          <div className="hero-content">
            <div className="hero-left">
              <div className="hero-kicker">
                <span className="dot" />
                <span>{activeHero.kicker}</span>
              </div>
              <h1
                className="hero-title"
                dangerouslySetInnerHTML={{ __html: activeHero.titleHtml }}
              />
              <Link href={activeHero.href} className="hero-cta-btn">
                <span>{activeHero.cta}</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="hero-stories" id="storyTabs">
            {HERO_STORIES.map((st, idx) => (
              <button
                key={st.num}
                type="button"
                className={`story-tab${idx === heroIdx ? " active" : ""}`}
                onClick={() => {
                  setHeroIdx(idx);
                  setHeroProgress(0);
                }}
              >
                <span
                  className="story-progress"
                  style={{
                    width: idx === heroIdx ? `${Math.min(heroProgress, 100)}%` : "0%",
                  }}
                />
                <div className="story-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={st.thumbImg}
                    alt={st.label}
                    width={96}
                    height={60}
                  />
                </div>
                <div className="story-meta">
                  <span className="story-num">{st.num}</span>
                  <span className="story-label">{st.label}</span>
                </div>
              </button>
            ))}

            <div className="hero-bottom-right">
              <div className="hero-trust-badge">
                <div className="trust-icon">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>
                <div className="trust-meta">
                  <strong>Licensed Sherpa Guides</strong>
                  <span>25+ Years &bull; 100% Locally Operated</span>
                </div>
              </div>

              <a
                href="#expeditions"
                className="scroll-cue"
                style={{ paddingTop: 0 }}
              >
                Explore Treks
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 5v14M5 12l7 7 7-7" />
                </svg>
              </a>
            </div>
          </div>
        </section>

        {/* COUNT-UP TRUST BAR */}
        <section
          className="stats-band"
          aria-label="Go Nepal Expedition Statistics"
        >
          <div className="stats-grid" ref={statsRef}>
            <div className="stat-box">
              <div className="stat-number">
                {statsValues[0].toLocaleString()}+
              </div>
              <div className="stat-label">Years of Himalayan Guiding</div>
              <div className="stat-sub">
                Locally operated out of Kathmandu since 2001
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-number">
                {statsValues[1].toLocaleString()}+
              </div>
              <div className="stat-label">Trekkers Guided Safely</div>
              <div className="stat-sub">
                Across Everest, Annapurna, Manaslu &amp; Mustang
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-number">{statsValues[2]}%</div>
              <div className="stat-label">Summit &amp; Pass Success</div>
              <div className="stat-sub">
                Built around safe acclimatization schedules
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-number">
                {statsValues[3].toLocaleString()}m
              </div>
              <div className="stat-label">Kala Patthar Max Altitude</div>
              <div className="stat-sub">
                Oximeter checks &amp; 24/7 basecamp support
              </div>
            </div>
          </div>
        </section>

        {/* POPULAR TOURS IN NEPAL (NEPAL TOURS & SAFARIS) */}
        <section className="section" id="expeditions">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">
                Nepal Tours &amp; Safaris &bull; 2027 Departures
              </div>
              <h2 className="section-title">Popular Tours in Nepal</h2>
            </div>
            <div className="filter-bar" id="trekFilters">
              <Link
                href="/destinations/category/tours"
                className="filter-btn active"
                style={{ textDecoration: "none" }}
              >
                All trips &rarr;
              </Link>
            </div>
          </div>

          <div className="treks-grid" id="treksGrid">
            {(treksExpanded
              ? POPULAR_TOURS_NEPAL
              : POPULAR_TOURS_NEPAL.slice(0, 3)
            ).map((tour) => (
              <article
                key={tour.slug}
                className="trek-card"
                data-region={tour.regionKey}
              >
                <div
                  className="trek-media"
                  onClick={() =>
                    openLightbox(tour.image, tour.name, tour.regionLabel)
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tour.image} alt={tour.name} loading="lazy" />
                  <div className="trek-badges">
                    <span className="badge teal">{tour.badgePrimary}</span>
                    <span className="badge">{tour.badgeGrade}</span>
                  </div>
                  <span className="zoom-hint" aria-label="View full image">
                    &#x26F6;
                  </span>
                </div>
                <div className="trek-body">
                  <span className="trek-region">{tour.regionLabel}</span>
                  <h3 className="trek-name">
                    <Link
                      href={`/destinations/${tour.slug}`}
                      className="hover:text-[#0f766e] transition-colors"
                    >
                      {tour.name}
                    </Link>
                  </h3>
                  <p className="trek-desc">{tour.desc}</p>
                  <div className="trek-stats">
                    <div className="stat-item">
                      <span>Duration</span>
                      <strong>{tour.daysLabel}</strong>
                    </div>
                    <div className="stat-item">
                      <span>Max Elev.</span>
                      <strong>{tour.altitudeLabel}</strong>
                    </div>
                    <div className="stat-item">
                      <span>Grade</span>
                      <strong>{tour.gradeLabel}</strong>
                    </div>
                  </div>
                  <div className="trek-footer">
                    <div className="trek-price">
                      From{" "}
                      <strong>${tour.priceUsd.toLocaleString()}</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/destinations/${tour.slug}`}
                        className="text-xs font-bold text-[#0f766e] hover:underline px-2 py-1"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        className="btn-teal"
                        onClick={() =>
                          openBooking(
                            `${tour.name} (${tour.daysLabel})`,
                            tour.slug
                          )
                        }
                      >
                        Book / Inquire
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {POPULAR_TOURS_NEPAL.length > 3 && (
            <div className="treks-show-more-wrap" id="treksShowMoreWrap">
              {treksExpanded ? (
                <Link
                  href="/destinations/category/tours"
                  className="btn-show-more"
                  style={{ textDecoration: "none" }}
                >
                  See All Tours in Nepal
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn-show-more"
                  onClick={() => setTreksExpanded(true)}
                >
                  See More Tours ({POPULAR_TOURS_NEPAL.length - 3} more)
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
              )}
            </div>
          )}
        </section>

        {/* EXPLORE BY PROVINCE (7 OFFICIAL PROVINCES OF NEPAL) */}
        {provinces.length > 0 && (
          <section
            className="section province-discovery-home-section"
            id="explore-by-province"
            aria-label="Explore Nepal by Province"
          >
            <div
              className="section-header"
              style={{
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: "12px",
              }}
            >
              <div>
                <div className="section-eyebrow">
                  All Seven Provinces of Nepal &bull; Verified Routes
                </div>
                <h2 className="section-title">Explore by Province</h2>
              </div>
              <div className="filter-bar" style={{ justifyContent: "center" }}>
                <Link
                  href="/provinces"
                  className="filter-btn active"
                  style={{ textDecoration: "none" }}
                >
                  Province Directory &rarr;
                </Link>
              </div>
            </div>

            <ProvinceStepExplorer
              provinces={provinces}
              syncUrlQuery={false}
              onOpenEnquiry={openBooking}
            />
          </section>
        )}

        {/* ADVANCE BOOKING PROCEDURE (6-STEP JOURNEY MAP) */}
        <section
          className="journey-band"
          id="journey"
          aria-label="Advance Booking Procedure"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="journey-map-bg"
            src="/assets/topo-map.jpg"
            alt=""
            aria-hidden="true"
          />

          <div className="journey-inner">
            <div className="journey-intro">
              <h2>Advance Booking Procedure</h2>
              <svg
                className="journey-underline"
                viewBox="0 0 120 8"
                fill="none"
              >
                <path
                  d="M2 5.5C38 1.5 82 1.5 118 4.5"
                  stroke="#2dd4bf"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              <Link href="/payment-details" className="journey-link">
                Payment &amp; Permit Guide
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            <div className="journey-canvas" id="journeyCanvas">
              {/* Mobile Guiding Map Route (1 -> 2 -> 3 -> 4 -> 5 -> 6) */}
              <svg
                className="journey-mobile-svg"
                viewBox="0 0 360 540"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M 90 100 C 150 75, 210 75, 270 100 C 300 130, 300 175, 250 198 C 190 220, 140 225, 90 278 C 150 250, 210 250, 270 278 C 300 310, 300 355, 250 380 C 190 405, 140 410, 90 452 C 150 430, 210 430, 270 452"
                  stroke="rgba(94, 234, 212, 0.7)"
                  strokeWidth="2.4"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
                <circle cx="90" cy="100" r="5" fill="#2dd4bf" />
                <circle cx="270" cy="100" r="5" fill="#2dd4bf" />
                <circle cx="90" cy="278" r="5" fill="#2dd4bf" />
                <circle cx="270" cy="278" r="5" fill="#2dd4bf" />
                <circle cx="90" cy="452" r="5" fill="#2dd4bf" />
                <circle cx="270" cy="452" r="6" fill="#5eead4" />
              </svg>

              <svg
                className="journey-route-svg"
                viewBox="0 0 900 460"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  id="journeyRoutePath"
                  d="M 81 267 C 135 215, 175 184, 225 184 C 280 184, 315 331, 369 331 C 425 331, 460 184, 513 184 C 570 184, 605 331, 657 331 C 715 331, 755 239, 801 239"
                  stroke="rgba(255,255,255,0.72)"
                  strokeWidth="2.4"
                  strokeDasharray="7 7"
                  strokeLinecap="round"
                />
                <circle cx="81" cy="267" r="5" fill="#fb923c" />
                <circle cx="225" cy="184" r="5" fill="#fb923c" />
                <circle cx="369" cy="331" r="5" fill="#fb923c" />
                <circle cx="513" cy="184" r="5" fill="#fb923c" />
                <circle cx="657" cy="331" r="5" fill="#fb923c" />
                <circle cx="801" cy="239" r="5" fill="#fb923c" />
                {/* Directional Arrows Between Steps 1->2, 2->3, 3->4, 4->5, 5->6 */}
                <g transform="translate(153, 224) rotate(-30)">
                  <path d="M-7 -6 L5 0 L-7 6" fill="none" stroke="#fb923c" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g transform="translate(297, 257) rotate(46)">
                  <path d="M-7 -6 L5 0 L-7 6" fill="none" stroke="#fb923c" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g transform="translate(441, 257) rotate(-46)">
                  <path d="M-7 -6 L5 0 L-7 6" fill="none" stroke="#fb923c" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g transform="translate(585, 257) rotate(46)">
                  <path d="M-7 -6 L5 0 L-7 6" fill="none" stroke="#fb923c" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g transform="translate(729, 285) rotate(-32)">
                  <path d="M-7 -6 L5 0 L-7 6" fill="none" stroke="#fb923c" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g transform="translate(742, 232) rotate(-18)">
                  <path
                    d="M0 -8 L4 2 L14 6 L4 8 L2 14 L-1 8 L-10 7 L-1 3 Z"
                    fill="#5eead4"
                  />
                </g>
              </svg>

              {/* Step 1: Enquiry & Selection (uses previous Step 4 plane/route image) */}
              <div
                className="map-pin pin-1"
                onClick={() =>
                  openLightbox(
                    "/assets/step_airport_plane.jpg",
                    "Step 01 • Enquiry & Selection",
                    "Choose route and dates for your Himalayan expedition"
                  )
                }
              >
                <div className="pin-drop">
                  <div className="pin-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/step_airport_plane.jpg"
                      alt="Enquiry and Selection"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="pin-label">
                  <strong>Step 01</strong>
                  <span>Enquiry &amp; Selection</span>
                  <small>Choose route and dates</small>
                </div>
              </div>

              {/* Step 2: Deposit Paid (dollar with both hands) */}
              <div
                className="map-pin pin-2"
                onClick={() =>
                  openLightbox(
                    "/assets/step-deposit-hand.jpg",
                    "Step 02 • Deposit Paid",
                    "Deposit paid to confirm your booking and lock permits"
                  )
                }
              >
                <div className="pin-drop">
                  <div className="pin-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/step-deposit-hand.jpg"
                      alt="Deposit Paid"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="pin-label">
                  <strong>Step 02</strong>
                  <span>Deposit Paid</span>
                </div>
              </div>

              {/* Step 3: Documents Sent */}
              <div
                className="map-pin pin-3"
                onClick={() =>
                  openLightbox(
                    "/assets/step-documents-sent.jpg",
                    "Step 03 • Documents Sent",
                    "≥ 60 days prior · submit passport scan & passport-size photo"
                  )
                }
              >
                <div className="pin-drop">
                  <div className="pin-photo" style={{ background: "#ffffff" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/step-documents-sent.jpg"
                      alt="Documents Sent"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="pin-label">
                  <strong>Step 03</strong>
                  <span>Documents Sent</span>
                  <small>&ge; 60 days prior &middot; passport &amp; photo</small>
                </div>
              </div>

              {/* Step 4: Travel Invitation Letter (passport image) */}
              <div
                className="map-pin pin-4"
                onClick={() =>
                  openLightbox(
                    "/assets/step-passport-letter.jpg",
                    "Step 04 • Travel Invitation Letter",
                    "Applied for and issued by CIPSC (typically 3–4 weeks)"
                  )
                }
              >
                <div className="pin-drop">
                  <div className="pin-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/step-passport-letter.jpg"
                      alt="Travel Invitation Letter"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="pin-label">
                  <strong>Step 04</strong>
                  <span>Travel Invitation Letter</span>
                  <small>Applied for and issued by CIPSC</small>
                </div>
              </div>

              {/* Step 5: Balance Paid (2 handshaked hands + green tick) */}
              <div
                className="map-pin pin-5"
                onClick={() =>
                  openLightbox(
                    "/assets/step-balance-paid.jpg",
                    "Step 05 • Balance Paid",
                    "≥ 10 days prior to departure"
                  )
                }
              >
                <div className="pin-drop">
                  <div className="pin-photo" style={{ background: "#ffffff" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/step-balance-paid.jpg"
                      alt="Balance Paid"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="pin-label">
                  <strong>Step 05</strong>
                  <span>Balance Paid</span>
                  <small>&ge; 10 days prior to departure</small>
                </div>
              </div>

              {/* Step 6: Briefing & Departure (boarding departure image) */}
              <div
                className="map-pin pin-6"
                onClick={() =>
                  openLightbox(
                    "/assets/step-briefing-departure.jpg",
                    "Step 06 • Briefing & Departure",
                    "Kathmandu/Lucknow send-off & pre-expedition briefing"
                  )
                }
              >
                <div className="pin-drop">
                  <div className="pin-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/step-briefing-departure.jpg"
                      alt="Briefing and Departure"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="pin-label">
                  <strong>Step 06</strong>
                  <span>Briefing &amp; Departure</span>
                  <small>Kathmandu/Lucknow send-off</small>
                </div>
              </div>

              <svg
                className="journey-compass"
                viewBox="0 0 100 100"
                fill="none"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <circle cx="50" cy="50" r="32" stroke="#ffffff" strokeWidth="1" />
                <path
                  d="M50 10 L56 44 L90 50 L56 56 L50 90 L44 56 L10 50 L44 44 Z"
                  stroke="#5eead4"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>
        </section>

        {/* HIMALAYAN TREKKING PACKAGES (5-CARD AUTO-SWAP SHOWCASE) */}
        <section
          ref={heliSectionRef}
          className="heli-showcase"
          id="helicopter"
          onMouseEnter={() => {
            heliPausedRef.current = true;
          }}
          onMouseLeave={() => {
            heliPausedRef.current = false;
          }}
        >
          <div className="heli-header">
            <div>
              <div className="section-eyebrow">
                Best-Selling Nepal Treks &bull; {allTrekkingShowcase.length}{" "}
                Routes
              </div>
              <h2 className="section-title">Himalayan Trekking Packages</h2>
            </div>
          </div>

          <div className="heli-fan" id="heliFan">
            {visibleTrekkingWindow.map((item, idx) => (
              <article
                key={`${item.slug}-${idx}`}
                className={`heli-card${idx === 2 ? " active" : ""}`}
              >
                <div
                  className="heli-photo"
                  onClick={() =>
                    openLightbox(
                      item.image,
                      item.lightboxTitle,
                      item.lightboxSub
                    )
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.title} loading="lazy" />
                  <span className="heli-tag">{item.tag}</span>
                </div>
                <div className="heli-meta">
                  <h3>{item.title}</h3>
                  <div className="heli-price-row">
                    <span className="heli-price">{item.price}</span>
                    <Link
                      href={`/destinations/${item.slug}`}
                      className="heli-see-more"
                      style={{ textDecoration: "none" }}
                    >
                      View Trek
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="heli-controls">
            <button
              type="button"
              className="heli-arrow-btn"
              onClick={() =>
                setHeliIdx(
                  (i) =>
                    (i - 1 + allTrekkingShowcase.length) %
                    allTrekkingShowcase.length
                )
              }
              aria-label="Previous trekking package"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <div className="heli-dots" style={{ marginTop: 0 }}>
              {allTrekkingShowcase.slice(0, 8).map((item, idx) => (
                <button
                  key={item.slug}
                  type="button"
                  className={`heli-dot${
                    heliIdx % Math.min(8, allTrekkingShowcase.length) === idx
                      ? " active"
                      : ""
                  }`}
                  onClick={() => setHeliIdx(idx)}
                  aria-label={`Show package ${idx + 1}`}
                />
              ))}
            </div>
            <button
              type="button"
              className="heli-arrow-btn"
              onClick={() =>
                setHeliIdx((i) => (i + 1) % allTrekkingShowcase.length)
              }
              aria-label="Next trekking package"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </section>

        {/* CULTURAL TOURS (2-TO-4 SPLIT ANIMATION) & WHY GO NEPAL EXPEDITION */}
        <section className="section-alt" id="culture">
          <div className="section">
            <div className="culture-panel">
              <h2 className="culture-panel-title">
                Cultural &amp; <span>Heritage Tours</span>
              </h2>

              <div
                ref={cultureStageRef}
                className={`culture-stage${cultureSplit ? " is-split" : ""}`}
              >
                <div
                  className="culture-left-card"
                  onClick={() => openBooking("Cultural & Heritage Tours")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/trek-langtang.jpg"
                    alt="Himalayan Cultural & Heritage Tours"
                    loading="lazy"
                  />
                  <div className="culture-left-content">
                    <h3>
                      Beyond the <span>High Passes</span>
                    </h3>
                    <button className="culture-explore-btn" type="button">
                      Explore All
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="culture-right-stage">
                  <Link
                    href="/destinations/kathmandu-heritage-day-tour"
                    className="culture-right-cover"
                    style={{ display: "block", textDecoration: "none", color: "inherit" }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/stupa-boudhanath.jpg"
                      alt="UNESCO Heritage Kathmandu"
                      loading="lazy"
                    />
                    <div>
                      <h3>
                        UNESCO
                        <br />
                        Heritage
                      </h3>
                      <span>Kathmandu &bull; 1–3 Days</span>
                    </div>
                  </Link>

                  <div className="culture-split-grid">
                    <Link
                      href="/destinations/kathmandu-heritage-day-tour"
                      className="culture-mini-card"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/assets/stupa-boudhanath.jpg"
                        alt="Boudhanath Stupa"
                        loading="lazy"
                      />
                      <div className="culture-mini-meta">
                        <strong>UNESCO Heritage</strong>
                        <span>Kathmandu &bull; 1–3 Days</span>
                      </div>
                    </Link>

                    <Link
                      href="/destinations/pokhara-sarangkot-tour"
                      className="culture-mini-card"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/assets/nepal-culture.jpg"
                        alt="Phewa Lake Pokhara"
                        loading="lazy"
                      />
                      <div className="culture-mini-meta">
                        <strong>Phewa Lake</strong>
                        <span>Pokhara &bull; 2–4 Days</span>
                      </div>
                    </Link>

                    <Link
                      href="/destinations/kathmandu-valley-heritage-tour"
                      className="culture-mini-card"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/assets/kathmandu_culture.jpg"
                        alt="Kathmandu Valley"
                        loading="lazy"
                      />
                      <div className="culture-mini-meta">
                        <strong>Kathmandu Valley</strong>
                        <span>Ancient Temples</span>
                      </div>
                    </Link>

                    <Link
                      href="/destinations/everest-base-camp-trek"
                      className="culture-mini-card"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/assets/why-travel-leaders.jpg"
                        alt="Sherpa Guides"
                        loading="lazy"
                      />
                      <div className="culture-mini-meta">
                        <strong>Sherpa Culture</strong>
                        <span>Local Stewardship</span>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* WHY GO NEPAL EXPEDITION (3x2 ICON GRID) */}
            <div className="why-section-wrap" id="why-us">
              <div className="why-header">
                <h2 className="section-title">Why Go Nepal Expedition</h2>
                <div
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#0f766e",
                    marginTop: "8px",
                    marginBottom: "6px",
                    letterSpacing: "0.01em",
                  }}
                >
                  Safe Acclimatization, Local Heart.
                </div>
                <p className="section-lead">
                  Operated directly from Kathmandu since 2001—combining
                  medical-grade high-altitude safety with authentic Sherpa
                  hospitality and transparent local pricing.
                </p>
              </div>

              <div className="why-icon-grid">
                <article className="why-card">
                  <div className="why-card-top">
                    <div className="why-icon-box" aria-hidden="true">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                      </svg>
                    </div>
                    <span className="why-metric-pill">
                      <span className="why-step-num">01</span> 100% Local Direct
                    </span>
                  </div>
                  <h3>Direct Kathmandu Operator</h3>
                  <p>
                    Book straight with our Kathmandu expedition team—no overseas
                    agency markups, middlemen, or subcontracted guides.
                  </p>
                </article>

                <article className="why-card">
                  <div className="why-card-top">
                    <div className="why-icon-box" aria-hidden="true">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                      </svg>
                    </div>
                    <span className="why-metric-pill">
                      <span className="why-step-num">02</span> 98% Pass Success
                    </span>
                  </div>
                  <h3>Scientific Acclimatization</h3>
                  <p>
                    Paced elevation profiles with built-in rest days and
                    twice-daily pulse-oximeter oxygen checks above 3,000 meters.
                  </p>
                </article>

                <article className="why-card">
                  <div className="why-card-top">
                    <div className="why-icon-box" aria-hidden="true">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="M9 12l2 2 4-4" />
                      </svg>
                    </div>
                    <span className="why-metric-pill">
                      <span className="why-step-num">03</span> 4:1 Guide Ratio
                    </span>
                  </div>
                  <h3>Licensed Sherpa Leadership</h3>
                  <p>
                    Government-licensed, Wilderness First Aid trained mountain
                    leaders born and raised in Nepal’s high valleys.
                  </p>
                </article>

                <article className="why-card">
                  <div className="why-card-top">
                    <div className="why-icon-box" aria-hidden="true">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="4" y="4" width="16" height="16" rx="3" />
                        <path d="M9 12l2 2 4-4" />
                      </svg>
                    </div>
                    <span className="why-metric-pill">
                      <span className="why-step-num">04</span> All Gear Provided
                    </span>
                  </div>
                  <h3>Permits &amp; Expedition Kit Included</h3>
                  <p>
                    TIMS &amp; National Park permits, -15&deg;C sleeping bag,
                    800-fill down jacket, and expedition duffel bag ready on
                    arrival.
                  </p>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* SHORT ON TIME? (1-DAY TOURS & SHORTEST TREKS) */}
        {(() => {
          const SHORT_TRIP_PRESETS = [
            {
              slug: "everest-base-camp-helicopter-tour",
              name: "Everest Base Camp Helicopter Tour",
              regionLabel: "Everest region · 1-Day Heli Landing",
              kindLabel: "1 Day Tour",
              days: 1,
              maxAltitude: 5545,
              priceUsd: 1250,
              image: "/assets/heli-everest.jpg",
            },
            {
              slug: "kathmandu-heritage-day-tour",
              name: "Kathmandu Heritage Day Tour",
              regionLabel: "Kathmandu Valley · UNESCO Sites",
              kindLabel: "1 Day Tour",
              days: 1,
              maxAltitude: 1400,
              priceUsd: 95,
              image: "/assets/tour-ktm-valley-heritage.jpg",
            },
            {
              slug: "australian-camp-trek",
              name: "Australian Camp Trek",
              regionLabel: "Annapurna region · Short Ridge Trek",
              kindLabel: "3 Day Trek",
              days: 3,
              maxAltitude: 2060,
              priceUsd: 260,
              image: "/assets/tour-heritage-lakes.jpg",
            },
            {
              slug: "pokhara-sarangkot-tour",
              name: "Pokhara & Sarangkot Tour",
              regionLabel: "Pokhara Valley · Lakeside & Sunrise",
              kindLabel: "4 Day Tour",
              days: 4,
              maxAltitude: 1600,
              priceUsd: 490,
              image: "/assets/pokhara-phewa-upright.jpg",
            },
            {
              slug: "ghorepani-poon-hill-trek",
              name: "Ghorepani Poon Hill Trek",
              regionLabel: "Annapurna region",
              kindLabel: "5 Day Trek",
              days: 5,
              maxAltitude: 3210,
              priceUsd: 450,
              image: "/images/trips/annapurna.jpg",
            },
            {
              slug: "mardi-himal-trek",
              name: "Mardi Himal Trek",
              regionLabel: "Annapurna region",
              kindLabel: "7 Day Trek",
              days: 7,
              maxAltitude: 4500,
              priceUsd: 620,
              image: "/assets/annapurna_abc_hero.jpg",
            },
          ];

          const dbBySlug = new Map(dbTrips.map((t) => [t.slug, t]));
          const rows = SHORT_TRIP_PRESETS.map((preset) => {
            const match = dbBySlug.get(preset.slug);
            if (!match) return preset;
            const usd =
              match.priceUsd && match.priceUsd > 0
                ? match.priceUsd
                : match.price <= 15000
                ? match.price
                : preset.priceUsd;
            return {
              ...preset,
              days: match.days || preset.days,
              maxAltitude: match.maxAltitude || preset.maxAltitude,
              priceUsd: usd,
            };
          });

          return (
            <section
              className="short-trips-section"
              aria-label="Short on time trips"
            >
              <div className="short-trips-wrap">
                <div className="short-trips-head">
                  <h2>
                    Shortest Routes <span>by Our Guide</span>
                  </h2>
                  <p>
                    Short on time? Book a 1-day tour, helicopter landing, or
                    Nepal trek of 7 days or less from Kathmandu or Pokhara.
                    Day-by-day itineraries, max altitude and fixed prices for
                    each trip.
                  </p>
                </div>

                <div className="short-trips-card">
                  {rows.map((item, idx) => (
                    <div
                      key={item.slug}
                      className={`short-trip-row${
                        idx >= 3 && !showAllShortRoutes
                          ? " short-trip-row-mobile-hidden"
                          : ""
                      }`}
                    >
                      <div className="short-days-badge">
                        <div className="short-days-top">
                          {item.days === 1 ? "DAY 1" : "DAYS"}
                        </div>
                        <div className="short-days-num">{item.days}</div>
                        <div className="short-days-kind">{item.kindLabel}</div>
                      </div>

                      <div className="short-trip-thumb">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                        />
                      </div>

                      <div className="short-trip-info">
                        <strong>{item.name}</strong>
                        <span>{item.regionLabel}</span>
                      </div>

                      <div className="short-trip-stat">
                        <span>Max altitude</span>
                        <strong>
                          {item.maxAltitude.toLocaleString("en-US")} m
                        </strong>
                      </div>

                      <div className="short-trip-price">
                        <span>From</span>
                        <strong>
                          US$ {item.priceUsd.toLocaleString("en-US")}
                        </strong>
                      </div>

                      <Link
                        href={`/destinations/${item.slug}`}
                        className="short-trip-cta"
                      >
                        View available dates
                      </Link>
                    </div>
                  ))}
                  {rows.length > 3 && (
                    <div className="short-trips-mobile-more">
                      <button
                        type="button"
                        onClick={() => setShowAllShortRoutes((prev) => !prev)}
                        className="short-trips-more-btn"
                      >
                        {showAllShortRoutes
                          ? "Show Less ↑"
                          : `See More (${rows.length - 3} more) ↓`}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })()}

        {/* TRAVELER BLOGS SECTION */}
        <section
          className="blog-section"
          id="diaries"
          aria-label="Traveler Blogs"
        >
          <div className="blog-inner">
            <div className="blog-header">
              <div>
                <div className="section-eyebrow">
                  Himalayan Stories &amp; Trail Guides
                </div>
                <h2 className="section-title">Traveler Blogs</h2>
              </div>
              <Link href="/journal" className="btn-teal">
                Read All Articles
              </Link>
            </div>

            <div className="blog-grid-2x2">
              {blogCards.map((b) => (
                <article key={b.title} className="blog-article">
                  <div
                    className="blog-thumb"
                    onClick={() =>
                      openLightbox(b.image, b.title, `${b.author} • ${b.meta}`)
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.image} alt={b.title} loading="lazy" />
                  </div>
                  <div className="blog-content">
                    <div className="blog-meta">
                      <span className="blog-tag">{b.tag}</span>
                      <span>{b.meta}</span>
                    </div>
                    <h3>
                      <Link
                        href={`/journal/${b.slug}`}
                        className="hover:text-[#0f766e] transition-colors"
                      >
                        {b.title}
                      </Link>
                    </h3>
                    <p>{b.excerpt}</p>
                    <div className="blog-foot">
                      <span className="blog-author">{b.author}</span>
                      <Link
                        href={`/journal/${b.slug}`}
                        className="blog-read-btn"
                      >
                        Read Article &rarr;
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* WHAT OUR CLIENTS SAY (EXACT REFERENCE LAYOUT IN WEBSITE TEAL/NAVY THEME) */}
        {(() => {
          const activeReview =
            CLIENT_TESTIMONIALS[clientReviewIdx] ?? CLIENT_TESTIMONIALS[0];
          const totalCount = CLIENT_TESTIMONIALS.length;
          return (
            <section
              className="clients-say-section"
              aria-label="What Our Clients Say"
            >
              <div className="clients-say-wrap">
                <div className="clients-say-head">
                  <div>
                    <span className="clients-say-eyebrow">
                      Travelers&apos; Experience Tales
                    </span>
                    <h2 className="clients-say-title">
                      What Our Clients <span>Say</span>
                    </h2>
                    <div className="clients-say-rating-row">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#0f766e"
                        strokeWidth="2.2"
                      >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="M9 12l2 2 4-4" />
                      </svg>
                      <strong>4.9 / 5</strong>
                      <span className="clients-say-stars">★★★★★</span>
                      <span>Based on 847 verified reviews</span>
                    </div>
                  </div>

                  <Link href="/reviews" className="clients-write-btn">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                    Write a Review
                  </Link>
                </div>

                <div className="clients-say-stage">
                  {/* Left Photo */}
                  <div className="clients-photo-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeReview.image}
                      alt={activeReview.tripName}
                      loading="lazy"
                    />
                    <span className="clients-photo-tag">
                      <i />
                      {activeReview.tripName}
                    </span>
                  </div>

                  {/* Right Platform Ratings + Overlapping Review Card + Controls */}
                  <div className="clients-right-col">
                    <div className="clients-platforms-bar">
                      <div className="clients-platform-item">
                        <span className="clients-platform-name">
                          <span
                            style={{
                              width: "18px",
                              height: "18px",
                              borderRadius: "50%",
                              background: "#00AA6C",
                              color: "#ffffff",
                              fontSize: "10px",
                              fontWeight: 900,
                              display: "inline-grid",
                              placeItems: "center",
                            }}
                          >
                            ●
                          </span>
                          TripAdvisor
                        </span>
                        <span className="clients-platform-score">
                          <span style={{ color: "#00AA6C", letterSpacing: "1px" }}>
                            ●●●●●
                          </span>{" "}
                          <strong>5.0</strong> · 142 reviews
                        </span>
                      </div>

                      <div className="clients-platform-item">
                        <span className="clients-platform-name">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              fill="#4285F4"
                              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.8c2.2-2.1 3.6-5.1 3.6-8.7z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 24c3.2 0 6-1.1 8-2.9l-3.8-3c-1.1.7-2.5 1.2-4.2 1.2-3.2 0-5.9-2.2-6.9-5.1H1.2v3.1C3.2 21.3 7.3 24 12 24z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.1 14.2c-.3-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l3.9-3.1z"
                            />
                            <path
                              fill="#EA4335"
                              d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l3.9 3.1c1-2.9 3.7-5 6.9-5z"
                            />
                          </svg>
                          Google
                        </span>
                        <span className="clients-platform-score">
                          <span style={{ color: "#f59e0b" }}>★★★★★</span>{" "}
                          <strong>4.9</strong> · 389 reviews
                        </span>
                      </div>

                      <div className="clients-platform-item">
                        <span className="clients-platform-name">
                          <span
                            style={{
                              width: "18px",
                              height: "18px",
                              borderRadius: "50%",
                              background: "#1877F2",
                              color: "#ffffff",
                              fontSize: "12px",
                              fontWeight: 900,
                              display: "inline-grid",
                              placeItems: "center",
                            }}
                          >
                            f
                          </span>
                          Facebook
                        </span>
                        <span className="clients-platform-score">
                          <span style={{ color: "#f59e0b" }}>★★★★★</span>{" "}
                          <strong>4.8</strong> · 316 reviews
                        </span>
                      </div>
                    </div>

                    <article className="clients-review-card">
                      <div className="clients-card-top">
                        <span className="clients-say-stars">★★★★★</span>
                        <span className="clients-source-pill">
                          {activeReview.platform}
                        </span>
                      </div>

                      <h3>{activeReview.headline}</h3>
                      <p>
                        {clientReviewExpanded
                          ? activeReview.fullText
                          : activeReview.excerpt}
                      </p>

                      <div className="clients-card-foot">
                        <button
                          type="button"
                          className="clients-readmore-btn"
                          onClick={() =>
                            setClientReviewExpanded((prev) => !prev)
                          }
                        >
                          {clientReviewExpanded ? "show less −" : "read more +"}
                        </button>
                        <Link
                          href={`/destinations/${activeReview.tripSlug}`}
                          className="clients-trip-link"
                        >
                          View {activeReview.tripName} &rarr;
                        </Link>
                      </div>
                    </article>

                    <div className="clients-bottom-bar">
                      <div className="clients-author-wrap">
                        <div className="clients-avatar">
                          {activeReview.initials}
                          <span className="clients-avatar-check">✓</span>
                        </div>
                        <div className="clients-author-meta">
                          <strong>{activeReview.author}</strong>
                          <span>{activeReview.meta}</span>
                        </div>
                      </div>

                      <div className="clients-nav-controls">
                        <span className="clients-counter">
                          0{clientReviewIdx + 1} / 0{totalCount}
                        </span>
                        <button
                          type="button"
                          className="clients-nav-btn"
                          aria-label="Previous client review"
                          onClick={() => {
                            setClientReviewExpanded(false);
                            setClientReviewIdx(
                              (prev) => (prev - 1 + totalCount) % totalCount
                            );
                          }}
                        >
                          &larr;
                        </button>
                        <button
                          type="button"
                          className="clients-nav-btn"
                          aria-label="Next client review"
                          onClick={() => {
                            setClientReviewExpanded(false);
                            setClientReviewIdx(
                              (prev) => (prev + 1) % totalCount
                            );
                          }}
                        >
                          &rarr;
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })()}
        {/* VEHICLE RENTAL PREVIEW SECTION */}
        <section
          id="vehicle-rental"
          className="section-alt"
          style={{
            padding: "76px 0",
            background: "#f4f7f9",
            borderTop: "1px solid #e2e8f0",
          }}
        >
          <div
            style={{
              maxWidth: "1280px",
              margin: "0 auto",
              padding: "0 28px",
            }}
          >
            <div
              style={{
                textAlign: "center",
                maxWidth: "720px",
                margin: "0 auto 36px",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  fontSize: "11px",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#0f766e",
                  background: "rgba(15, 118, 110, 0.1)",
                  border: "1px solid rgba(15, 118, 110, 0.22)",
                  borderRadius: "999px",
                  padding: "5px 12px",
                  marginBottom: "12px",
                }}
              >
                Tourism Transportation • Chauffeur-Driven
              </span>
              <h2
                style={{
                  fontFamily: "var(--font-display, Georgia, serif)",
                  fontSize: "clamp(1.9rem, 3.2vw, 2.65rem)",
                  lineHeight: 1.12,
                  color: "#0f1c2e",
                  margin: "0 0 10px",
                }}
              >
                Vehicle Rental in Nepal
              </h2>
              <p
                style={{
                  fontSize: "0.96rem",
                  lineHeight: 1.6,
                  color: "#475569",
                  margin: "0 auto",
                }}
              >
                Reliable 4WD jeeps, luxury SUVs, Hiace vans, Coaster minibuses,
                and deluxe tourist buses with experienced mountain drivers for
                airport transfers, sightseeing tours, and trekking gateways.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                gap: "30px",
              }}
            >
              {[
                {
                  slug: "mahindra-scorpio-4wd-jeep",
                  category: "4WD Jeeps & SUVs",
                  name: "Mahindra Scorpio 4WD Jeep",
                  capacity: "Up to 6 Passengers • 4WD",
                  image: "/assets/vehicle-rental-hero-hd.jpg",
                },
                {
                  slug: "toyota-land-cruiser-prado-suv",
                  category: "Premium SUVs",
                  name: "Toyota Land Cruiser Prado",
                  capacity: "Up to 5 Passengers • Full-Time 4WD",
                  image: "/assets/vehicle-land-cruiser-prado.jpg",
                },
                {
                  slug: "toyota-hiace-tourist-van",
                  category: "Vans & Hiace",
                  name: "Toyota Hiace Tourist Van",
                  capacity: "Up to 14 Passengers • A/C Van",
                  image: "/assets/vehicle-toyota-hiace.jpg",
                },
              ].map((vehicle) => (
                <article
                  key={vehicle.slug}
                  className="group"
                  style={{
                    background: "transparent",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Link
                    href={`/vehicle-rental/${vehicle.slug}`}
                    style={{
                      display: "block",
                      position: "relative",
                      height: "235px",
                      overflow: "hidden",
                      borderRadius: "0",
                      boxShadow: "0 14px 32px rgba(15, 28, 46, 0.1)",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={vehicle.image}
                      alt={vehicle.name}
                      className="transition-transform duration-500 ease-out group-hover:scale-105"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </Link>
                  <div
                    style={{
                      padding: "16px 2px 4px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#0f766e",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      <span>{vehicle.category}</span>
                      <span style={{ color: "#94a3b8" }}>&bull;</span>
                      <span style={{ color: "#64748b", fontWeight: 600 }}>
                        {vehicle.capacity}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        justifyContent: "space-between",
                        gap: "12px",
                      }}
                    >
                      <h3
                        style={{
                          fontSize: "1.18rem",
                          fontWeight: 800,
                          color: "#0f1c2e",
                          margin: 0,
                          letterSpacing: "-0.01em",
                        }}
                      >
                        <Link
                          href={`/vehicle-rental/${vehicle.slug}`}
                          style={{ color: "inherit", textDecoration: "none" }}
                        >
                          {vehicle.name}
                        </Link>
                      </h3>
                      <Link
                        href={`/vehicle-rental/${vehicle.slug}`}
                        style={{
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          color: "#0f766e",
                          textDecoration: "none",
                          whiteSpace: "nowrap",
                        }}
                      >
                        View Details &rarr;
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div style={{ textAlign: "center", marginTop: "36px" }}>
              <Link
                href="/vehicle-rental"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "13px 28px",
                  borderRadius: "999px",
                  background: "#0f766e",
                  color: "#ffffff",
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  textDecoration: "none",
                  boxShadow: "0 10px 24px rgba(15, 118, 110, 0.22)",
                  whiteSpace: "nowrap",
                }}
              >
                See All Vehicles <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 4. HALF-PAGE REAL HIMALAYAN MOUNTAIN PHOTO FOOTER */}
      <footer className="site-footer">
        <div className="footer-mountain-art" aria-hidden="true">
          <div className="footer-mountain-photo" />
          <div className="footer-mountain-tint" />
        </div>

        <div className="footer-base-band">
          <div className="footer-content-wrap">
            <div className="footer-main-grid">
              <div className="footer-col">
                <h4>Explore</h4>
                <div className="footer-col-line" />
                <ul>
                  <li>
                    <a
                      href="#top"
                      onClick={(e) => {
                        e.preventDefault();
                        openBooking("General Trek Inquiry");
                      }}
                    >
                      Contact us
                    </a>
                  </li>
                  <li>
                    <a href="#journey">Journey Map</a>
                  </li>
                  <li>
                    <Link href="/destinations">All Treks &amp; Regions</Link>
                  </li>
                </ul>
              </div>

              <div className="footer-col">
                <h4>Treks</h4>
                <div className="footer-col-line" />
                <ul>
                  <li>
                    <Link href="/destinations/everest-base-camp-trek">
                      Everest &amp; Annapurna
                    </Link>
                  </li>
                  <li>
                    <Link href="/journal">Our Blog</Link>
                  </li>
                  <li>
                    <a href="#helicopter">Heli &amp; Luxury</a>
                  </li>
                </ul>
              </div>

              <div className="footer-col">
                <h4>Policies</h4>
                <div className="footer-col-line" />
                <ul>
                  <li>
                    <a href="#why-us">Safety Charter</a>
                  </li>
                  <li>
                    <Link href="/guides">Travel Guides</Link>
                  </li>
                </ul>
              </div>

              <div className="footer-socials">
                <a
                  href={`mailto:${settings.contactEmail || "info@gonepaltravels.com"}`}
                  className="footer-social-btn"
                  aria-label="Email Go Nepal Expedition"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.2-8 5-8-5V6l8 5 8-5v2.2z" />
                  </svg>
                </a>
                <a
                  href={settings.facebookUrl || "https://www.facebook.com/GoNepalTravel"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Facebook"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                  </svg>
                </a>
                <a
                  href={settings.instagramUrl || "https://www.instagram.com/go_nepal_travel"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Instagram"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
              </div>

              <div className="footer-contact-col">
                <h4>GoNepal Tours and Travel Pvt. Ltd.</h4>
                <div className="footer-contact-row">
                  <span>{settings.officeAddress || "Shainen Marge, Bobe Planning, Bhaktapur, Nepal"}</span>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 3L3 10.53v.98l6.84 2.65L12.48 21h.98L21 3z" />
                  </svg>
                </div>
                <div className="footer-contact-row">
                  <a href="https://wa.me/9779823456678" target="_blank" rel="noopener noreferrer">
                    WhatsApp / Call: {settings.contactPhone || "+977 9823456678"}
                  </a>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
                  </svg>
                </div>
                <div className="footer-contact-row">
                  <span>
                    Alt:{" "}
                    <a href="tel:+9779851138342">+977 9851138342</a>
                    {" · "}
                    <a href="tel:+9779706258885">+977 9706258885</a>
                  </span>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
                  </svg>
                </div>
                <div className="footer-contact-row">
                  <a
                    href={`mailto:${settings.contactEmail || "info@gonepaltravels.com"}`}
                  >
                    email: {settings.contactEmail || "info@gonepaltravels.com"}
                  </a>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="footer-bottom-bar">
              <a href="#top" className="footer-wordmark">
                Go<span>Nepal</span>
                <sup>&reg;</sup>
              </a>

              <div className="footer-legal-links">
                <a href="#why-us">Expedition Safety Charter</a>
                <Link href="/login">Traveler Login</Link>
                <Link href="/account">My Bookings</Link>
              </div>

              <div
                className="footer-payments"
                aria-label="Accepted Payment Methods"
              >
                <span className="pay-badge" title="Mastercard">
                  <svg width="30" height="19" viewBox="0 0 30 19" fill="none">
                    <circle cx="11" cy="9.5" r="7.5" fill="#eb001b" />
                    <circle
                      cx="19"
                      cy="9.5"
                      r="7.5"
                      fill="#f79e1b"
                      fillOpacity="0.9"
                    />
                  </svg>
                </span>
                <span className="pay-badge" title="Visa">
                  <svg width="36" height="16" viewBox="0 0 36 16" fill="none">
                    <text
                      x="1"
                      y="13"
                      fill="#2566af"
                      fontFamily="Arial, sans-serif"
                      fontWeight="900"
                      fontStyle="italic"
                      fontSize="13"
                    >
                      VISA
                    </text>
                  </svg>
                </span>
                <span className="pay-badge" title="PayPal">
                  <svg width="20" height="19" viewBox="0 0 20 19" fill="none">
                    <path
                      d="M6.5 2.5h5.2c2.5 0 4 1.3 3.7 3.6-.3 2.6-2.1 4-4.7 4H8.4L7.5 15H4.3L6.5 2.5z"
                      fill="#003087"
                    />
                    <path
                      d="M8.3 5.2h4.4c2.1 0 3.3 1.1 3.1 3.1-.3 2.2-1.8 3.4-4 3.4H9.9L9.1 16.5H6.4L8.3 5.2z"
                      fill="#009cde"
                      fillOpacity="0.85"
                    />
                  </svg>
                </span>
                <span className="pay-badge" title="American Express">
                  <svg width="24" height="18" viewBox="0 0 24 18" fill="none">
                    <rect
                      x="1"
                      y="1"
                      width="22"
                      height="16"
                      rx="2.5"
                      fill="#2e77bc"
                    />
                    <text
                      x="12"
                      y="11.5"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontFamily="Arial, sans-serif"
                      fontWeight="800"
                      fontSize="6.2"
                    >
                      AMEX
                    </text>
                  </svg>
                </span>
              </div>

              <div className="footer-copy">
                Locally operated in Kathmandu. All rights reserved to Go Nepal
                Expedition
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* LIGHTBOX POPUP */}
      <div
        className={`lightbox-backdrop${lightbox.open ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setLightbox((l) => ({ ...l, open: false }));
          }
        }}
      >
        <div className="lightbox-box">
          <button
            type="button"
            className="close-btn"
            onClick={() => setLightbox((l) => ({ ...l, open: false }))}
            aria-label="Close image popup"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <div className="lightbox-img-wrap">
            {lightbox.src && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={lightbox.src} alt={lightbox.title} />
            )}
          </div>
          <div className="lightbox-caption">
            <h4>{lightbox.title}</h4>
            <span>{lightbox.sub}</span>
          </div>
        </div>
      </div>

      {/* LIVE DATABASE BOOKING / INQUIRY MODAL */}
      <div
        className={`modal-backdrop${bookingModal.open ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setBookingModal((m) => ({ ...m, open: false }));
          }
        }}
      >
        <div className="modal-panel">
          <button
            type="button"
            className="close-btn"
            onClick={() => setBookingModal((m) => ({ ...m, open: false }))}
            aria-label="Close modal"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <h3>Plan Your Nepal Trek</h3>
          <p>
            Send your preferred dates and group size. Saved directly to our
            Kathmandu operations desk—specialists reply within 12 hours.
          </p>

          {inquiryResult?.ok ? (
            <div className="rounded-2xl bg-[#eaf2f4] border border-[#0f766e]/25 p-5 space-y-3 text-center">
              <div className="text-xs font-bold uppercase tracking-widest text-[#0f766e]">
                Inquiry Logged in Kathmandu Desk
              </div>
              <div className="text-lg font-bold text-[#0f1c2e]">
                Reference: {inquiryResult.reference}
              </div>
              <p className="text-xs text-slate-600">
                Our Sherpa coordination team has received your inquiry for{" "}
                <strong>{bookingModal.trekName}</strong>.
              </p>
              <button
                type="button"
                className="btn-teal"
                onClick={() => setBookingModal((m) => ({ ...m, open: false }))}
              >
                Done
              </button>
            </div>
          ) : (
            <form className="modal-form" onSubmit={handleBookingSubmit}>
              {inquiryResult?.error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {inquiryResult.error}
                </div>
              )}
              <input type="text" value={bookingModal.trekName} readOnly />
              <input
                type="text"
                placeholder="Your Full Name"
                required
                value={formFullName}
                onChange={(e) => setFormFullName(e.target.value)}
              />
              <input
                type="email"
                placeholder="Email Address"
                required
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="tel"
                  placeholder="Phone / WhatsApp"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                />
                <input
                  type="number"
                  min={1}
                  max={30}
                  placeholder="Group Size"
                  value={formGroupSize}
                  onChange={(e) => setFormGroupSize(e.target.value)}
                />
              </div>
              <select
                required
                value={formSeason}
                onChange={(e) => setFormSeason(e.target.value)}
              >
                <option value="">Preferred Trekking Season</option>
                <option>Spring (March – May)</option>
                <option>Autumn (September – November)</option>
                <option>Winter / Monsoon Mustang (Dec – Feb / Jun – Aug)</option>
              </select>
              <input
                type="text"
                placeholder="Optional dates or custom notes"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
              />
              <button
                type="submit"
                disabled={submittingInquiry}
                className="btn-teal"
                style={{
                  width: "100%",
                  padding: "13px",
                  fontSize: "14px",
                  marginTop: "4px",
                }}
              >
                {submittingInquiry
                  ? "Submitting to Kathmandu Desk..."
                  : "Request Itinerary & Quote"}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Inline Search Overlay (stays on the same page) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[1000] bg-[#0f1c2e]/60 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-3 sm:px-6"
          onClick={() => setSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search treks and tours"
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0f766e"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="shrink-0"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search treks, tours, Everest, Pokhara, Kailash..."
                className="flex-1 min-w-0 bg-transparent text-sm font-medium text-[#0f1c2e] placeholder:text-slate-400 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-xs font-bold text-slate-500 hover:text-[#0f1c2e] px-1.5 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0f1c2e] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {!searchQuery.trim() && (
              <div className="flex flex-wrap items-center gap-1.5 px-4 py-2.5 bg-slate-50 border-b border-slate-100">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mr-1">
                  Popular:
                </span>
                {["Everest", "Annapurna", "Manaslu", "Kailash", "Pokhara"].map(
                  (tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSearchQuery(tag)}
                      className="rounded-full bg-white border border-slate-200 hover:border-[#0f766e] hover:text-[#0f766e] px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 cursor-pointer transition-colors"
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>
            )}

            <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100">
              {searchResults.length === 0 ? (
                <div className="px-5 py-8 text-center space-y-1">
                  <p className="text-sm font-bold text-[#0f1c2e]">
                    No matches for &ldquo;{searchQuery.trim()}&rdquo;
                  </p>
                  <p className="text-xs text-slate-500">
                    Try searching Everest, Annapurna, Manaslu, Langtang, or
                    Pokhara.
                  </p>
                </div>
              ) : (
                searchResults.map((trip) => (
                  <Link
                    key={trip.slug}
                    href={`/destinations/${trip.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-[#eef6f5] transition-colors"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={trip.image || "/assets/everest_ebc.jpg"}
                      alt={trip.name}
                      className="h-12 w-14 rounded-lg object-cover shrink-0 bg-slate-200"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-[#0f1c2e] truncate">
                        {trip.name}
                      </div>
                      <div className="text-[11.5px] text-slate-500 truncate mt-0.5">
                        {trip.days} Days &bull;{" "}
                        {trip.maxAltitude.toLocaleString()} m
                        {trip.region ? ` · ${trip.region}` : ""}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0f766e] shrink-0">
                      &rarr;
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
