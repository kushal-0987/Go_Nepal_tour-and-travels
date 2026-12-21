import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

export default function TripHighlights({
  route,
}: {
  route: KailashRouteRecord;
}) {
  return (
    <section
      id="highlights"
      className="scroll-mt-40 border-t border-slate-200/80 pt-9 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
          Journey Highlights
        </h2>
        <span className="rounded-full bg-[#fff3e8] border border-[#f5c79e]/80 px-3 py-1 text-xs font-bold text-[#b45309]">
          {route.highlights.length} Key Experiences
        </span>
      </div>
      <ul className="space-y-3 pt-1">
        {route.highlights.map((item, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed"
          >
            <span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#e08b3e]/85 shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
