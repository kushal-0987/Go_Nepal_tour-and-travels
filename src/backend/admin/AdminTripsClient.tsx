"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Copy,
  Edit3,
  Globe2,
  Layers,
  Mountain,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { authFetch } from "@/backend/lib/auth/client";
import { formatPriceUsd } from "@/backend/lib/booking";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

export interface AdminTripRowDTO {
  id: string;
  slug: string;
  name: string;
  country: string;
  categories: string[];
  region: string | null;
  area: string;
  image: string;
  days: number;
  maxAltitude: number;
  difficulty: string;
  price: number;
  groupMax: number;
  isPublished: boolean;
  isFeatured: boolean;
  isTopTrek?: boolean;
  featuredOrder: number;
  durationNights?: number | null;
  priceConfirmed?: boolean;
  workflowStage?: string;
  sourceStatus?: string | null;
  catalogueCode?: string | null;
  packageType?: string | null;
  primaryProvince?: { slug: string; shortLabel: string; officialName: string } | null;
  provinces?: {
    relationType: string;
    province: { slug: string; shortLabel: string };
  }[];
  updatedAt: string;
  _count: {
    itinerary: number;
    departures: number;
    bookings: number;
    faqs?: number;
    reviews?: number;
    routeStops?: number;
  };
}

interface ProvinceFilterOption {
  id: string;
  slug: string;
  shortLabel: string;
  officialName: string;
}

interface CountryOption {
  id: string;
  slug: string;
  name: string;
  isActive: boolean;
}

interface CategoryOption {
  id: string;
  slug: string;
  name: string;
  groupByRegion: boolean;
  isActive: boolean;
}

interface RegionOption {
  id: string;
  slug: string;
  name: string;
  countrySlug: string;
  isActive: boolean;
}

