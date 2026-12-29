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
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country } = await params;
  const meta = getHotelCountryMeta(country);
  if (!meta) return { title: "Hotels Not Found | Go Nepal" };
  return {
    title: `${meta.title} | Go Nepal`,
    description: meta.description,
  };
}

export default async function CountryHotelsPage({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  const meta = getHotelCountryMeta(country);
  if (!meta) notFound();

  const directory = await getHotelsDirectory({ countrySlug: meta.slug });

  return (
    <PublicSubpageShell>
      <section className="relative overflow-hidden border-b border-slate-200 bg-[#0f1c2e]">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={meta.heroImage}
            alt={meta.title}
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1c2e]/90 via-[#0f1c2e]/60 to-[#0f1c2e]/40" />
        </div>

        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 py-14 sm:py-20">
          <nav className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-4">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link href="/hotels" className="hover:text-white">
              Hotels
            </Link>
            <span>/</span>
            <span className="text-white">{meta.shortLabel}</span>
          </nav>

          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">
            {meta.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-200">
            {meta.description}
          </p>
        </div>
      </section>

      <HotelListingClient
        hotels={directory.hotels}
        countrySlug={meta.slug}
        localities={directory.localities}
        categories={directory.categories}
      />
    </PublicSubpageShell>
  );
}
