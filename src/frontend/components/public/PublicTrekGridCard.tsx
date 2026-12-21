import Link from "next/link";
import type { TripDTO } from "@/backend/lib/types";

export function resolveDisplayUsd(trip: TripDTO): number {
  if (trip.priceUsd && trip.priceUsd > 0) return trip.priceUsd;
  if (trip.price <= 15000) return trip.price;
  return Math.round(trip.price / 135);
}

// Crisp fallback pool so cards never repeat the exact same image unintentionally
const DISTINCT_TREK_PHOTOS = [
  "/assets/everest_ebc.jpg",
  "/assets/annapurna_abc.jpg",
  "/assets/manaslu.jpg",
  "/assets/langtang.jpg",
  "/assets/trek-annapurna.jpg",
  "/assets/trek-langtang.jpg",
  "/assets/trek-manaslu.jpg",
  "/assets/luxury-everest.jpg",
  "/assets/luxury-mustang.jpg",
  "/assets/manaslu-private.jpg",
  "/assets/mustang-vip.jpg",
  "/assets/annapurna-luxury-resort.jpg",
  "/assets/annapurna-luxury-lodge.jpg",
  "/assets/lodge-annapurna.jpg",
  "/assets/heli-everest.jpg",
  "/assets/hero-slide-1.jpg",
  "/assets/hero-slide-2.jpg",
  "/assets/hero-slide-3.jpg",
  "/assets/lukla-airport.jpg",
  "/assets/pokhara-phewa-upright.jpg",
  "/assets/tour-heritage-lakes.jpg",
  "/assets/tour-bardiya-safari.jpg",
  "/assets/tour-ebc-heli.jpg",
  "/assets/tour-ktm-heritage-day.jpg",
  "/assets/tour-ktm-valley-heritage.jpg",
  "/images/trips/gokyo.jpg",
  "/images/trips/kanchenjunga.jpg",
  "/images/trips/gosainkunda.jpg",
  "/images/trips/peak.jpg",
  "/images/trips/tibet.jpg",
  "/images/trips/bhutan.jpg",
];

function hashSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) {
    h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function resolveCardImage(trip: TripDTO, overrideImage?: string): string {
  if (overrideImage) return overrideImage;
  if (trip.image && trip.image.trim().length > 0) return trip.image;
  return DISTINCT_TREK_PHOTOS[hashSlug(trip.slug) % DISTINCT_TREK_PHOTOS.length];
}

export default function PublicTrekGridCard({
  trip,
  overrideImage,
}: {
  trip: TripDTO;
  overrideImage?: string;
}) {
  const usd = resolveDisplayUsd(trip);
  const imageSrc = resolveCardImage(trip, overrideImage);

  return (
    <article className="group flex flex-col">
      <Link
        href={`/destinations/${trip.slug}`}
        className="relative h-[285px] sm:h-[305px] w-full overflow-hidden rounded-2xl bg-slate-900 block shadow-sm"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={trip.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 pointer-events-none">
          <span className="rounded-full bg-[#0f766e]/95 px-3 py-1 text-[11px] font-bold text-white shadow-sm backdrop-blur-xs">
            {trip.badge || (trip.isFeatured ? "Best Seller" : "Guided Trek")}
          </span>
          <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#0f1c2e] shadow-sm">
            {trip.difficulty}
          </span>
        </div>

        {/* Bottom Gradient + Duration / Max Elev. / Group Max INSIDE the Image */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0f1c2e]/95 via-[#0f1c2e]/70 to-transparent pt-10 pb-3.5 px-4 pointer-events-none">
          <div className="grid grid-cols-3 gap-2 text-white border-t border-white/20 pt-2.5">
            <div>
              <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-white/70">
                Duration
              </span>
              <strong className="text-xs font-extrabold text-white">
                {trip.days} {trip.days === 1 ? "Day" : "Days"}
              </strong>
            </div>
            <div>
              <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-white/70">
                Max Elev.
              </span>
              <strong className="text-xs font-extrabold text-[#5eead4]">
                {trip.maxAltitude.toLocaleString()} m
              </strong>
            </div>
            <div>
              <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-white/70">
                Group Max
              </span>
              <strong className="text-xs font-extrabold text-white">
                {trip.groupMax} Pax
              </strong>
            </div>
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 pt-4 px-0.5">
        <span className="text-[11px] font-bold uppercase tracking-widest text-[#d97724]">
          {trip.area} &bull; {trip.country.toUpperCase()}
        </span>
        <h3 className="font-serif text-2xl font-semibold text-[#0f1c2e] leading-tight">
          <Link
            href={`/destinations/${trip.slug}`}
            className="hover:text-[#0f766e] transition-colors"
          >
            {trip.name}
          </Link>
        </h3>
        <p className="text-[13.5px] leading-relaxed text-slate-600 line-clamp-2 flex-1">
          {trip.tagline || trip.overview}
        </p>

        <div className="flex items-center justify-between pt-3 mt-1 border-t border-slate-200/70">
          <div className="flex items-center text-xs font-semibold text-slate-500">
            From
            <strong className="ml-1.5 text-lg font-extrabold text-[#0f1c2e]">
              ${usd.toLocaleString()}
            </strong>
          </div>
          <Link
            href={`/destinations/${trip.slug}`}
            className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-4 py-2 text-xs font-bold text-white transition-colors"
          >
            View &amp; Book &rarr;
          </Link>
        </div>
      </div>
    </article>
  );
}
