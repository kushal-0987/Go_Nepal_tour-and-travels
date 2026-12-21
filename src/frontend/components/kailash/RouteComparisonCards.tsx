import Link from "next/link";
import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

export default function RouteComparisonCards({
  routes,
}: {
  routes: KailashRouteRecord[];
}) {
  return (
    <div className="space-y-10">
      {/* PART 1 REF C — Trip at a Glance Comparison Table (Desktop) / Cards (Mobile) */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
              Four Independent Routes Compared
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
              Trip at a Glance — 2027 Kailash Routes
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Select any route to open its full dedicated page
          </span>
        </div>

        {/* Desktop Comparison Table */}
        <div className="hidden lg:block rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#0f1c2e] text-white">
              <tr>
                <th className="p-3.5 font-bold uppercase tracking-wider text-[11px]">
                  Code
                </th>
                <th className="p-3.5 font-bold uppercase tracking-wider text-[11px]">
                  Route &amp; Corridor
                </th>
                <th className="p-3.5 font-bold uppercase tracking-wider text-[11px]">
                  Starts / Ends
                </th>
                <th className="p-3.5 font-bold uppercase tracking-wider text-[11px]">
                  Duration
                </th>
                <th className="p-3.5 font-bold uppercase tracking-wider text-[11px]">
                  Border Transport
                </th>
                <th className="p-3.5 font-bold uppercase tracking-wider text-[11px]">
                  Dedicated Page
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {routes.map((r) => (
                <tr key={r.code} className="hover:bg-[#f4f7f9]/70">
                  <td className="p-4 align-top">
                    <span className="inline-block rounded-md bg-[#0f766e] px-2.5 py-1 text-xs font-extrabold text-white">
                      {r.code}
                    </span>
                  </td>
                  <td className="p-4 align-top max-w-xs">
                    <strong className="block text-sm font-bold text-[#0f1c2e]">
                      {r.routeName}
                    </strong>
                    <span className="block text-[11px] text-slate-500 mt-1 leading-relaxed">
                      {r.routeChain.slice(0, 7).join(" · ")}
                    </span>
                  </td>
                  <td className="p-4 align-top font-bold text-[#0f1c2e]">
                    {r.startLocation}
                  </td>
                  <td className="p-4 align-top font-extrabold text-[#0f1c2e] whitespace-nowrap">
                    {r.durationLabel}
                  </td>
                  <td className="p-4 align-top font-semibold text-slate-700">
                    {r.borderTransport}
                  </td>
                  <td className="p-4 align-top whitespace-nowrap">
                    <Link
                      href={`/destinations/kailash-mansarovar-yatra/${r.slug}`}
                      className="inline-flex items-center rounded-full bg-[#eaf4f2] hover:bg-[#0f766e] px-3.5 py-1.5 text-xs font-extrabold text-[#0f766e] hover:text-white transition-colors"
                    >
                      View Full Itinerary &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile / Tablet Stacked Glance Cards (Zero Horizontal Scroll) */}
        <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {routes.map((r) => (
            <div
              key={r.code}
              className="rounded-xl bg-[#f4f7f9] border border-slate-200 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-[#0f766e] px-2.5 py-0.5 text-xs font-extrabold text-white">
                  {r.code}
                </span>
                <strong className="text-xs font-extrabold text-[#0f1c2e]">
                  {r.durationLabel} &middot; From {r.startLocation}
                </strong>
              </div>
              <strong className="block text-sm font-bold text-[#0f1c2e]">
                {r.routeName}
              </strong>
              <p className="text-xs text-slate-600">
                Border leg: <strong>{r.borderTransport}</strong>
              </p>
              <Link
                href={`/destinations/kailash-mansarovar-yatra/${r.slug}`}
                className="inline-flex items-center justify-center w-full rounded-full bg-white border border-[#0f766e]/30 hover:bg-[#0f766e] hover:text-white px-4 py-2 text-xs font-extrabold text-[#0f766e] transition-colors"
              >
                VIEW FULL ITINERARY &rarr;
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* PART 3 — Four Route Selection Cards */}
      <section className="space-y-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
            Choose Your Pilgrimage Corridor
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-0.5">
            Dedicated 2027 Kailash Mansarovar Route Pages
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {routes.map((r) => (
            <article
              key={r.id}
              className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-2xs flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.heroImage}
                    alt={`${r.code} ${r.routeName}`}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f1c2e]/75 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-[#0f766e] px-3 py-1 text-xs font-extrabold text-white">
                    {r.code} &middot; {r.durationLabel}
                  </span>
                  <span className="absolute bottom-3 left-3 text-xs font-bold text-white">
                    Starts from {r.startLocation} &middot; {r.borderTransport}
                  </span>
                </div>

                <div className="p-5 space-y-2.5">
                  <h3 className="font-serif text-2xl font-bold text-[#0f1c2e]">
                    {r.code} &mdash; {r.routeName}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {r.programmeBrief}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-500">
                  {r.departures2027.length} Fixed 2027 Batches
                </span>
                <Link
                  href={`/destinations/kailash-mansarovar-yatra/${r.slug}`}
                  className="inline-flex items-center justify-center rounded-full bg-[#0f766e] hover:bg-[#0d5c56] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition-colors"
                >
                  VIEW FULL ITINERARY &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
