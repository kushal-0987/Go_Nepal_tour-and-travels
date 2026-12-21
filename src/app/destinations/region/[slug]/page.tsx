import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getPublishedTripsByFilter, getRegionBySlug } from "@/backend/lib/data";
import { sanitizeRichHtml } from "@/backend/lib/html-sanitize";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import PublicTrekGridCard from "@/frontend/components/public/PublicTrekGridCard";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const region = await getRegionBySlug(slug);
  if (!region) return { title: "Region Not Found" };
  return {
    title: region.metaTitle || `${region.name} Trekking Packages`,
    description: region.metaDescription || region.blurb,
  };
}

export default async function RegionLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const region = await getRegionBySlug(slug);
  if (!region) notFound();

  const trips = await getPublishedTripsByFilter({ region: region.slug });

  return (
    <PublicSubpageShell>
      <section className="relative h-[340px] w-full overflow-hidden bg-[#0f1c2e]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={region.heroImage || "/assets/everest_ebc.jpg"}
          alt={region.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f1c2e]/85 via-[#0f1c2e]/40 to-transparent" />
        <div className="absolute inset-0 flex items-end">
          <div className="mx-auto w-full max-w-[1320px] px-6 pb-10 text-white space-y-2">
            <Link
              href="/destinations"
              className="text-xs font-bold uppercase tracking-widest text-[#5eead4] hover:underline"
            >
              &larr; All Regions &amp; Treks
            </Link>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold">
              {region.name}
            </h1>
            {region.blurb && (
              <p className="max-w-2xl text-sm text-slate-200">{region.blurb}</p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-12 space-y-12">
        {trips.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center text-sm text-slate-600 border border-slate-200">
            No published treks in this region yet. Add one anytime in{" "}
            <Link href="/admin/trips" className="font-bold text-[#0f766e]">
              /admin/trips
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <PublicTrekGridCard key={trip.slug} trip={trip} />
            ))}
          </div>
        )}

        {region.seoContent && (
          <article className="rounded-3xl bg-white p-8 sm:p-10 border border-slate-200/80">
            <div
              className="region-seo-prose"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichHtml(region.seoContent),
              }}
            />
          </article>
        )}
      </section>
    </PublicSubpageShell>
  );
}
