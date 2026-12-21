import Link from "next/link";
import type { Metadata } from "next";
import { getDestinationTaxonomy, getPublishedTrips } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import DestinationsCatalogClient from "@/frontend/components/public/DestinationsCatalogClient";

export const metadata: Metadata = {
  title: "All Himalayan Trekking Packages & Regions",
  description:
    "Browse certified Sherpa-guided trekking packages across Everest, Annapurna, Manaslu, Langtang, Upper Mustang, Tibet, and Bhutan.",
};

export default async function DestinationsPage() {
  const [taxonomy, trips] = await Promise.all([
    getDestinationTaxonomy(),
    getPublishedTrips(),
  ]);

  return (
    <PublicSubpageShell>
      <section className="bg-white border-b border-slate-200/80 py-14 px-6">
        <div className="mx-auto max-w-[1320px] text-center space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.16em] text-[#d97724]">
            Himalayan Regions &amp; Expeditions
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#0f1c2e]">
            Explore Nepal Trekking Packages
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-slate-600 leading-relaxed">
            Every route is operated directly from our Kathmandu headquarters with licensed local Sherpa leaders, acclimatization rest days, and transparent pricing.
          </p>

          {/* Regions Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-4">
            {taxonomy.regions.map((region) => (
              <Link
                key={region.slug}
                href={`/destinations/region/${region.slug}`}
                className="rounded-full border border-slate-200 bg-[#f4f7f9] hover:bg-[#0f766e] hover:text-white hover:border-[#0f766e] px-4 py-2 text-xs font-bold text-[#0f1c2e] transition-colors"
              >
                {region.name}
              </Link>
            ))}
            {taxonomy.categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/destinations/category/${cat.slug}`}
                className="rounded-full border border-[#0f766e]/25 bg-[#eaf2f4] hover:bg-[#0f766e] hover:text-white px-4 py-2 text-xs font-bold text-[#115e59] transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <DestinationsCatalogClient trips={trips} />
    </PublicSubpageShell>
  );
}
