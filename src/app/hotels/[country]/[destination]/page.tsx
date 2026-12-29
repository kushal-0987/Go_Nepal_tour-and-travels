import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import HotelListingClient from "@/frontend/components/public/HotelListingClient";
import {
  getHotelCountryMeta,
  getHotelsDirectory,
} from "@/backend/lib/hotels/queries";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; destination: string }>;
}): Promise<Metadata> {
  const { country, destination } = await params;
  const meta = getHotelCountryMeta(country);
  if (!meta) return { title: "Hotels Not Found | Go Nepal" };
  const dir = await getHotelsDirectory({
    countrySlug: meta.slug,
    localitySlug: destination.toLowerCase(),
  });
  const locName = dir.hotels[0]?.locality ?? destination;
  return {
    title: `Hotels in ${locName} | ${meta.shortLabel} — Go Nepal`,
    description: `Verified hotels, lodges, and stays in ${locName}. Compare categories, facilities, and request live availability through Go Nepal.`,
  };
}

export default async function DestinationHotelsPage({
  params,
}: {
  params: Promise<{ country: string; destination: string }>;
}) {
  const { country, destination } = await params;
  const meta = getHotelCountryMeta(country);
  if (!meta) notFound();

  const localitySlug = destination.toLowerCase();
  const directory = await getHotelsDirectory({
    countrySlug: meta.slug,
    localitySlug,
  });

  if (directory.hotels.length === 0) notFound();
  const localityName = directory.hotels[0].locality;
  const heroImage = directory.hotels[0].primaryImage;

  return (
    <PublicSubpageShell>
      <section className="relative overflow-hidden border-b border-slate-200 bg-[#0f1c2e]">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroImage}
            alt={`Hotels in ${localityName}`}
            className="h-full w-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1c2e]/90 via-[#0f1c2e]/60 to-[#0f1c2e]/40" />
        </div>

        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 py-12 sm:py-16">
          <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-300 mb-4">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link href="/hotels" className="hover:text-white">
              Hotels
            </Link>
            <span>/</span>
            <Link href={`/hotels/${meta.slug}`} className="hover:text-white">
              {meta.shortLabel}
            </Link>
            <span>/</span>
            <span className="text-white">{localityName}</span>
          </nav>

          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">
            Hotels &amp; Stays in {localityName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">
            {directory.hotels.length}{" "}
            {directory.hotels.length === 1 ? "verified property" : "verified properties"}{" "}
            in {localityName} ({meta.shortLabel}). Request a quote for live rates and
            availability.
          </p>
        </div>
      </section>

      <HotelListingClient
        hotels={directory.hotels}
        countrySlug={meta.slug}
        localities={directory.localities}
        categories={directory.categories}
        initialLocality={localitySlug}
      />
    </PublicSubpageShell>
  );
}
