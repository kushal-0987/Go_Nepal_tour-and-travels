"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Pencil,
  Plus,
  Power,
  Search,
  Upload,
  X,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";
import { authFetch } from "@/backend/lib/auth/client";
import {
  cleanRateDisplayName,
  type RateCategorySlug,
  type RateVehicleCode,
} from "@/backend/lib/vehicle-rates/constants";
import type { VehicleRatesImportPreview } from "@/backend/lib/vehicle-rates/importer";

export interface AdminRateSettingsDTO {
  pricesVisible: boolean;
  currencyLabel: string;
  lastVerifiedDate: string | null;
  updatedAt: string | null;
}

export interface AdminRateServiceItem {
  id: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  region: string | null;
  sourceRef: string;
  sourceName: string;
  displayName: string;
  distanceKm: number | null;
  sourcePage: number;
  hasAsterisk: boolean;
  sortOrder: number;
  isActive: boolean;
  updatedAt: string;
  fares: Record<RateVehicleCode, number>;
}

export interface AdminVehicleRatesInitialData {
  settings: AdminRateSettingsDTO;
  vehicleTypes: {
    id: string;
    code: RateVehicleCode;
    label: string;
    sortOrder: number;
    isActive: boolean;
  }[];
  categories: {
    id: string;
    slug: string;
    name: string;
    sortOrder: number;
  }[];
  regions: string[];
  services: AdminRateServiceItem[];
}

interface ServiceEditorDraft {
  id: string | null; // null = create
  categorySlug: RateCategorySlug;
  region: string;
  sourceName: string;
  displayName: string;
  distanceKmRaw: string; // blank = NULL
  isActive: boolean;
  fares: Record<RateVehicleCode, string>;
}

const VEHICLE_CODES: { code: RateVehicleCode; label: string }[] = [
  { code: "CAR", label: "Car" },
  { code: "VAN", label: "Van" },
  { code: "HIACE", label: "Hiace" },
  { code: "COASTER", label: "Coaster" },
  { code: "BUS", label: "Bus" },
];

