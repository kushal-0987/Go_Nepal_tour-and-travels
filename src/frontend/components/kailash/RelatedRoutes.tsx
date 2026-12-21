import Link from "next/link";
import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

export default function RelatedRoutes({
  otherRoutes,
}: {
  otherRoutes: KailashRouteRecord[];
}) {
  return (
    <section className="mx-auto max-w-[1320px] px-4 sm:px-6 pb-24 lg:pb-16 pt-6 border-t border-slate-200/80">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#d97724]">
              Same Parent Pilgrimage Category
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] mt-0.5">
              Explore Other Kailash Routes
            </h2>
          </div>
          <Link
            href="/destinations/category/tours"
            className="text-sm font-bold text-[#0f766e] hover:underline"
          >
            All Tours in Nepal &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {otherRoutes.map((r) => (
            <Link
              key={r.slug}
              href={`/destinations/kailash-mansarovar-yatra/${r.slug}`}
              className="group relative h-[240px] overflow-hidden rounded-2xl bg-slate-900 shadow-md flex flex-col justify-end p-5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={r.heroImage}
                alt={`${r.code} ${r.routeName}`}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f1c2e]/95 via-[#0f1c2e]/55 to-[#0f1c2e]/20" />

              <div className="relative z-10 space-y-2 text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#0f766e] px-2.5 py-0.5 text-xs font-extrabold text-white">
                    {r.code}
                  </span>
                  <span className="text-xs font-bold text-[#5eead4]">
                    {r.durationLabel}
                  </span>
                </div>
                <strong className="block text-lg font-extrabold text-white leading-snug group-hover:text-[#99f6e4] transition-colors">
                  {r.routeName}
                </strong>
                <span className="block text-[13px] text-white/85">
                  From {r.startLocation} &middot; {r.borderTransport}
                </span>
                <span className="inline-block pt-1 text-xs font-bold text-[#5eead4] group-hover:translate-x-1 transition-transform">
                  View Route Page &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
