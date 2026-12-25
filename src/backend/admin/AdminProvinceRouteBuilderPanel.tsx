"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  GitBranch,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { authFetch } from "@/backend/lib/auth/client";
import {
  evaluatePublishGate,
  validateDurationConsistency,
  validateRouteStopsQA,
  type ProvinceRelationValue,
  type RouteSegmentModeValue,
  type SourceStatusValue,
  type WorkflowStageValue,
} from "@/backend/lib/route-qa";

export interface RouteStopFormDraft {
  name: string;
  district: string;
  provinceSlug: string;
  destinationId: string;
  latitude: string;
  longitude: string;
  elevationM: string;
  segmentMode: RouteSegmentModeValue;
  isStart: boolean;
  isEnd: boolean;
  isOvernight: boolean;
  stayNote: string;
}

export interface AdditionalProvinceFormDraft {
  provinceSlug: string;
  relationType: Exclude<ProvinceRelationValue, "PRIMARY">;
}

export interface ProvinceRouteFieldsState {
  workflowStage: WorkflowStageValue;
  sourceStatus: SourceStatusValue | "";
  catalogueCode: string;
  packageType: string;
  durationNights: string;
  clientDurationNote: string;
  validationNotes: string;
  routeSummary: string;
  primaryProvinceSlug: string;
  additionalProvinces: AdditionalProvinceFormDraft[];
  packageFamilySlug: string;
  variantDifference: string;
  priceConfirmed: boolean;
  altitudeApplies: boolean;
  difficultyApproved: boolean;
  imageVerified: boolean;
  imageSourceUrl: string;
  imageProvider: string;
  imageLicense: string;
  imageCheckedAt: string;
  routeStops: RouteStopFormDraft[];
  sourceCodes: string[];
}

interface AdminProvinceOption {
  id: string;
  slug: string;
  officialName: string;
  shortLabel: string;
}

interface AdminDestinationOption {
  id: string;
  slug: string;
  name: string;
  district: string | null;
  latitude: number | null;
  longitude: number | null;
  elevationM: number | null;
  isResearchLead: boolean;
  province: { slug: string; shortLabel: string };
}

interface AdminSourceOption {
  code: string;
  title: string;
  publisher: string;
  url: string;
}

export interface AdminSiblingSummary {
  id: string;
  slug: string;
  name: string;
  days: number;
  durationNights: number | null;
  isPublished: boolean;
  workflowStage: string;
  sourceStatus: string | null;
  variantDifference: string | null;
}

const INPUT_CLS =
  "w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-sm text-[#0f1c2e] placeholder:text-slate-400 focus:border-[#0f766e] focus:outline-none focus:ring-2 focus:ring-[#0f766e]/15 disabled:bg-slate-50";

const LABEL_CLS =
  "block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5";

const PACKAGE_TYPES = ["Tours", "Treks", "Pilgrimage", "Wildlife", "Adventure"];
const WORKFLOW_STAGES: WorkflowStageValue[] = [
  "DRAFT",
  "NEEDS_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "ARCHIVED",
];
const SOURCE_STATUSES: { value: SourceStatusValue; label: string }[] = [
  { value: "CLIENT_CONFIRMED", label: "CLIENT CONFIRMED" },
  { value: "SOURCE_SUPPORTED", label: "SOURCE-SUPPORTED" },
  { value: "PROPOSED", label: "PROPOSED (Planning Draft)" },
  { value: "CONFLICT_HOLD", label: "CONFLICT / HOLD (Blocked from Publish)" },
  { value: "RESEARCH_LEAD", label: "RESEARCH LEAD (Blocked from Publish)" },
];
const SEGMENT_MODES: { value: RouteSegmentModeValue; label: string }[] = [
  { value: "ROAD", label: "Road / 4WD" },
  { value: "TREK", label: "Trek / Trail" },
  { value: "FLIGHT", label: "Flight / STOL" },
  { value: "CABLE_CAR", label: "Cable Car" },
  { value: "BOAT", label: "Boat" },
];

