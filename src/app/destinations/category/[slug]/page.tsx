import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getCategoryBySlug, getPublishedTripsByFilter } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import PublicTrekGridCard from "@/frontend/components/public/PublicTrekGridCard";

export const instant = false;

export default async function CategoryLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const rawTrips = await getPublishedTripsByFilter({ category: category.slug });
  const TREK_ONLY_CATS = new Set(["trekking", "short-trek", "peak-climbing", "expeditions"]);
  const trips =
    slug === "tours"
      ? rawTrips.filter(
          (t) =>
            !t.categories.some((c) => TREK_ONLY_CATS.has(c)) &&
            !/\btrek\b|\bexpedition\b|\bpeak climbing\b/i.test(t.name),
        )
      : rawTrips;

  return (
    <PublicSubpageShell>
      <section className="bg-white border-b border-slate-200 py-12 px-6">
        <div className="mx-auto max-w-[1320px] space-y-2">
          <Link
            href="/destinations"
            className="text-xs font-bold uppercase tracking-widest text-[#0f766e] hover:underline"
          >
            &larr; All Packages
          </Link>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#0f1c2e]">
            {category.name}
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">{category.blurb}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-12 space-y-12">
        {category.slug === "tours" && (
          <div className="space-y-5 border-b border-slate-200/80 pb-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#d97724]">
                  Sacred Pilgrimage Tours &bull; 2027 Departures
                </span>
                <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mt-0.5">
                  Kailash Mansarovar Yatra (KKR, KHK, LKH &amp; LKJ)
                </h2>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  code: "KKR",
                  title: "Overland Journey via Kodari",
                  meta: "13 Days • From Kathmandu",
                  href: "/destinations/kailash-mansarovar-yatra/kkr-overland-via-kodari",
                  image: "/images/trips/tibet.jpg",
                },
                {
                  code: "KHK",
                  title: "Helicopter Journey via Humla",
                  meta: "12 Days • From Kathmandu",
                  href: "/destinations/kailash-mansarovar-yatra/khk-helicopter-via-humla",
                  image: "/images/trips/helicopter.jpg",
                },
                {
                  code: "LKH",
                  title: "Helicopter from Lucknow",
                  meta: "10 Days • From Lucknow",
                  href: "/destinations/kailash-mansarovar-yatra/lkh-helicopter-from-lucknow",
                  image: "/assets/hero-slide-1.jpg",
                },
                {
                  code: "LKJ",
                  title: "Jeep Journey via Humla",
                  meta: "11 Days • From Lucknow",
                  href: "/destinations/kailash-mansarovar-yatra/lkj-jeep-via-humla",
                  image: "/assets/vehicle-rental-hero-hd.jpg",
                },
              ].map((route) => (
                <Link
                  key={route.code}
                  href={route.href}
                  className="group flex flex-col bg-transparent"
                >
                  <div className="relative h-44 overflow-hidden bg-slate-900 shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={route.image}
                      alt={`${route.code} ${route.title}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="pt-3 space-y-1">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#d97724]">
                      {route.code} &bull; {route.meta}
                    </div>
                    <h3 className="font-serif text-lg font-bold text-[#0f1c2e] group-hover:text-[#0f766e] transition-colors leading-snug">
                      {route.title}
                    </h3>
                    <span className="inline-block text-xs font-bold text-[#0f766e]">
                      View Full Itinerary &rarr;
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <PublicTrekGridCard key={trip.slug} trip={trip} />
          ))}
        </div>
      </section>
    </PublicSubpageShell>
  );
}
