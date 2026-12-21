import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getCountryBySlug, getPublishedTripsByFilter } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import PublicTrekGridCard from "@/frontend/components/public/PublicTrekGridCard";

export const instant = false;

export default async function CountryLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const country = await getCountryBySlug(slug);
  if (!country) notFound();

  const trips = await getPublishedTripsByFilter({ country: country.slug });

  return (
    <PublicSubpageShell>
      <section className="bg-white border-b border-slate-200 py-12 px-6">
        <div className="mx-auto max-w-[1320px] space-y-2">
          <Link
            href="/destinations"
            className="text-xs font-bold uppercase tracking-widest text-[#0f766e] hover:underline"
          >
            &larr; All Destinations
          </Link>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#0f1c2e]">
            {country.name} Expeditions
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">{country.blurb}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <PublicTrekGridCard key={trip.slug} trip={trip} />
          ))}
        </div>
      </section>
    </PublicSubpageShell>
  );
}