export default function AdminProvinceRouteBuilderPanel({
  tripId,
  tripSlug,
  days,
  startPoint,
  endPoint,
  itineraryCount,
  isPublished,
  canWrite,
  value,
  siblings = [],
  onChange,
  onStatusMessage,
}: {
  tripId: string | null;
  tripSlug: string;
  days: number;
  startPoint: string;
  endPoint: string;
  itineraryCount: number;
  isPublished: boolean;
  canWrite: boolean;
  value: ProvinceRouteFieldsState;
  siblings?: AdminSiblingSummary[];
  onChange: (patch: Partial<ProvinceRouteFieldsState>) => void;
  onStatusMessage?: (msg: { type: "ok" | "err"; text: string }) => void;
}) {
  const router = useRouter();
  const [provinces, setProvinces] = useState<AdminProvinceOption[]>([]);
  const [destinations, setDestinations] = useState<AdminDestinationOption[]>([]);
  const [sources, setSources] = useState<AdminSourceOption[]>([]);
  const [selectedDestId, setSelectedDestId] = useState("");
  const [creatingVariant, setCreatingVariant] = useState(false);

  useEffect(() => {
    let active = true;
    authFetch("/api/admin/provinces", { cache: "no-store" })
      .then((r) => r.json())
      .then((json: {
        ok?: boolean;
        provinces?: AdminProvinceOption[];
        destinations?: AdminDestinationOption[];
        sources?: AdminSourceOption[];
      }) => {
        if (!active || !json.ok) return;
        setProvinces(json.provinces ?? []);
        setDestinations(json.destinations ?? []);
        setSources(json.sources ?? []);
      })
      .catch(() => {
        // ignore fetch errors
      });
    return () => {
      active = false;
    };
  }, []);

  const parsedNights =
    value.durationNights.trim() !== "" && !Number.isNaN(Number(value.durationNights))
      ? Number.parseInt(value.durationNights, 10)
      : null;

  const durationQa = useMemo(
    () =>
      validateDurationConsistency({
        days,
        durationNights: parsedNights,
        itineraryDayCount: itineraryCount,
        overnightStopCount: value.routeStops.filter((s) => s.isOvernight).length,
      }),
    [days, parsedNights, itineraryCount, value.routeStops],
  );

  const routeQa = useMemo(
    () =>
      validateRouteStopsQA({
        stops: value.routeStops.map((s) => ({
          name: s.name,
          district: s.district || null,
          provinceSlug: s.provinceSlug || null,
          latitude: s.latitude.trim() !== "" ? Number(s.latitude) : null,
          longitude: s.longitude.trim() !== "" ? Number(s.longitude) : null,
          elevationM: s.elevationM.trim() !== "" ? Number(s.elevationM) : null,
          segmentMode: s.segmentMode,
          isStart: s.isStart,
          isEnd: s.isEnd,
          isOvernight: s.isOvernight,
        })),
        startPoint,
        endPoint,
        durationNights: parsedNights,
      }),
    [value.routeStops, startPoint, endPoint, parsedNights],
  );

  const publishGate = useMemo(
    () =>
      evaluatePublishGate({
        wantsPublished: true,
        workflowStage: value.workflowStage,
        sourceStatus: value.sourceStatus || null,
        imageVerified: value.imageVerified,
        itineraryDayCount: itineraryCount,
      }),
    [value.workflowStage, value.sourceStatus, value.imageVerified, itineraryCount],
  );

  function toggleAdditionalProvince(provSlug: string) {
    if (!canWrite || provSlug === value.primaryProvinceSlug) return;
    const exists = value.additionalProvinces.some((p) => p.provinceSlug === provSlug);
    if (exists) {
      onChange({
        additionalProvinces: value.additionalProvinces.filter(
          (p) => p.provinceSlug !== provSlug,
        ),
      });
    } else {
      onChange({
        additionalProvinces: [
          ...value.additionalProvinces,
          { provinceSlug: provSlug, relationType: "CROSS_PROVINCE" },
        ],
      });
    }
  }

  function updateAdditionalProvinceType(
    provSlug: string,
    relationType: Exclude<ProvinceRelationValue, "PRIMARY">,
  ) {
    onChange({
      additionalProvinces: value.additionalProvinces.map((p) =>
        p.provinceSlug === provSlug ? { ...p, relationType } : p,
      ),
    });
  }

  function addStopFromDestination() {
    if (!selectedDestId) return;
    const dest = destinations.find((d) => d.id === selectedDestId);
    if (!dest) return;
    const nextStops: RouteStopFormDraft[] = [
      ...value.routeStops,
      {
        name: dest.name,
        district: dest.district ?? "",
        provinceSlug: dest.province.slug,
        destinationId: dest.id,
        latitude: dest.latitude !== null ? String(dest.latitude) : "",
        longitude: dest.longitude !== null ? String(dest.longitude) : "",
        elevationM: dest.elevationM !== null ? String(dest.elevationM) : "",
        segmentMode: "ROAD",
        isStart: value.routeStops.length === 0,
        isEnd: false,
        isOvernight: true,
        stayNote: "",
      },
    ];
    onChange({ routeStops: nextStops });
    setSelectedDestId("");
  }

  function addBlankStop() {
    onChange({
      routeStops: [
        ...value.routeStops,
        {
          name: "",
          district: "",
          provinceSlug: value.primaryProvinceSlug || "bagmati",
          destinationId: "",
          latitude: "",
          longitude: "",
          elevationM: "",
          segmentMode: "ROAD",
          isStart: value.routeStops.length === 0,
          isEnd: false,
          isOvernight: false,
          stayNote: "",
        },
      ],
    });
  }

  function updateStop(idx: number, patch: Partial<RouteStopFormDraft>) {
    onChange({
      routeStops: value.routeStops.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  }

  function moveStop(idx: number, delta: -1 | 1) {
    const target = idx + delta;
    if (target < 0 || target >= value.routeStops.length) return;
    const copy = [...value.routeStops];
    const [picked] = copy.splice(idx, 1);
    copy.splice(target, 0, picked);
    onChange({ routeStops: copy });
  }

  function removeStop(idx: number) {
    onChange({
      routeStops: value.routeStops.filter((_, i) => i !== idx),
    });
  }

  function toggleSourceCode(code: string) {
    if (!canWrite) return;
    const exists = value.sourceCodes.includes(code);
    onChange({
      sourceCodes: exists
        ? value.sourceCodes.filter((c) => c !== code)
        : [...value.sourceCodes, code],
    });
  }

  async function handleCreateSiblingVariant() {
    if (!tripId || !canWrite) return;
    setCreatingVariant(true);
    try {
      const res = await authFetch(`/api/admin/trips/${tripId}/sibling-variant`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        trip?: { id: string; slug: string; name: string };
      };
      if (!res.ok || !json.ok || !json.trip) {
        onStatusMessage?.({
          type: "err",
          text: json.error || "Unable to create sibling route variant.",
        });
        return;
      }
      onStatusMessage?.({
        type: "ok",
        text: `Created draft sibling variant "${json.trip.name}". Opening variant editor...`,
      });
      router.push(`/admin/trips/${json.trip.id}?tab=route-builder`);
      router.refresh();
    } catch {
      onStatusMessage?.({
        type: "err",
        text: "Network error creating sibling route variant.",
      });
    } finally {
      setCreatingVariant(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Safe Publish Gate & Draft Preview Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
              1. Editorial Governance, Source Status &amp; Safe Publish Gate
            </p>
            <p className="text-sm text-[#475569] mt-1">
              Packages marked <strong>CONFLICT / HOLD</strong> or{" "}
              <strong>RESEARCH LEAD</strong> are locked from approval or public
              publishing on both the UI and server API.
            </p>
          </div>
          {tripSlug && (
            <Link
              href={
                isPublished
                  ? `/destinations/${tripSlug}`
                  : `/destinations/${tripSlug}?preview=1`
              }
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0f766e]/30 bg-[#f0fdfa] px-3.5 py-2 text-xs font-semibold text-[#0f766e] hover:bg-[#ccfbf1]"
            >
              <span>{isPublished ? "Open Public Page" : "Preview Draft Page"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {!publishGate.allowed ? (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 flex items-start gap-3">
            <Lock className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Safe Publish Lock Active</p>
              <ul className="mt-1 list-disc pl-4 text-xs space-y-0.5">
                {publishGate.blockingErrors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : publishGate.reviewWarnings.length > 0 ? (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Pre-Publish Verification Notes</p>
              <ul className="mt-1 list-disc pl-4 text-xs space-y-0.5">
                {publishGate.reviewWarnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Ready for approval / publishing when editorial review is complete.</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={LABEL_CLS}>Workflow Stage</label>
            <select
              disabled={!canWrite}
              value={value.workflowStage}
              onChange={(e) =>
                onChange({ workflowStage: e.target.value as WorkflowStageValue })
              }
              className={INPUT_CLS}
            >
              {WORKFLOW_STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLS}>Source &amp; Evidence Status</label>
            <select
              disabled={!canWrite}
              value={value.sourceStatus}
              onChange={(e) =>
                onChange({ sourceStatus: e.target.value as SourceStatusValue | "" })
              }
              className={INPUT_CLS}
            >
              <option value="">Unspecified / Legacy</option>
              {SOURCE_STATUSES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLS}>Province Package Type</label>
            <select
              disabled={!canWrite}
              value={value.packageType}
              onChange={(e) => onChange({ packageType: e.target.value })}
              className={INPUT_CLS}
            >
              <option value="">Auto-detect from categories</option>
              {PACKAGE_TYPES.map((pt) => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLS}>Catalogue Code (Internal)</label>
            <input
              type="text"
              disabled={!canWrite}
              value={value.catalogueCode}
              onChange={(e) => onChange({ catalogueCode: e.target.value })}
              placeholder="e.g. KOS-01, BAG-09"
              className={INPUT_CLS}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-2">
          <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs cursor-pointer">
            <input
              type="checkbox"
              disabled={!canWrite}
              checked={value.priceConfirmed}
              onChange={(e) => onChange({ priceConfirmed: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-[#0f766e]"
            />
            <span>
              <strong className="block text-[#0f1c2e]">Price Confirmed</strong>
              <span className="text-slate-500">
                Uncheck to show &ldquo;Request a quote&rdquo; publicly
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs cursor-pointer">
            <input
              type="checkbox"
              disabled={!canWrite}
              checked={value.altitudeApplies}
              onChange={(e) => onChange({ altitudeApplies: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-[#0f766e]"
            />
            <span>
              <strong className="block text-[#0f1c2e]">Altitude Applies</strong>
              <span className="text-slate-500">
                Hide elevation metric on lowland city/wildlife tours
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs cursor-pointer">
            <input
              type="checkbox"
              disabled={!canWrite}
              checked={value.difficultyApproved}
              onChange={(e) =>
                onChange({ difficultyApproved: e.target.checked })
              }
              className="mt-0.5 h-4 w-4 accent-[#0f766e]"
            />
            <span>
              <strong className="block text-[#0f1c2e]">Difficulty Approved</strong>
              <span className="text-slate-500">
                Show verified difficulty grade on public detail page
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs cursor-pointer">
            <input
              type="checkbox"
              disabled={!canWrite}
              checked={value.imageVerified}
              onChange={(e) => onChange({ imageVerified: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-[#0f766e]"
            />
            <span>
              <strong className="block text-[#0f1c2e]">Photo Location-Verified</strong>
              <span className="text-slate-500">
                Confirm hero image depicts this exact destination
              </span>
            </span>
          </label>
        </div>

        {/* Image Attribution Fields */}
        <div className="grid gap-4 sm:grid-cols-3 pt-1">
          <div>
            <label className={LABEL_CLS}>Image Provider / Credit</label>
            <input
              type="text"
              disabled={!canWrite}
              value={value.imageProvider}
              onChange={(e) => onChange({ imageProvider: e.target.value })}
              placeholder="e.g. Wikimedia Commons / Client Photo"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Image License</label>
            <input
              type="text"
              disabled={!canWrite}
              value={value.imageLicense}
              onChange={(e) => onChange({ imageLicense: e.target.value })}
              placeholder="e.g. CC BY-SA 4.0"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Image Source URL</label>
            <input
              type="text"
              disabled={!canWrite}
              value={value.imageSourceUrl}
              onChange={(e) => onChange({ imageSourceUrl: e.target.value })}
              placeholder="https://commons.wikimedia.org/wiki/File:..."
              className={INPUT_CLS}
            />
          </div>
        </div>
      </section>

      {/* 2. Province Selector (Primary + Cross-Province Many-to-Many) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
            2. Nepal Province Associations (Many-to-Many)
          </p>
          <p className="text-sm text-[#475569] mt-1">
            Assign one Primary Province and tag any Cross-Province or Transfer-Stop
            provinces so multi-province routes appear in all relevant province views
            without duplicating the trip record.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Primary Province</label>
            <select
              disabled={!canWrite}
              value={value.primaryProvinceSlug}
              onChange={(e) => {
                const nextPrimary = e.target.value;
                onChange({
                  primaryProvinceSlug: nextPrimary,
                  additionalProvinces: value.additionalProvinces.filter(
                    (ap) => ap.provinceSlug !== nextPrimary,
                  ),
                });
              }}
              className={INPUT_CLS}
            >
              <option value="">None (International / Unassigned)</option>
              {provinces.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.officialName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLS}>Additional Provinces Covered</label>
            <div className="flex flex-wrap gap-2">
              {provinces
                .filter((p) => p.slug !== value.primaryProvinceSlug)
                .map((p) => {
                  const hit = value.additionalProvinces.find(
                    (ap) => ap.provinceSlug === p.slug,
                  );
                  return (
                    <div
                      key={p.slug}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${
                        hit
                          ? "border-[#0f766e] bg-[#f0fdfa] text-[#0f766e] font-semibold"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      <button
                        type="button"
                        disabled={!canWrite}
                        onClick={() => toggleAdditionalProvince(p.slug)}
                        className="cursor-pointer"
                      >
                        {hit ? "✓ " : "+ "}
                        {p.shortLabel}
                      </button>
                      {hit && (
                        <select
                          aria-label={`${p.shortLabel} relation type`}
                          disabled={!canWrite}
                          value={hit.relationType}
                          onChange={(e) =>
                            updateAdditionalProvinceType(
                              p.slug,
                              e.target.value as Exclude<
                                ProvinceRelationValue,
                                "PRIMARY"
                              >,
                            )
                          }
                          className="rounded border border-[#0f766e]/30 bg-white px-1 py-0.5 text-[11px] text-[#0f1c2e]"
                        >
                          <option value="CROSS_PROVINCE">Cross-Province</option>
                          <option value="INCLUDES_STOP">Transfer Stop</option>
                        </select>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Duration Validator & Editorial Notes */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
          3. Duration Consistency Validator &amp; Editorial Notes
        </p>

        {!durationQa.valid && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Duration &amp; Itinerary Consistency Warnings</span>
            </p>
            <ul className="list-disc pl-5 space-y-0.5">
              {durationQa.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={LABEL_CLS}>Duration Nights (Nullable)</label>
            <input
              type="number"
              min={0}
              disabled={!canWrite}
              value={value.durationNights}
              onChange={(e) => onChange({ durationNights: e.target.value })}
              placeholder={days > 1 ? String(days - 1) : "0"}
              className={INPUT_CLS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLS}>Client Duration / Source Note</label>
            <input
              type="text"
              disabled={!canWrite}
              value={value.clientDurationNote}
              onChange={(e) => onChange({ clientDurationNote: e.target.value })}
              placeholder="e.g. 4 Nights / 5 Days (CLIENT CONFIRMED)"
              className={INPUT_CLS}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLS}>Validation &amp; Operator Check Notes</label>
          <textarea
            rows={2}
            disabled={!canWrite}
            value={value.validationNotes}
            onChange={(e) => onChange({ validationNotes: e.target.value })}
            placeholder="Record seasonal road checks, STOL flight buffer requirements, or items needing operator confirmation..."
            className={INPUT_CLS}
          />
        </div>
      </section>

      {/* 4. Ordered Route Stops Builder & Route QA */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
              4. Ordered Route Stops Builder &amp; Route QA
            </p>
            <p className="text-sm text-[#475569] mt-1">
              Build the ordered route sequence with real destination coordinates and
              segment modes (Road, Trek, Flight, Cable Car, Boat). Unverified roads
              are never rendered as fake straight-line driving paths.
            </p>
          </div>
        </div>

        <div>
          <label className={LABEL_CLS}>Written Route Summary</label>
          <input
            type="text"
            disabled={!canWrite}
            value={value.routeSummary}
            onChange={(e) => onChange({ routeSummary: e.target.value })}
            placeholder="e.g. Kathmandu -> Charikot / Dolakha Bhimsen -> Kuri / Kalinchowk -> Kathmandu"
            className={INPUT_CLS}
          />
        </div>

        {!routeQa.valid && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Route QA Warnings</span>
            </p>
            <ul className="list-disc pl-5 space-y-0.5">
              {routeQa.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {canWrite && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <MapPin className="h-4 w-4 text-[#0f766e] shrink-0" />
            <select
              value={selectedDestId}
              onChange={(e) => setSelectedDestId(e.target.value)}
              className="flex-1 min-w-[220px] rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-[#0f1c2e]"
            >
              <option value="">Insert verified Nepal destination stop...</option>
              {destinations
                .filter((d) => !d.isResearchLead)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    [{d.province.shortLabel}] {d.name}
                    {d.district ? ` (${d.district})` : ""}
                  </option>
                ))}
            </select>
            <button
              type="button"
              disabled={!selectedDestId}
              onClick={addStopFromDestination}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0f766e] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Insert Destination</span>
            </button>
            <button
              type="button"
              onClick={addBlankStop}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f1c2e] hover:border-[#0f766e] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Custom Stop</span>
            </button>
          </div>
        )}

        {value.routeStops.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-6 text-center text-xs text-slate-500">
            No ordered route stops configured yet. Insert verified destinations or
            add custom stops above.
          </p>
        ) : (
          <div className="space-y-2.5">
            {value.routeStops.map((st, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0f766e]">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#0f766e] text-[11px] text-white">
                      {idx + 1}
                    </span>
                    <span>{st.name || "Untitled Stop"}</span>
                  </span>
                  {canWrite && (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveStop(idx, -1)}
                        className="rounded p-1 text-slate-500 hover:text-[#0f766e] disabled:opacity-30 cursor-pointer"
                        title="Move stop earlier"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === value.routeStops.length - 1}
                        onClick={() => moveStop(idx, 1)}
                        className="rounded p-1 text-slate-500 hover:text-[#0f766e] disabled:opacity-30 cursor-pointer"
                        title="Move stop later"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStop(idx)}
                        className="rounded p-1 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Remove stop"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
                  <div className="lg:col-span-2">
                    <input
                      type="text"
                      disabled={!canWrite}
                      value={st.name}
                      onChange={(e) => updateStop(idx, { name: e.target.value })}
                      placeholder="Stop / town / shrine name"
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      disabled={!canWrite}
                      value={st.district}
                      onChange={(e) => updateStop(idx, { district: e.target.value })}
                      placeholder="District"
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <select
                      disabled={!canWrite}
                      value={st.provinceSlug}
                      onChange={(e) =>
                        updateStop(idx, { provinceSlug: e.target.value })
                      }
                      className={INPUT_CLS}
                    >
                      <option value="">Province...</option>
                      {provinces.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.shortLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <select
                      disabled={!canWrite}
                      value={st.segmentMode}
                      onChange={(e) =>
                        updateStop(idx, {
                          segmentMode: e.target.value as RouteSegmentModeValue,
                        })
                      }
                      className={INPUT_CLS}
                    >
                      {SEGMENT_MODES.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={!canWrite}
                        checked={st.isStart}
                        onChange={(e) =>
                          updateStop(idx, { isStart: e.target.checked })
                        }
                      />
                      <span>Start</span>
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={!canWrite}
                        checked={st.isOvernight}
                        onChange={(e) =>
                          updateStop(idx, { isOvernight: e.target.checked })
                        }
                      />
                      <span>Night</span>
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={!canWrite}
                        checked={st.isEnd}
                        onChange={(e) =>
                          updateStop(idx, { isEnd: e.target.checked })
                        }
                      />
                      <span>End</span>
                    </label>
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-3">
                  <input
                    type="text"
                    disabled={!canWrite}
                    value={st.latitude}
                    onChange={(e) => updateStop(idx, { latitude: e.target.value })}
                    placeholder="Latitude (e.g. 27.7172)"
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    disabled={!canWrite}
                    value={st.longitude}
                    onChange={(e) => updateStop(idx, { longitude: e.target.value })}
                    placeholder="Longitude (e.g. 85.3240)"
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    disabled={!canWrite}
                    value={st.elevationM}
                    onChange={(e) => updateStop(idx, { elevationM: e.target.value })}
                    placeholder="Elevation m (optional)"
                    className={INPUT_CLS}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Sibling Route Variant Manager */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
              5. Sibling Route Variant Manager
            </p>
            <p className="text-sm text-[#475569] mt-1">
              Group materially different routes (e.g. <em>Rara by Air 8D</em> vs{" "}
              <em>Jumla–Rara Trek 9D</em>, or <em>Pathibhara 5D</em> vs{" "}
              <em>Pathibhara + Bhedetar 6D</em>) under one family slug.
            </p>
          </div>
          {tripId && canWrite && (
            <button
              type="button"
              disabled={creatingVariant}
              onClick={() => void handleCreateSiblingVariant()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0f766e] bg-[#f0fdfa] px-3.5 py-2 text-xs font-semibold text-[#0f766e] hover:bg-[#ccfbf1] disabled:opacity-50 cursor-pointer"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>
                {creatingVariant ? "Creating Variant..." : "Create Sibling Variant"}
              </span>
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={LABEL_CLS}>Package Family Slug</label>
            <input
              type="text"
              disabled={!canWrite}
              value={value.packageFamilySlug}
              onChange={(e) => onChange({ packageFamilySlug: e.target.value })}
              placeholder="e.g. rara-family, pathibhara-family"
              className={INPUT_CLS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLS}>How This Variant Differs</label>
            <input
              type="text"
              disabled={!canWrite}
              value={value.variantDifference}
              onChange={(e) => onChange({ variantDifference: e.target.value })}
              placeholder="Explain the difference in transport mode, route stops, or duration..."
              className={INPUT_CLS}
            />
          </div>
        </div>

        {siblings.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-semibold text-slate-600">
              Linked Sibling Variants in &ldquo;{value.packageFamilySlug}&rdquo; ({siblings.length}):
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {siblings.map((sib) => (
                <Link
                  key={sib.id}
                  href={`/admin/trips/${sib.id}?tab=route-builder`}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-[#0f766e] transition-colors block"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0f1c2e] truncate">
                      {sib.name}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        sib.isPublished
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {sib.isPublished ? "PUBLISHED" : sib.workflowStage}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {sib.durationNights !== null ? `${sib.durationNights}N / ` : ""}
                    {sib.days}D
                    {sib.sourceStatus ? ` · ${sib.sourceStatus}` : ""}
                  </p>
                  {sib.variantDifference && (
                    <p className="mt-1 text-[11px] text-slate-600 line-clamp-2">
                      {sib.variantDifference}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 6. Source Evidence Links (S01 - S41) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#0f766e]" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
            6. Grounded Source Evidence Register (S01–S41)
          </p>
        </div>
        <p className="text-xs text-slate-500">
          Select the official Nepal Tourism Board, TAAN, DNPWC, provincial
          government, or verified comparator sources supporting this route:
        </p>

        <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
          {sources.map((src) => {
            const checked = value.sourceCodes.includes(src.code);
            return (
              <label
                key={src.code}
                className={`flex items-start gap-3 px-3.5 py-2.5 text-xs cursor-pointer hover:bg-slate-50 ${
                  checked ? "bg-[#f0fdfa]/60" : ""
                }`}
              >
                <input
                  type="checkbox"
                  disabled={!canWrite}
                  checked={checked}
                  onChange={() => toggleSourceCode(src.code)}
                  className="mt-0.5 h-3.5 w-3.5 accent-[#0f766e]"
                />
                <div className="min-w-0 flex-1">
                  <span className="font-mono font-bold text-[#0f766e] mr-2">
                    [{src.code}]
                  </span>
                  <span className="font-semibold text-[#0f1c2e]">
                    {src.title}
                  </span>
                  <span className="text-slate-500 ml-1.5">
                    — {src.publisher}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}
