import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  MapPin,
  Star,
  CheckCircle2,
  Clock,
  Globe,
  Phone,
  Mail,
  BedDouble,
  ShieldCheck,
  ExternalLink,
  Calendar,
} from "lucide-react";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import HotelEnquiryFormClient from "@/frontend/components/public/HotelEnquiryFormClient";
import { getHotelDetailBySlug } from "@/backend/lib/hotels/queries";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; destination: string; hotelSlug: string }>;
}): Promise<Metadata> {
  const { hotelSlug } = await params;
  const hotel = await getHotelDetailBySlug(hotelSlug);
  if (!hotel) return { title: "Hotel Not Found | Go Nepal" };
  return {
    title: `${hotel.name} — ${hotel.locality} | Go Nepal Hotels`,
    description: hotel.description.slice(0, 160),
  };
}

export default async function HotelDetailPage({
  params,
}: {
  params: Promise<{ country: string; destination: string; hotelSlug: string }>;
}) {
  const { hotelSlug } = await params;
  const hotel = await getHotelDetailBySlug(hotelSlug);
  if (!hotel) notFound();

  const roomNames = hotel.roomTypes.map((r) => r.name);

  // Honest structured data without fake ratings or invented prices
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: hotel.name,
    description: hotel.description,
    url: `https://gonepaltravels.com${hotel.href}`,
    image: hotel.media.map((m) =>
      m.imageUrl.startsWith("http")
        ? m.imageUrl
        : `https://gonepaltravels.com${m.imageUrl}`,
    ),
    address: {
      "@type": "PostalAddress",
      streetAddress: hotel.address || hotel.locality,
      addressLocality: hotel.locality,
      addressRegion: hotel.province || undefined,
      addressCountry: hotel.country,
    },
    ...(hotel.latitude && hotel.longitude
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: hotel.latitude,
            longitude: hotel.longitude,
          },
        }
      : {}),
    ...(hotel.phone ? { telephone: hotel.phone } : {}),
    ...(hotel.officialStarRating
      ? {
          starRating: {
            "@type": "Rating",
            ratingValue: hotel.officialStarRating,
            bestRating: 5,
          },
        }
      : {}),
  };

  return (
    <PublicSubpageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <Link href="/" className="hover:text-[#0f5c52]">
              Home
            </Link>
            <span>/</span>
            <Link href="/hotels" className="hover:text-[#0f5c52]">
              Hotels
            </Link>
            <span>/</span>
            <Link
              href={`/hotels/${hotel.countrySlug}`}
              className="capitalize hover:text-[#0f5c52]"
            >
              {hotel.countrySlug}
            </Link>
            <span>/</span>
            <Link
              href={`/hotels/${hotel.countrySlug}/${hotel.localitySlug}`}
              className="hover:text-[#0f5c52]"
            >
              {hotel.locality}
            </Link>
            <span>/</span>
            <span className="text-[#0f1c2e]">{hotel.name}</span>
          </nav>

          {/* Header */}
          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#0f1c2e] px-3 py-1 text-[11px] font-bold text-white">
                  {hotel.internalCategory}
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700">
                  {hotel.propertyType}
                </span>
                {hotel.officialStarRating ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0f5c52] px-3 py-1 text-[11px] font-bold text-white">
                    <Star className="h-3 w-3 fill-current" />
                    {hotel.officialStarRating}-Star
                    {hotel.classificationAuthority
                      ? ` (${hotel.classificationAuthority})`
                      : ""}
                  </span>
                ) : null}
                {hotel.verificationStatus === "VERIFIED" ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified Property
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    <Clock className="h-3.5 w-3.5" />
                    Source Supported
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-bold text-[#0f1c2e]">
                {hotel.name}
              </h1>

              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-[#0f5c52] shrink-0" />
                <span>
                  {hotel.address ? `${hotel.address} · ` : ""}
                  {hotel.locality}
                  {hotel.province ? `, ${hotel.province}` : ""}, {hotel.country}
                </span>
              </p>
            </div>

            <div className="lg:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Rate Status
              </p>
              {hotel.priceStatus === "REQUEST_QUOTE" || !hotel.startingRateAmount ? (
                <p className="mt-0.5 font-heading text-xl font-bold text-[#0f5c52]">
                  Request a Quote
                </p>
              ) : (
                <p className="mt-0.5 font-heading text-xl font-bold text-[#0f1c2e]">
                  {hotel.startingRateCurrency || "USD"}{" "}
                  {hotel.startingRateAmount.toLocaleString()}
                  <span className="ml-1 text-xs font-normal text-slate-500">
                    / night (reference)
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Photo Gallery */}
          <div className="mt-7 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div
              className={`relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100 ${
                hotel.media.length > 1 ? "md:col-span-8" : "md:col-span-12"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={hotel.primaryImage}
                alt={hotel.primaryImageAlt}
                className="h-full w-full object-cover"
              />
            </div>
            {hotel.media.length > 1 && (
              <div className="grid grid-cols-2 gap-3 md:col-span-4 md:grid-cols-1">
                {hotel.media.slice(1, 3).map((m) => (
                  <div
                    key={m.id}
                    className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.imageUrl}
                      alt={m.altText}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
          {!hotel.imageVerified && (
            <p className="mt-2.5 text-xs text-slate-500">
              Property photo is pending primary verification or attribution review.
            </p>
          )}
        </div>
      </div>

      {/* Main Content + Sticky Enquiry Sidebar */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-8 lg:col-span-8">
            {/* Overview */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-heading text-xl font-bold text-[#0f1c2e]">
                About {hotel.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {hotel.description}
              </p>

              {/* Honest Classification Notice */}
              {!hotel.officialStarRating && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                  <ShieldCheck className="h-4 w-4 text-[#0f5c52] shrink-0 mt-0.5" />
                  <span>
                    Listed under Go Nepal&apos;s internal category{" "}
                    <strong>{hotel.internalCategory}</strong> ({hotel.propertyType}).
                    No official government star rating certificate is on file.
                  </span>
                </div>
              )}

              {/* Facilities */}
              {hotel.facilities.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-bold text-[#0f1c2e]">
                    Key Facilities &amp; Services
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {hotel.facilities.map((fac) => (
                      <span
                        key={fac}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Nearby Landmarks */}
              {hotel.nearbyLandmarks.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-bold text-[#0f1c2e]">
                    Nearby Landmarks
                  </h3>
                  <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs text-slate-600">
                    {hotel.nearbyLandmarks.map((lm) => (
                      <li key={lm} className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#0f5c52] shrink-0" />
                        <span>{lm}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Room Types & Rate Plans */}
            {hotel.roomTypes.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-heading text-xl font-bold text-[#0f1c2e]">
                  Rooms &amp; Accommodation Options
                </h2>
                <div className="mt-4 space-y-4">
                  {hotel.roomTypes.map((room) => (
                    <div
                      key={room.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <BedDouble className="h-4 w-4 text-[#0f5c52]" />
                            <h3 className="font-bold text-[#0f1c2e]">{room.name}</h3>
                          </div>
                          {room.description && (
                            <p className="mt-1 text-xs text-slate-600">
                              {room.description}
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-medium text-slate-500">
                            <span>Up to {room.maxAdults} adults</span>
                            {room.bedType && <span>{room.bedType}</span>}
                            {room.roomSize && <span>{room.roomSize}</span>}
                            {room.bathroomType && <span>{room.bathroomType}</span>}
                          </div>
                        </div>

                        <div className="text-right">
                          {room.ratePlans.length > 0 &&
                          room.ratePlans[0].basePrice ? (
                            <span className="text-sm font-bold text-[#0f1c2e]">
                              {room.ratePlans[0].currency}{" "}
                              {room.ratePlans[0].basePrice.toLocaleString()}
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0f5c52] border border-[#0f5c52]/25">
                              Request a Quote
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Policies & Contact */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-heading text-xl font-bold text-[#0f1c2e]">
                Policies &amp; Property Contact
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm text-slate-700">
                {(hotel.checkInTime || hotel.checkOutTime) && (
                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-[#0f5c52]" />
                      Check-in / Check-out
                    </div>
                    <p className="mt-1 font-medium text-[#0f1c2e]">
                      In: {hotel.checkInTime || "Confirm on booking"} · Out:{" "}
                      {hotel.checkOutTime || "Confirm on booking"}
                    </p>
                  </div>
                )}

                {hotel.seasonalClosureNote && (
                  <div className="rounded-xl bg-amber-50 p-4 text-xs text-amber-900">
                    <strong className="block uppercase tracking-wider text-[11px]">
                      Seasonal Note
                    </strong>
                    <p className="mt-1">{hotel.seasonalClosureNote}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
                {hotel.officialWebsite && (
                  <a
                    href={hotel.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#0f5c52] hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Official Website
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {hotel.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#0f5c52]" />
                    {hotel.phone}
                  </span>
                )}
                {hotel.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#0f5c52]" />
                    {hotel.email}
                  </span>
                )}
              </div>
            </section>

            {/* Related Go Nepal Tours */}
            {hotel.relatedTours.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-heading text-xl font-bold text-[#0f1c2e]">
                  Tours &amp; Treks Stopping at {hotel.locality}
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {hotel.relatedTours.map((t) => (
                    <Link
                      key={t.tripId}
                      href={`/destinations/${t.slug}`}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition-colors hover:border-[#0f5c52]"
                    >
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {t.heroImage && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={t.heroImage}
                            alt={t.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0f1c2e] line-clamp-1">
                          {t.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {t.days} {t.days === 1 ? "Day" : "Days"} · Stop: {t.stopName}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Source Verification Transparency */}
            {hotel.sources.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Source References
                </h2>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                  {hotel.sources.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center gap-2">
                      <a
                        href={s.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#0f5c52] hover:underline"
                      >
                        {s.sourceName}
                      </a>
                      <span>— {s.claim}</span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500 border border-slate-200">
                        {s.confidence.replace(/_/g, " ")}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right Sticky Sidebar — Enquiry Form */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-[96px]">
              <HotelEnquiryFormClient
                hotelId={hotel.id}
                hotelName={hotel.name}
                roomNames={roomNames}
              />
            </div>
          </aside>
        </div>
      </div>
    </PublicSubpageShell>
  );
}
