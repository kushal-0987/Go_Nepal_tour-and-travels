import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

export default function TripFacts({ route }: { route: KailashRouteRecord }) {
  const facts = [
    {
      label: "Route Code",
      value: route.code,
      iconBg: "bg-emerald-100 text-emerald-600",
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18" />
        </svg>
      ),
    },
    {
      label: "Duration",
      value: route.durationLabel,
      iconBg: "bg-amber-100 text-amber-600",
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      ),
    },
    {
      label: "Maximum Altitude",
      value: route.maxAltitude,
      iconBg: "bg-indigo-100 text-indigo-600",
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
        </svg>
      ),
    },
    {
      label: "Difficulty",
      value: route.grading,
      iconBg: "bg-rose-100 text-rose-600",
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="M12 20V10M18 20V4M6 20v-4" />
        </svg>
      ),
    },
    {
      label: "Ideal Months",
      value: route.idealMonths,
      iconBg: "bg-orange-100 text-orange-600",
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2" />
        </svg>
      ),
    },
    {
      label: "Starting Location",
      value: route.startLocation,
      iconBg: "bg-sky-100 text-sky-600",
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      ),
    },
    {
      label: "Ending Location",
      value: route.endLocation,
      iconBg: "bg-violet-100 text-violet-600",
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
          <line x1="4" y1="22" x2="4" y2="15" />
        </svg>
      ),
    },
    {
      label: "Border Transport",
      value: route.borderTransport,
      iconBg: "bg-cyan-100 text-cyan-600",
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <rect x="1" y="3" width="15" height="13" rx="2" />
          <path d="M16 8h4l3 3v5h-7V8z" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      ),
    },
  ];

  return (
    <section
      aria-label="Quick trip facts"
      className="border-t border-slate-200/80 pt-9 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="h-9 w-9 rounded-xl bg-sky-100 text-sky-600 grid place-items-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <circle cx="4" cy="6" r="1" />
              <circle cx="4" cy="12" r="1" />
              <circle cx="4" cy="18" r="1" />
            </svg>
          </span>
          <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
            Trip Facts
          </h2>
        </div>
        <span className="text-xs font-bold text-[#d97724]">
          Route {route.code} &middot; Quick Info
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className="flex items-start gap-3.5 py-2.5 border-b border-slate-200/70"
          >
            <span
              className={`h-10 w-10 rounded-xl grid place-items-center shrink-0 ${fact.iconBg}`}
            >
              {fact.icon}
            </span>
            <div>
              <span className="block text-[11px] font-semibold text-slate-500">
                {fact.label}
              </span>
              <strong className="block text-sm font-extrabold text-[#0f1c2e] mt-0.5 leading-snug">
                {fact.value}
              </strong>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