export default function AdminVehicleRatesClient({
  admin,
  permissions,
  initialData,
  canWrite,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialData: AdminVehicleRatesInitialData;
  canWrite: boolean;
}) {
  const [data, setData] = useState<AdminVehicleRatesInitialData>(initialData);

  // Settings form state
  const [pricesVisible, setPricesVisible] = useState(
    initialData.settings.pricesVisible
  );
  const [currencyLabel, setCurrencyLabel] = useState(
    initialData.settings.currencyLabel
  );
  const [lastVerifiedDate, setLastVerifiedDate] = useState(
    initialData.settings.lastVerifiedDate ?? ""
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");
  const [regionFilter, setRegionFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">(
    "ALL"
  );

  // Add / Edit Modal State
  const [editor, setEditor] = useState<ServiceEditorDraft | null>(null);
  const [savingService, setSavingService] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);

  // Excel Upload & Diff Preview State
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [importBusy, setImportBusy] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [preview, setPreview] = useState<VehicleRatesImportPreview | null>(null);
  const [selectedChangedRefs, setSelectedChangedRefs] = useState<
    Record<string, boolean>
  >({});

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.services.filter((s) => {
      if (catFilter !== "ALL" && s.categorySlug !== catFilter) return false;
      if (regionFilter !== "ALL" && s.region !== regionFilter) return false;
      if (statusFilter === "ACTIVE" && !s.isActive) return false;
      if (statusFilter === "INACTIVE" && s.isActive) return false;
      if (q) {
        const hay =
          `${s.displayName} ${s.sourceName} ${s.sourceRef} ${s.region ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.services, search, catFilter, regionFilter, statusFilter]);

  const activeCount = useMemo(
    () => data.services.filter((s) => s.isActive).length,
    [data.services]
  );

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite) return;
    setSavingSettings(true);
    setBannerMsg(null);
    try {
      const res = await authFetch("/api/admin/vehicle-rates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pricesVisible,
          currencyLabel: currencyLabel.trim(),
          lastVerifiedDate: lastVerifiedDate.trim() || null,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        settings?: AdminRateSettingsDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.settings) {
        throw new Error(json.error || "Failed to save rate settings.");
      }
      setData((prev) => ({ ...prev, settings: json.settings! }));
      setBannerMsg({
        kind: "ok",
        text: `Settings saved. Public fares are currently ${
          json.settings.pricesVisible ? "VISIBLE" : "HIDDEN ('Request a Quote')"
        }.`,
      });
    } catch (err) {
      setBannerMsg({
        kind: "err",
        text: err instanceof Error ? err.message : "Could not save settings.",
      });
    } finally {
      setSavingSettings(false);
    }
  }

  function openCreateModal() {
    setEditorError(null);
    setEditor({
      id: null,
      categorySlug: "day-return-trips",
      region: data.regions[0] ?? "",
      sourceName: "",
      displayName: "",
      distanceKmRaw: "",
      isActive: true,
      fares: { CAR: "", VAN: "", HIACE: "", COASTER: "", BUS: "" },
    });
  }

  function openEditModal(svc: AdminRateServiceItem) {
    setEditorError(null);
    setEditor({
      id: svc.id,
      categorySlug: svc.categorySlug as RateCategorySlug,
      region: svc.region ?? "",
      sourceName: svc.sourceName,
      displayName: svc.displayName,
      distanceKmRaw: svc.distanceKm !== null ? String(svc.distanceKm) : "",
      isActive: svc.isActive,
      fares: {
        CAR: String(svc.fares.CAR),
        VAN: String(svc.fares.VAN),
        HIACE: String(svc.fares.HIACE),
        COASTER: String(svc.fares.COASTER),
        BUS: String(svc.fares.BUS),
      },
    });
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    if (!editor || !canWrite) return;
    setEditorError(null);

    const sourceName = editor.sourceName.trim();
    if (sourceName.length < 2) {
      setEditorError("Source / Route name must be at least 2 characters.");
      return;
    }
    const displayName =
      editor.displayName.trim() || cleanRateDisplayName(sourceName);

    let distanceKm: number | null = null;
    if (editor.distanceKmRaw.trim() !== "") {
      const parsedKm = Number(editor.distanceKmRaw.trim());
      if (
        !Number.isFinite(parsedKm) ||
        !Number.isInteger(parsedKm) ||
        parsedKm <= 0
      ) {
        setEditorError(
          "Distance must be a positive whole number, or left blank for NULL."
        );
        return;
      }
      distanceKm = parsedKm;
    }

    const fares: Record<RateVehicleCode, number> = {
      CAR: 0,
      VAN: 0,
      HIACE: 0,
      COASTER: 0,
      BUS: 0,
    };
    for (const vc of VEHICLE_CODES) {
      const raw = editor.fares[vc.code].trim();
      const num = Number(raw);
      if (
        raw === "" ||
        !Number.isFinite(num) ||
        !Number.isInteger(num) ||
        num < 0
      ) {
        setEditorError(`${vc.label} fare must be a non-negative whole number.`);
        return;
      }
      fares[vc.code] = num;
    }

    setSavingService(true);
    try {
      const url = editor.id
        ? `/api/admin/vehicle-rates/${editor.id}`
        : "/api/admin/vehicle-rates";
      const method = editor.id ? "PATCH" : "POST";

      const res = await authFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug: editor.categorySlug,
          region:
            editor.categorySlug === "day-return-trips"
              ? editor.region || null
              : null,
          sourceName,
          displayName,
          distanceKm,
          isActive: editor.isActive,
          fares,
        }),
      });
      const json = (await res.json()) as Partial<AdminVehicleRatesInitialData> & {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.services) {
        throw new Error(json.error || "Failed to save service.");
      }
      setData((prev) => ({
        ...prev,
        services: json.services!,
      }));
      setEditor(null);
      setBannerMsg({
        kind: "ok",
        text: editor.id
          ? `Updated "${displayName}".`
          : `Added "${displayName}".`,
      });
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : "Could not save service."
      );
    } finally {
      setSavingService(false);
    }
  }

  async function handleToggleActive(svc: AdminRateServiceItem) {
    if (!canWrite) return;
    setBannerMsg(null);
    try {
      const res = await authFetch(`/api/admin/vehicle-rates/${svc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !svc.isActive }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        services?: AdminRateServiceItem[];
        error?: string;
      };
      if (!res.ok || !json.ok || !json.services) {
        throw new Error(json.error || "Could not update status.");
      }
      setData((prev) => ({ ...prev, services: json.services! }));
    } catch (err) {
      setBannerMsg({
        kind: "err",
        text: err instanceof Error ? err.message : "Status update failed.",
      });
    }
  }

  async function handlePreviewExcel() {
    if (!excelFile || !canWrite) return;
    setImportBusy(true);
    setImportError(null);
    setPreview(null);
    try {
      const fd = new FormData();
      fd.append("file", excelFile);
      fd.append("mode", "preview");

      const res = await authFetch("/api/admin/vehicle-rates/import", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        preview?: VehicleRatesImportPreview;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.preview) {
        throw new Error(json.error || "Workbook validation failed.");
      }
      setPreview(json.preview);
      const initialChecks: Record<string, boolean> = {};
      for (const ch of json.preview.changedRows) {
        initialChecks[ch.row.sourceRef] = true;
      }
      setSelectedChangedRefs(initialChecks);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Could not preview workbook."
      );
    } finally {
      setImportBusy(false);
    }
  }

  async function handleApplyExcel() {
    if (!excelFile || !preview || !canWrite) return;
    setImportBusy(true);
    setImportError(null);
    try {
      const allowedRefs = Object.entries(selectedChangedRefs)
        .filter(([, checked]) => checked)
        .map(([ref]) => ref);

      const fd = new FormData();
      fd.append("file", excelFile);
      fd.append("mode", "apply");
      fd.append("overwriteChanged", allowedRefs.length > 0 ? "true" : "false");
      fd.append("allowedChangedRefs", JSON.stringify(allowedRefs));

      const res = await authFetch("/api/admin/vehicle-rates/import", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as Partial<AdminVehicleRatesInitialData> & {
        ok?: boolean;
        result?: {
          insertedServices: number;
          updatedServices: number;
          unchangedServices: number;
          insertedFares: number;
          updatedFares: number;
        };
        error?: string;
      };
      if (!res.ok || !json.ok || !json.services || !json.result) {
        throw new Error(json.error || "Workbook import failed.");
      }
      setData((prev) => ({
        ...prev,
        services: json.services!,
        categories: json.categories ?? prev.categories,
        vehicleTypes: json.vehicleTypes ?? prev.vehicleTypes,
      }));
      setPreview(null);
      setBannerMsg({
        kind: "ok",
        text: `Import complete: ${json.result.insertedServices} new services (${json.result.insertedFares} fares), ${json.result.updatedServices} updated (${json.result.updatedFares} fares), ${json.result.unchangedServices} unchanged.`,
      });
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Failed to apply workbook."
      );
    } finally {
      setImportBusy(false);
    }
  }

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Vehicle Route & Fare Manager"
      subtitle={`${activeCount} active of ${data.services.length} services · ${
        data.services.length * 5
      } vehicle fares`}
      actions={
        canWrite ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0f766e] hover:bg-[#115e59] px-4 py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Service &amp; Fares
          </button>
        ) : undefined
      }
    >
      {bannerMsg && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3 ${
            bannerMsg.kind === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          <span>{bannerMsg.text}</span>
          <button
            type="button"
            onClick={() => setBannerMsg(null)}
            className="text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TOP GRID: DISPLAY SETTINGS + EXCEL IMPORTER */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Public Rate Visibility & Currency Settings */}
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0f1c2e]">
                Public Fare Visibility &amp; Currency
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                When hidden, public pages receive no fare amounts and display
                &ldquo;Request a Quote&rdquo;.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                pricesVisible
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
            >
              {pricesVisible ? (
                <>
                  <Eye className="h-3.5 w-3.5" /> Fares Visible
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" /> Hidden (Quote Mode)
                </>
              )}
            </span>
          </div>

          <label className="flex items-center gap-3 rounded-xl bg-[#f8fafc] border border-slate-200 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={pricesVisible}
              disabled={!canWrite}
              onChange={(e) => setPricesVisible(e.target.checked)}
              className="h-4 w-4 accent-[#0f766e]"
            />
            <span className="text-xs font-bold text-[#0f1c2e]">
              Show exact fare amounts on public Vehicle Rental page (
              <code>prices_visible</code>)
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Currency Label (Blank = No Symbol)
              </label>
              <input
                type="text"
                value={currencyLabel}
                disabled={!canWrite}
                onChange={(e) => setCurrencyLabel(e.target.value)}
                placeholder="Leave blank or enter NPR / Rs."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Last Verified Date
              </label>
              <input
                type="date"
                value={lastVerifiedDate}
                disabled={!canWrite}
                onChange={(e) => setLastVerifiedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0f1c2e] outline-none focus:border-[#0f766e]"
              />
            </div>
          </div>

          {canWrite && (
            <button
              type="submit"
              disabled={savingSettings}
              className="rounded-xl bg-[#0f1c2e] hover:bg-[#1e293b] px-4 py-2.5 text-xs font-bold text-white cursor-pointer transition-colors"
            >
              {savingSettings ? "Saving..." : "Save Display Settings"}
            </button>
          )}
        </form>

        {/* 2. Excel (.xlsx) Importer with Preview Before Saving */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0f1c2e] flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-[#0f766e]" />
                Excel Rate Workbook Importer (.xlsx)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Validates sheets, headers, and integer fares, then shows a diff
                preview of new and changed rows before saving.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              disabled={!canWrite || importBusy}
              onChange={(e) => {
                setExcelFile(e.target.files?.[0] ?? null);
                setPreview(null);
                setImportError(null);
              }}
              className="flex-1 rounded-xl border border-slate-300 bg-[#f8fafc] px-3 py-2 text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-[#e6f4f1] file:px-3 file:py-1 file:text-xs file:font-bold file:text-[#0f766e]"
            />
            {canWrite && (
              <button
                type="button"
                disabled={!excelFile || importBusy}
                onClick={handlePreviewExcel}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0f766e] hover:bg-[#115e59] disabled:opacity-50 px-4 py-2.5 text-xs font-bold text-white cursor-pointer transition-colors"
              >
                <Upload className="h-3.5 w-3.5" />
                {importBusy ? "Checking..." : "Preview Import"}
              </button>
            )}
          </div>

          {importError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              Import Rejected: {importError}
            </div>
          )}

          {preview && (
            <div className="rounded-xl bg-[#f8fafc] border border-slate-200 p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-[#0f1c2e]">
                  Workbook Validated ({preview.totalParsedServices} services /{" "}
                  {preview.totalParsedFares} fares)
                </strong>
                <div className="flex flex-wrap gap-1.5 font-bold">
                  <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5">
                    +{preview.newRows.length} New
                  </span>
                  <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5">
                    {preview.changedRows.length} Changed
                  </span>
                  <span className="rounded-full bg-slate-200 text-slate-700 px-2.5 py-0.5">
                    {preview.unchangedCount} Unchanged
                  </span>
                </div>
              </div>

              {preview.newRows.length > 0 && (
                <div className="max-h-36 overflow-y-auto rounded-lg bg-white border border-slate-200 p-2.5 space-y-1">
                  <div className="font-bold text-emerald-700">
                    New Rows to Insert ({preview.newRows.length}):
                  </div>
                  {preview.newRows.map((nr) => (
                    <div
                      key={nr.sourceRef}
                      className="text-[11px] text-slate-700 flex justify-between gap-2"
                    >
                      <span className="truncate font-semibold">
                        {nr.displayName}
                      </span>
                      <span className="shrink-0 text-slate-500">
                        {nr.fares.CAR} / {nr.fares.VAN} / {nr.fares.HIACE} /{" "}
                        {nr.fares.COASTER} / {nr.fares.BUS}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {preview.changedRows.length > 0 && (
                <div className="max-h-48 overflow-y-auto rounded-lg bg-white border border-amber-200 p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-800">
                      Changed Rows — Uncheck to preserve manual edits:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const allSelected = preview.changedRows.every(
                          (c) => selectedChangedRefs[c.row.sourceRef]
                        );
                        const next: Record<string, boolean> = {};
                        for (const c of preview.changedRows) {
                          next[c.row.sourceRef] = !allSelected;
                        }
                        setSelectedChangedRefs(next);
                      }}
                      className="text-[11px] font-bold text-[#0f766e] hover:underline cursor-pointer"
                    >
                      Toggle All
                    </button>
                  </div>
                  {preview.changedRows.map((ch) => (
                    <label
                      key={ch.row.sourceRef}
                      className="flex items-start gap-2 text-[11px] border-t border-slate-100 pt-1.5 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(selectedChangedRefs[ch.row.sourceRef])}
                        onChange={(e) =>
                          setSelectedChangedRefs((prev) => ({
                            ...prev,
                            [ch.row.sourceRef]: e.target.checked,
                          }))
                        }
                        className="mt-0.5 accent-[#0f766e]"
                      />
                      <div>
                        <div className="font-bold text-[#0f1c2e]">
                          {ch.row.displayName}
                        </div>
                        <div className="text-slate-600">
                          {ch.changes
                            .map(
                              (c) =>
                                `${c.field}: ${String(c.before ?? "NULL")} → ${String(
                                  c.after ?? "NULL"
                                )}`
                            )
                            .join(" · ")}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={importBusy}
                  onClick={handleApplyExcel}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f766e] hover:bg-[#115e59] px-3.5 py-1.5 font-bold text-white cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {importBusy ? "Saving..." : "Confirm & Save Import"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. SERVICES & FARES SEARCH + TABLE */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search display or Excel name..."
              className="w-full rounded-xl border border-slate-300 bg-[#f8fafc] pl-9 pr-3 py-2 text-xs font-medium text-[#0f1c2e] outline-none focus:border-[#0f766e] focus:bg-white"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              if (e.target.value !== "day-return-trips") {
                setRegionFilter("ALL");
              }
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0f1c2e]"
          >
            <option value="ALL">All 6 Categories ({data.services.length})</option>
            {data.categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0f1c2e]"
          >
            <option value="ALL">All Day-Return Regions</option>
            {data.regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0f1c2e]"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Deactivated Only</option>
          </select>
        </div>

        <div className="text-xs text-slate-500">
          Showing <strong className="text-[#0f1c2e]">{filteredServices.length}</strong>{" "}
          of {data.services.length} services
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0f1c2e] text-white text-[11px] uppercase tracking-wider">
                <th className="py-3 px-3.5 font-bold">Service / Route</th>
                <th className="py-3 px-2.5 font-bold">Category</th>
                <th className="py-3 px-2.5 font-bold text-right">K.M</th>
                {VEHICLE_CODES.map((vc) => (
                  <th
                    key={vc.code}
                    className="py-3 px-2.5 font-bold text-right whitespace-nowrap"
                  >
                    {vc.label}
                  </th>
                ))}
                <th className="py-3 px-2.5 font-bold text-center">Status</th>
                {canWrite && (
                  <th className="py-3 px-3.5 font-bold text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredServices.map((svc) => (
                <tr
                  key={svc.id}
                  className={`hover:bg-[#f8fafc] ${
                    !svc.isActive ? "opacity-55 bg-slate-50" : ""
                  }`}
                >
                  <td className="py-2.5 px-3.5">
                    <div className="font-bold text-[#0f1c2e]">
                      {svc.displayName}
                    </div>
                    {svc.sourceName !== svc.displayName && (
                      <div className="text-[10.5px] text-slate-400">
                        Excel: {svc.sourceName}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-2.5">
                    <div className="font-semibold text-slate-700">
                      {svc.categoryName}
                    </div>
                    {svc.region && (
                      <div className="text-[10.5px] text-slate-500">
                        {svc.region}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-2.5 text-right whitespace-nowrap font-semibold">
                    {svc.distanceKm !== null ? `${svc.distanceKm} km` : "—"}
                  </td>
                  {VEHICLE_CODES.map((vc) => (
                    <td
                      key={vc.code}
                      className="py-2.5 px-2.5 text-right whitespace-nowrap font-mono font-bold text-[#0f1c2e]"
                    >
                      {svc.fares[vc.code].toLocaleString("en-US")}
                    </td>
                  ))}
                  <td className="py-2.5 px-2.5 text-center">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        svc.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {svc.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  {canWrite && (
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(svc)}
                          title="Edit service & fares"
                          className="rounded-lg border border-slate-200 bg-white hover:border-[#0f766e] p-1.5 text-slate-700 hover:text-[#0f766e] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(svc)}
                          title={svc.isActive ? "Deactivate" : "Reactivate"}
                          className="rounded-lg border border-slate-200 bg-white hover:border-amber-500 p-1.5 text-slate-700 hover:text-amber-700 cursor-pointer"
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {editor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-[#0f1c2e] text-white">
              <h3 className="font-bold text-sm">
                {editor.id
                  ? "Edit Vehicle Rate Service"
                  : "Add Vehicle Rate Service"}
              </h3>
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="text-white/75 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="p-5 space-y-4 text-xs">
              {editorError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 font-semibold text-rose-700">
                  {editorError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">
                    Source Name *
                  </label>
                  <input
                    type="text"
                    value={editor.sourceName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditor((prev) =>
                        prev
                          ? {
                              ...prev,
                              sourceName: val,
                              displayName:
                                prev.id === null
                                  ? cleanRateDisplayName(val)
                                  : prev.displayName,
                            }
                          : null
                      );
                    }}
                    placeholder="e.g. Kathmandu to Pokhara Day Return"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold text-[#0f1c2e]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">
                    Public Display Name *
                  </label>
                  <input
                    type="text"
                    value={editor.displayName}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, displayName: e.target.value } : null
                      )
                    }
                    placeholder="Cleaned public route name"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold text-[#0f1c2e]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">
                    Category *
                  </label>
                  <select
                    value={editor.categorySlug}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev
                          ? {
                              ...prev,
                              categorySlug: e.target.value as RateCategorySlug,
                            }
                          : null
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold text-[#0f1c2e]"
                  >
                    {data.categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">
                    Day-Return Region
                  </label>
                  <select
                    value={editor.region}
                    disabled={editor.categorySlug !== "day-return-trips"}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, region: e.target.value } : null
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold text-[#0f1c2e] disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">None</option>
                    {data.regions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">
                    Distance K.M (Blank = NULL)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={editor.distanceKmRaw}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, distanceKmRaw: e.target.value } : null
                      )
                    }
                    placeholder="NULL"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold text-[#0f1c2e]"
                  />
                </div>
              </div>

              <div>
                <span className="block font-bold text-slate-600 mb-1.5">
                  Integer Vehicle Fares *
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {VEHICLE_CODES.map((vc) => (
                    <div key={vc.code}>
                      <label className="block text-[10.5px] font-bold uppercase text-slate-500 mb-0.5">
                        {vc.label}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        required
                        value={editor.fares[vc.code]}
                        onChange={(e) =>
                          setEditor((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  fares: {
                                    ...prev.fares,
                                    [vc.code]: e.target.value,
                                  },
                                }
                              : null
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 px-2.5 py-2 font-mono font-bold text-[#0f1c2e]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editor.isActive}
                  onChange={(e) =>
                    setEditor((prev) =>
                      prev ? { ...prev, isActive: e.target.checked } : null
                    )
                  }
                  className="accent-[#0f766e]"
                />
                <span className="font-bold text-[#0f1c2e]">
                  Active (visible in public Route &amp; Fare Finder)
                </span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingService}
                  className="rounded-xl bg-[#0f766e] hover:bg-[#115e59] px-5 py-2 font-bold text-white cursor-pointer"
                >
                  {savingService ? "Saving..." : "Save Service & Fares"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
