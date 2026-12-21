import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

export default function IncludedExcluded({
  route,
}: {
  route: KailashRouteRecord;
}) {
  return (
    <div id="inclusions" className="scroll-mt-36 space-y-10">
      {/* Equal-prominence Included & Excluded — Open Hairline Layout */}
      <div className="border-t border-slate-200/80 pt-9 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-full bg-[#fff3e8] text-[#d97724] font-bold text-sm grid place-items-center">
              &#10003;
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
              What&apos;s Included
            </h2>
          </div>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {route.includes.map((inc, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#d97724] font-bold mt-0.5">&#10003;</span>
                <span>{inc}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-full bg-rose-50 text-rose-600 font-bold text-sm grid place-items-center">
              &times;
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
              What&apos;s Excluded
            </h2>
          </div>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {route.excludes.map((exc, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-rose-600 font-bold mt-0.5">&times;</span>
                <span>{exc}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Accommodation, Meals and Transport — Open Column Layout */}
      <section className="border-t border-slate-200/80 pt-9 space-y-5">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
          Accommodation, Meals &amp; Transport ({route.code})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
          <div className="space-y-2.5 pt-4 md:pt-0 first:pt-0">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#d97724]">
              Accommodation
            </span>
            <p className="text-xs sm:text-sm font-bold text-[#0f1c2e] leading-snug">
              {route.accommodationDetails.summary}
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
              {route.accommodationDetails.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#e08b3e]/80 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 pt-4 md:pt-0 md:pl-8">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f766e]">
              Pure Vegetarian Meals
            </span>
            <p className="text-xs sm:text-sm font-bold text-[#0f1c2e] leading-snug">
              {route.mealsDetails.summary}
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
              {route.mealsDetails.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#e08b3e]/80 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 pt-4 md:pt-0 md:pl-8">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600">
              Route Transport
            </span>
            <p className="text-xs sm:text-sm font-bold text-[#0f1c2e] leading-snug">
              {route.transportDetails.summary}
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
              {route.transportDetails.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#e08b3e]/80 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
