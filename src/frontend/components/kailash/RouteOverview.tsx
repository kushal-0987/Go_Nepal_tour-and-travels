import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

export default function RouteOverview({
  route,
}: {
  route: KailashRouteRecord;
}) {
  return (
    <section
      id="about"
      className="scroll-mt-40 space-y-7"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-xl bg-[#fff3e8] text-[#d97724] grid place-items-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 20h18L14 6l-4 7-3-4-4 11z" />
            </svg>
          </span>
          <div>
            <span className="block text-[11px] font-extrabold uppercase tracking-widest text-[#d97724]">
              Route {route.code} &middot; {route.durationLabel}
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
              About This Journey
            </h2>
          </div>
        </div>

        <div className="space-y-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {route.overviewParagraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </div>

      {/* Route Journey Progression — Open Clean Flow */}
      <div className="border-l-2 border-[#e08b3e]/75 pl-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0f1c2e]">
            Route Journey Progression
          </h3>
          <span className="text-xs font-bold text-[#d97724]">
            {route.startLocation} &rarr; {route.endLocation}
          </span>
        </div>

        {/* Desktop horizontal flow */}
        <ol className="hidden sm:flex flex-wrap items-center gap-y-2.5 gap-x-1.5 text-xs">
          {route.routeChain.map((stop, idx) => (
            <li key={`${stop}-${idx}`} className="inline-flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#0f1c2e]">
                <span className="h-2 w-2 rounded-full bg-[#e08b3e]/85" />
                {stop}
              </span>
              {idx < route.routeChain.length - 1 && (
                <span className="text-slate-400 font-bold">&rarr;</span>
              )}
            </li>
          ))}
        </ol>

        {/* Mobile vertical progression */}
        <ol className="sm:hidden relative border-l-2 border-[#e08b3e]/50 ml-1 pl-4 space-y-2 text-xs">
          {route.routeChain.map((stop, idx) => (
            <li key={`${stop}-${idx}`} className="relative font-bold text-[#0f1c2e]">
              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#d97724] ring-2 ring-[#f4f7f9]" />
              {stop}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
