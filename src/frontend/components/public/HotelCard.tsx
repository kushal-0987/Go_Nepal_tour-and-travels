import Link from "next/link";
import { MapPin, Star, CheckCircle2, Clock } from "lucide-react";
import type { HotelCardDTO } from "@/backend/lib/hotels/queries";

export default function HotelCard({ hotel }: { hotel: HotelCardDTO }) {
  const isPriceQuote =
    hotel.priceStatus === "REQUEST_QUOTE" || !hotel.startingRateAmount;

  return (
    <Link
      href={hotel.href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-200 hover:border-[#0f5c52]/40 hover:shadow-[0_12px_32px_rgba(15,28,46,0.08)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={hotel.primaryImage}
          alt={hotel.primaryImageAlt}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#0f1c2e] shadow-sm backdrop-blur-sm">
            {hotel.internalCategory}
          </span>
          {hotel.officialStarRating ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0f5c52] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              <Star className="h-3 w-3 fill-current" />
              {hotel.officialStarRating}-Star
            </span>
          ) : null}
        </div>
        {hotel.verificationStatus === "VERIFIED" ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-50/95 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="h-3 w-3" />
            Verified
          </span>
        ) : (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600 border border-slate-200">
            <Clock className="h-3 w-3" />
            Source Supported
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0f5c52]">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {hotel.locality}
            {hotel.province ? `, ${hotel.province}` : `, ${hotel.country}`}
          </span>
        </div>

        <h3 className="mt-1.5 font-heading text-lg font-bold text-[#0f1c2e] group-hover:text-[#0f5c52] transition-colors line-clamp-1">
          {hotel.name}
        </h3>

        <p className="mt-1 text-xs font-medium text-slate-500">
          {hotel.propertyType}
          {hotel.officialStarRating && hotel.classificationAuthority
            ? ` • ${hotel.classificationAuthority}`
            : ""}
        </p>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 line-clamp-2">
          {hotel.description}
        </p>

        {hotel.facilities.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {hotel.facilities.slice(0, 3).map((fac) => (
              <span
                key={fac}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
              >
                {fac}
              </span>
            ))}
            {hotel.facilities.length > 3 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                +{hotel.facilities.length - 3} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-4">
          <div>
            {isPriceQuote ? (
              <span className="text-sm font-bold text-[#0f1c2e]">
                Request a Quote
              </span>
            ) : (
              <span className="text-sm font-bold text-[#0f1c2e]">
                {hotel.startingRateCurrency || "USD"}{" "}
                {hotel.startingRateAmount?.toLocaleString()}
                <span className="ml-1 text-xs font-normal text-slate-500">
                  / night (ref)
                </span>
              </span>
            )}
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0f5c52] group-hover:translate-x-0.5 transition-transform">
            View Details &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
