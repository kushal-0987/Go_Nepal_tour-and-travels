import Link from "next/link";
import type { KailashRouteRecord } from "@/backend/data/kailash-mansarovar";

function renderModernNumbers(text: string) {
  return text.split(/(\d[\d,./]*)/g).map((part, idx) =>
    /^\d/.test(part) ? (
      <span
        key={idx}
        className="font-sans font-bold tracking-tight tabular-nums text-[0.88em]"
      >
        {part}
      </span>
    ) : (
      part
    )
  );
}

export default function TripHero({ route }: { route: KailashRouteRecord }) {
  return (
    <section className="relative min-h-[400px] sm:min-h-[440px] flex items-center overflow-hidden bg-white border-b border-slate-200/80">
      {/* Verified Route-Specific High-Resolution Backdrop on Right */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={route.heroImage}
        alt={`${route.code} ${route.routeName}`}
        className="absolute inset-0 h-full w-full object-cover object-[76%_40%]"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, #ffffff 0%, #ffffff 42%, rgba(255,255,255,0.92) 48%, rgba(255,255,255,0.35) 55%, rgba(255,255,255,0) 62%)",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none sm:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.88) 70%, rgba(255,255,255,0.5) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-6 py-8 sm:py-12">
        <div className="max-w-[540px] min-w-0">
          {/* SECTION 01 — Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 mb-5"
          >
            <Link
              href="/"
              className="inline-flex items-center hover:text-[#0f766e] transition-colors"
              aria-label="Home"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="text-[#0f1c2e]"
              >
                <path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z" />
              </svg>
            </Link>
            <span className="text-slate-400">&rsaquo;</span>
            <Link
              href="/destinations"
              className="hover:text-[#0f766e] transition-colors"
            >
              Destinations
            </Link>
            <span className="text-slate-400">&rsaquo;</span>
            <Link
              href="/destinations/category/tours"
              className="hover:text-[#0f766e] transition-colors"
            >
              Tours in Nepal
            </Link>
            <span className="text-slate-400">&rsaquo;</span>
            <span className="font-bold text-[#0f1c2e]">
              {route.code} {route.routeName}
            </span>
          </nav>

          {/* Pill Badge */}
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f4f1] px-3.5 py-1.5 text-xs font-bold text-[#0f766e] mb-4">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="M3 20h18L14 6l-4 7-3-4-4 11z" />
            </svg>
            Route {route.code} &middot; {route.parentCategoryName}
          </span>

          {/* Refined Bold Display Headline (avoids duplicate "– X Days") */}
          <h1 className="font-sans text-[1.85rem] sm:text-[3.1rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#0f1c2e] break-words">
            {route.code} &mdash;{" "}
            {renderModernNumbers(
              route.routeName.replace(/\s*[–—-]\s*\d+\s*Days?\s*$/i, "")
            )}{" "}
            <span className="font-semibold text-slate-500">
              &ndash; {route.durationDays}{" "}
              {route.durationDays === 1 ? "Day" : "Days"}
            </span>
          </h1>

          {/* Short Horizontal Accent Rule */}
          <div className="h-[2.5px] w-14 rounded-full bg-[#0f766e]/70 my-4" />

          {/* Tagline */}
          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-[460px]">
            {route.shortDescription}
          </p>

          {/* 3 Inline Telemetry Items with Clean Neutral Monochrome Icons */}
          <div className="mt-7 flex flex-wrap items-center gap-6 sm:gap-8">
            <div className="flex items-center gap-3">
              <span className="h-11 w-11 rounded-full bg-slate-100 border border-slate-200/90 text-[#0f1c2e] grid place-items-center shrink-0">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M3 20h18L14 6l-4 7-3-4-4 11z" />
                </svg>
              </span>
              <div>
                <strong className="block text-sm font-extrabold text-[#0f1c2e]">
                  {route.maxAltitude}
                </strong>
                <span className="block text-[11px] font-medium text-slate-500">
                  Max Altitude
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="h-11 w-11 rounded-full bg-slate-100 border border-slate-200/90 text-[#0f1c2e] grid place-items-center shrink-0">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </span>
              <div>
                <strong className="block text-sm font-extrabold text-[#0f1c2e]">
                  {route.durationLabel}
                </strong>
                <span className="block text-[11px] font-medium text-slate-500">
                  Duration
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="h-11 w-11 rounded-full bg-slate-100 border border-slate-200/90 text-[#0f1c2e] grid place-items-center shrink-0">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                >
                  <path d="M18 20V10M12 20V4M6 20v-6" />
                </svg>
              </span>
              <div>
                <strong className="block text-sm font-extrabold text-[#0f1c2e]">
                  {route.grading}
                </strong>
                <span className="block text-[11px] font-medium text-slate-500">
                  Difficulty
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
