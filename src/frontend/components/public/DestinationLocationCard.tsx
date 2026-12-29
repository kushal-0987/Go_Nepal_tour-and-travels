import { Compass, Globe, MapPin, Navigation } from "lucide-react";

export interface LocationStopGeo {
  stopOrder: number;
  name: string;
  country?: string | null;
  adminRegion?: string | null;
  prefectureDistrict?: string | null;
  district?: string | null;
  locality?: string | null;
  accessHub?: string | null;
  destinationRole?: string | null;
  isOptional?: boolean;
  isStart?: boolean;
  isEnd?: boolean;
  latitude?: number | null;
  longitude?: number | null;
  elevationM?: number | null;
}

export default function DestinationLocationCard({
  tripName,
  fallbackCountry,
  fallbackArea,
  startPoint,
  endPoint,
  stops,
}: {
  tripName: string;
  fallbackCountry?: string;
  fallbackArea?: string;
  startPoint?: string;
  endPoint?: string;
  stops: LocationStopGeo[];
}) {
  const primaryStop =
    stops.find((s) => s.destinationRole === "PRIMARY") ??
    stops.find((s) => !s.isStart && !s.isEnd && (s.country || s.adminRegion)) ??
    stops.find((s) => s.country || s.adminRegion) ??
    null;

  const countriesCovered = Array.from(
    new Set(
      stops
        .map((s) => s.country?.trim())
        .filter((x): x is string => Boolean(x)),
    ),
  );
  const regionsCovered = Array.from(
    new Set(
      stops
        .map((s) => s.adminRegion?.trim())
        .filter((x): x is string => Boolean(x)),
    ),
  );

  const normalizedFallbackCountry = fallbackCountry
    ? `${fallbackCountry.charAt(0).toUpperCase()}${fallbackCountry.slice(1)}`
    : null;

  const displayCountry =
    primaryStop?.country ||
    (normalizedFallbackCountry?.toLowerCase() === "tibet"
      ? "China"
      : normalizedFallbackCountry) ||
    "Nepal";

  const displayAdminRegion =
    primaryStop?.adminRegion ||
    (normalizedFallbackCountry?.toLowerCase() === "tibet"
      ? "Tibet Autonomous Region"
      : fallbackArea || null);

  const displayPrefecture =
    primaryStop?.prefectureDistrict || primaryStop?.district || null;
  const displayLocality = primaryStop?.locality || primaryStop?.name || null;
  const displayHub = primaryStop?.accessHub || null;
  const hasCoords =
    typeof primaryStop?.latitude === "number" &&
    typeof primaryStop?.longitude === "number";

  const isCrossBorder = countriesCovered.length > 1;

  return (
    <section
      id="location"
      aria-label="Where this destination is located"
      className="scroll-mt-40 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0f766e]">
            Geographical Location
          </p>
          <h2 className="mt-0.5 font-serif text-xl sm:text-2xl font-bold text-[#0f1c2e]">
            Where This Destination Is Located
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Exact destination geography for <strong>{tripName}</strong>
            {isCrossBorder
              ? " — cross-border journey across multiple countries."
              : "."}
          </p>
        </div>

        <a
          href="#route-map"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-[#0f5c52] hover:bg-emerald-100 transition-colors shrink-0"
        >
          <Compass className="h-3.5 w-3.5" />
          <span>View Route Map</span>
        </a>
      </div>

      {/* Primary Destination Structured Grid */}
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
          <dt className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <Globe className="h-3 w-3 text-[#0f766e]" />
            <span>Country</span>
          </dt>
          <dd className="mt-1 text-sm font-bold text-[#0f1c2e]">
            {displayCountry}
          </dd>
        </div>

        {displayAdminRegion && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              State / Province / Region
            </dt>
            <dd className="mt-1 text-sm font-bold text-[#0f1c2e]">
              {displayAdminRegion}
            </dd>
          </div>
        )}

        {displayPrefecture && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              District / Prefecture
            </dt>
            <dd className="mt-1 text-sm font-bold text-[#0f1c2e]">
              {displayPrefecture}
            </dd>
          </div>
        )}

        {displayLocality && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <dt className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <MapPin className="h-3 w-3 text-[#0f766e]" />
              <span>City / Locality</span>
            </dt>
            <dd className="mt-1 text-sm font-bold text-[#0f1c2e]">
              {displayLocality}
            </dd>
          </div>
        )}

        {displayHub && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <dt className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <Navigation className="h-3 w-3 text-[#0f766e]" />
              <span>Main Access Hub</span>
            </dt>
            <dd className="mt-1 text-sm font-bold text-[#0f1c2e]">
              {displayHub}
            </dd>
          </div>
        )}

        {hasCoords && primaryStop && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Coordinates
            </dt>
            <dd className="mt-1 font-mono text-xs font-bold text-[#0f1c2e]">
              {primaryStop.latitude!.toFixed(4)}° N,{" "}
              {primaryStop.longitude!.toFixed(4)}° E
            </dd>
          </div>
        )}
      </dl>

      {/* Origin vs Ending vs Countries Covered */}
      {(startPoint || endPoint || countriesCovered.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 text-xs">
          {startPoint && (
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-700">
              Starts in: <strong className="text-[#0f1c2e]">{startPoint}</strong>
            </span>
          )}
          {endPoint && (
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-700">
              Ends in: <strong className="text-[#0f1c2e]">{endPoint}</strong>
            </span>
          )}
          {countriesCovered.map((c) => (
            <span
              key={c}
              className="rounded-full bg-[#e6f4f1] px-3 py-1 font-bold text-[#0f5c52]"
            >
              {c}
            </span>
          ))}
          {regionsCovered.length > 1 && (
            <span className="text-slate-500">
              Regions: {regionsCovered.join(" → ")}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