export default function AdminTripsClient({
  admin,
  permissions,
  canWrite,
  initialTrips,
  countries,
  categories,
  regions,
  provinces = [],
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  canWrite: boolean;
  initialTrips: AdminTripRowDTO[];
  countries: CountryOption[];
  categories: CategoryOption[];
  regions: RegionOption[];
  provinces?: ProvinceFilterOption[];
}) {
  const router = useRouter();
  const [trips, setTrips] = useState(initialTrips);
  const [sectionMode, setSectionMode] = useState<"trips" | "tours">("trips");
  const [q, setQ] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [provinceFilter, setProvinceFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft" | "conflict_hold"
  >("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
    editId?: string;
  } | null>(null);

  const TOUR_CATS = useMemo(
    () => new Set(["tours", "day-tours", "wildlife-safari", "helicopter-tours"]),
    []
  );
  const TREK_CATS = useMemo(
    () => new Set(["trekking", "short-trek", "peak-climbing"]),
    []
  );

  function isTourRecord(t: AdminTripRowDTO): boolean {
    const hasTourCat = t.categories.some((c) => TOUR_CATS.has(c));
    const hasTrekCat = t.categories.some((c) => TREK_CATS.has(c));
    return hasTourCat && !hasTrekCat;
  }

  const tripsOnly = useMemo(
    () => trips.filter((t) => !isTourRecord(t)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trips, TOUR_CATS, TREK_CATS]
  );
  const toursOnly = useMemo(
    () => trips.filter((t) => isTourRecord(t)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trips, TOUR_CATS, TREK_CATS]
  );

  const activeModeRecords = sectionMode === "tours" ? toursOnly : tripsOnly;
  const activeModeCategories = useMemo(
    () =>
      categories.filter((cat) =>
        sectionMode === "tours"
          ? TOUR_CATS.has(cat.slug)
          : !TOUR_CATS.has(cat.slug)
      ),
    [categories, sectionMode, TOUR_CATS]
  );

  const filteredTrips = useMemo(() => {
    const query = q.trim().toLowerCase();
    const sourcePool = query ? trips : activeModeRecords;
    return sourcePool.filter((t) => {
      if (countryFilter !== "all" && t.country !== countryFilter) return false;
      if (
        provinceFilter !== "all" &&
        !(
          t.primaryProvince?.slug === provinceFilter ||
          (t.provinces ?? []).some((tp) => tp.province.slug === provinceFilter)
        )
      ) {
        return false;
      }
      if (!query && categoryFilter !== "all" && !t.categories.includes(categoryFilter)) {
        return false;
      }
      if (statusFilter === "published" && !t.isPublished) return false;
      if (statusFilter === "draft" && t.isPublished) return false;
      if (
        statusFilter === "conflict_hold" &&
        t.sourceStatus !== "CONFLICT_HOLD" &&
        t.sourceStatus !== "RESEARCH_LEAD"
      ) {
        return false;
      }
      if (
        query &&
        !`${t.name} ${t.slug} ${t.area} ${t.country} ${t.catalogueCode ?? ""} ${t.primaryProvince?.officialName ?? ""} ${t.categories.join(" ")}`
          .toLowerCase()
          .includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [trips, activeModeRecords, q, countryFilter, provinceFilter, categoryFilter, statusFilter]);

  const countryNameMap = useMemo(
    () => new Map(countries.map((c) => [c.slug, c.name])),
    [countries]
  );
  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories]
  );
  const regionNameMap = useMemo(
    () => new Map(regions.map((r) => [r.slug, r.name])),
    [regions]
  );

  async function reloadTrips() {
    const res = await authFetch("/api/admin/trips", { cache: "no-store" });
    const json = (await res.json()) as {
      ok: boolean;
      trips?: AdminTripRowDTO[];
    };
    if (res.ok && json.ok && json.trips) {
      setTrips(json.trips);
    }
    router.refresh();
  }

  async function handleQuickPatch(
    id: string,
    patch: { isPublished?: boolean; isFeatured?: boolean; isTopTrek?: boolean }
  ) {
    if (!canWrite) return;
    setBusyId(id);
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/trips/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to update trip flags.",
        });
        return;
      }
      await reloadTrips();
    } catch {
      setStatusMsg({ type: "err", text: "Network error updating trip." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicateTrip(id: string, name: string) {
    if (!canWrite) return;
    setBusyId(id);
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/trips/${id}/duplicate`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        trip?: { id: string; name: string };
      };
      if (!res.ok || !json.ok || !json.trip) {
        setStatusMsg({
          type: "err",
          text: json.error || `Unable to duplicate "${name}".`,
        });
        return;
      }
      await reloadTrips();
      setStatusMsg({
        type: "ok",
        text: `Created draft copy "${json.trip.name}".`,
        editId: json.trip.id,
      });
    } catch {
      setStatusMsg({ type: "err", text: "Network error duplicating trip." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteTrip(id: string, name: string) {
    if (!canWrite) return;
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    setBusyId(id);
    setStatusMsg(null);
    try {
      const res = await authFetch(`/api/admin/trips/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({
          type: "err",
          text: json.error || "Unable to delete trip.",
        });
        return;
      }
      await reloadTrips();
      setStatusMsg({ type: "ok", text: `Deleted "${name}".` });
    } catch {
      setStatusMsg({ type: "err", text: "Network error deleting trip." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Trips & Tours"
      subtitle="Switch strictly between Trips (Treks, Peaks & Expeditions) and Tours (Heritage, Day Tours, Safaris & Helicopter Tours)."
      actions={
        <>
          <Link
            href="/admin/taxonomy"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e] transition-colors"
          >
            <Globe2 className="h-4 w-4 text-[#0f766e]" />
            <span>Countries &amp; Regions</span>
          </Link>
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e] transition-colors"
          >
            <Layers className="h-4 w-4 text-[#0f766e]" />
            <span>Categories</span>
          </Link>
          {canWrite && (
            <Link
              href="/admin/trips/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] hover:bg-[#115e59] px-4 py-2 text-sm font-semibold text-white transition-colors shadow-xs"
            >
              <Plus className="h-4 w-4" />
              <span>{sectionMode === "tours" ? "New Tour" : "New Trip"}</span>
            </Link>
          )}
        </>
      }
    >
      {/* Strict Trips vs Tours Switcher */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSectionMode("trips");
              setCategoryFilter("all");
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              sectionMode === "trips"
                ? "bg-[#0f766e] text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-[#e6f4f1] hover:text-[#0f766e]"
            }`}
          >
            <Mountain className="h-4 w-4" />
            <span>Trips &amp; Treks</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                sectionMode === "trips"
                  ? "bg-white/20 text-white"
                  : "bg-white text-slate-600"
              }`}
            >
              {tripsOnly.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSectionMode("tours");
              setCategoryFilter("all");
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
              sectionMode === "tours"
                ? "bg-[#f97316] text-white shadow-sm ring-2 ring-[#f97316]/30"
                : "bg-[#fff3e8] text-[#c2410c] border border-[#fdba74] hover:bg-[#ffedd5]"
            }`}
          >
            <Globe2 className="h-4 w-4" />
            <span>Tours</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                sectionMode === "tours"
                  ? "bg-white/25 text-white"
                  : "bg-white text-[#c2410c]"
              }`}
            >
              {toursOnly.length}
            </span>
          </button>
        </div>

        <span className="px-3 text-xs font-semibold text-slate-500">
          {q.trim() ? (
            <>
              Searching across{" "}
              <strong className="text-[#0f766e]">all Trips &amp; Tours</strong>
            </>
          ) : (
            <>
              Showing strictly{" "}
              <strong className="text-[#0f1c2e]">
                {sectionMode === "tours" ? "Tours only" : "Trips & Treks only"}
              </strong>
            </>
          )}
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <label className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={
              sectionMode === "tours"
                ? "Search tour name, slug, or area..."
                : "Search trip name, slug, or area..."
            }
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#0f1c2e] placeholder:text-slate-400 focus:border-[#0f766e] focus:outline-none focus:ring-2 focus:ring-[#0f766e]/15"
          />
        </label>

        <select
          aria-label="Filter by country"
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
        >
          <option value="all">All Countries ({activeModeRecords.length})</option>
          {countries.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
        >
          <option value="all">
            {sectionMode === "tours" ? "All Tour Categories" : "All Trip Categories"}
          </option>
          {activeModeCategories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        {provinces.length > 0 && (
          <select
            aria-label="Filter by Nepal province"
            value={provinceFilter}
            onChange={(e) => setProvinceFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
          >
            <option value="all">All 7 Provinces</option>
            {provinces.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.officialName}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as "all" | "published" | "draft" | "conflict_hold",
            )
          }
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published Only</option>
          <option value="draft">Drafts / Needs Review</option>
          <option value="conflict_hold">Conflict / Hold Only</option>
        </select>
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${
            statusMsg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span>{statusMsg.text}</span>
            {statusMsg.editId && (
              <Link
                href={`/admin/trips/${statusMsg.editId}`}
                className="font-semibold text-[#0f766e] underline hover:text-[#115e59]"
              >
                Edit Copy →
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Trips Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="pb-3 pr-4">Trip</th>
                <th className="pb-3 pr-4">Country / Region</th>
                <th className="pb-3 pr-4">Categories</th>
                <th className="pb-3 pr-4">Specs &amp; Content</th>
                <th className="pb-3 pr-4">Tariff</th>
                <th className="pb-3 pr-4">Visibility</th>
                <th className="pb-3 pr-4">Featured</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTrips.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={t.image}
                        alt={t.name}
                        className="h-11 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {t.catalogueCode && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                              {t.catalogueCode}
                            </span>
                          )}
                          <Link
                            href={`/admin/trips/${t.id}`}
                            className="font-semibold text-[#0f1c2e] hover:text-[#0f766e] truncate max-w-[220px] block"
                          >
                            {t.name}
                          </Link>
                        </div>
                        <Link
                          href={
                            t.isPublished
                              ? `/destinations/${t.slug}`
                              : `/destinations/${t.slug}?preview=1`
                          }
                          target="_blank"
                          className="inline-flex items-center gap-1 font-mono text-xs text-[#0f766e] hover:underline"
                        >
                          <span>/{t.slug}</span>
                          {!t.isPublished && (
                            <span className="text-[10px] text-amber-700 font-sans font-semibold">
                              (preview)
                            </span>
                          )}
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="text-[#0f1c2e] font-medium">
                      {t.primaryProvince
                        ? t.primaryProvince.officialName
                        : countryNameMap.get(t.country) ?? t.country}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {t.region
                        ? regionNameMap.get(t.region) ?? t.region
                        : t.area}
                    </p>
                    {(t.provinces ?? []).filter((p) => p.relationType !== "PRIMARY").length > 0 && (
                      <p className="mt-0.5 text-[11px] font-semibold text-[#0f766e]">
                        +{" "}
                        {(t.provinces ?? [])
                          .filter((p) => p.relationType !== "PRIMARY")
                          .map((p) => p.province.shortLabel)
                          .join(", ")}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap gap-1.5 max-w-[210px]">
                      {t.categories.length > 0 ? (
                        t.categories.map((catSlug) => (
                          <span
                            key={catSlug}
                            className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-[#0f766e] whitespace-nowrap"
                          >
                            {categoryNameMap.get(catSlug) ?? catSlug}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400 italic">
                          None
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#0f1c2e] tabular-nums whitespace-nowrap">
                    <span className="font-semibold">
                      {t.days}d · {t.maxAltitude.toLocaleString("en-US")}m
                    </span>
                    <span className="block text-xs text-[#475569] mt-0.5">
                      {t._count.itinerary} days · {t._count.faqs ?? 0} FAQs ·{" "}
                      {t._count.reviews ?? 0} reviews
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 font-semibold text-[#0f766e] tabular-nums whitespace-nowrap">
                    {t.priceConfirmed === false || t.price <= 0 ? (
                      <span className="text-xs font-medium text-slate-500">
                        Request a quote
                      </span>
                    ) : (
                      formatPriceUsd(t.price)
                    )}
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-col items-start gap-1">
                      <button
                        type="button"
                        disabled={
                          !canWrite ||
                          busyId === t.id ||
                          (!t.isPublished &&
                            (t.sourceStatus === "CONFLICT_HOLD" ||
                              t.sourceStatus === "RESEARCH_LEAD"))
                        }
                        title={
                          t.sourceStatus === "CONFLICT_HOLD" ||
                          t.sourceStatus === "RESEARCH_LEAD"
                            ? "Safe Publish Lock: Resolve conflict/hold in Route Builder before publishing"
                            : "Toggle public visibility"
                        }
                        onClick={() =>
                          handleQuickPatch(t.id, { isPublished: !t.isPublished })
                        }
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                          t.isPublished
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {t.isPublished ? "PUBLISHED" : t.workflowStage || "DRAFT"}
                      </button>
                      {t.sourceStatus && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            t.sourceStatus === "CONFLICT_HOLD" ||
                            t.sourceStatus === "RESEARCH_LEAD"
                              ? "bg-rose-100 text-rose-800"
                              : t.sourceStatus === "CLIENT_CONFIRMED"
                              ? "bg-emerald-100 text-emerald-800"
                              : t.sourceStatus === "SOURCE_SUPPORTED"
                              ? "bg-sky-100 text-sky-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {t.sourceStatus.replace(/_/g, " ")}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!canWrite || busyId === t.id}
                        onClick={() =>
                          handleQuickPatch(t.id, { isFeatured: !t.isFeatured })
                        }
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                          t.isFeatured
                            ? "border-[#0f766e]/25 bg-[#eaf2f4] text-[#115e59]"
                            : "border-slate-200 bg-slate-50 text-slate-500"
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        <span>{t.isFeatured ? "FEATURED" : "Standard"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!canWrite || busyId === t.id}
                        onClick={() =>
                          handleQuickPatch(t.id, { isTopTrek: !t.isTopTrek })
                        }
                        title="Include in Top Treks in Nepal homepage tab"
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                          t.isTopTrek
                            ? "border-emerald-200 bg-emerald-50 text-[#0f766e]"
                            : "border-slate-200 bg-slate-50 text-slate-500"
                        }`}
                      >
                        <Mountain className="h-3 w-3" />
                        <span>Top Trek</span>
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/admin/trips/${t.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{canWrite ? "Edit" : "View"}</span>
                      </Link>
                      {canWrite && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === t.id}
                            onClick={() => void handleDuplicateTrip(t.id, t.name)}
                            title="Duplicate trip as draft"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#0f766e] hover:border-[#0f766e] cursor-pointer disabled:opacity-50"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={busyId === t.id}
                            onClick={() => void handleDeleteTrip(t.id, t.name)}
                            title="Delete trip"
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredTrips.length === 0 && (
            <p className="py-12 text-center text-sm text-[#475569]">
              No trips match the active search or filters.
            </p>
          )}
        </div>
      </section>
    </AdminShell>
  );
}
