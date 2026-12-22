"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Eye,
  Globe2,
  Mail,
  Mountain,
  Palette,
  RefreshCw,
  Search,
  ShieldCheck,
  Undo2,
  Users,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";
import { authFetch } from "@/backend/lib/auth/client";

export interface AdminOverviewStatsDTO {
  countriesActive: number;
  countriesTotal: number;
  categoriesActive: number;
  categoriesTotal: number;
  regionsActive: number;
  regionsTotal: number;
  tripsPublished: number;
  tripsTotal: number;
  bookingsPending: number;
  bookingsTotal: number;
  inquiriesNew: number;
  inquiriesTotal: number;
  subscribersActive: number;
}

export interface RecentBookingDTO {
  id: string;
  reference: string;
  tripName: string;
  customerName: string;
  travellers: number;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface RecentInquiryDTO {
  id: string;
  reference: string;
  fullName: string;
  interest: string | null;
  type: string;
  status: string;
  priority: string;
  createdAt: string;
}

export interface UndoHistoryItemDTO {
  id: string;
  savedAt: string;
  label: string;
}

function formatShortDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function statusPillClass(status: string) {
  const s = status.toUpperCase();
  if (s === "CONFIRMED" || s === "RESOLVED") {
    return "bg-emerald-100 text-emerald-700";
  }
  if (s === "CANCELLED" || s === "CLOSED") {
    return "bg-slate-200 text-slate-600";
  }
  if (s === "PENDING" || s === "IN_PROGRESS") {
    return "bg-amber-100 text-amber-800";
  }
  return "bg-sky-100 text-sky-700";
}

export default function AdminOverviewClient({
  admin,
  permissions,
  stats,
  recentBookings,
  recentInquiries,
  undoHistory: initialHistory,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  stats: AdminOverviewStatsDTO;
  recentBookings: RecentBookingDTO[];
  recentInquiries: RecentInquiryDTO[];
  undoHistory: UndoHistoryItemDTO[];
}) {
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [previewKey, setPreviewKey] = useState(0);
  const [undoHistory, setUndoHistory] =
    useState<UndoHistoryItemDTO[]>(initialHistory);
  const [undoing, setUndoing] = useState(false);
  const [undoMsg, setUndoMsg] = useState<string | null>(null);

  const pendingAlerts = stats.bookingsPending + stats.inquiriesNew;

  // Real calculated Website Health %
  const healthScore = useMemo(() => {
    const tripRatio =
      stats.tripsTotal > 0 ? stats.tripsPublished / stats.tripsTotal : 1;
    const countryRatio =
      stats.countriesTotal > 0
        ? stats.countriesActive / stats.countriesTotal
        : 1;
    const catRatio =
      stats.categoriesTotal > 0
        ? stats.categoriesActive / stats.categoriesTotal
        : 1;
    return Math.round(
      Math.min(100, (tripRatio * 0.5 + countryRatio * 0.25 + catRatio * 0.25) * 100)
    );
  }, [stats]);

  const circumference = 2 * Math.PI * 52;
  const strokeOffset = circumference - (healthScore / 100) * circumference;

  async function handleUndoAppearance() {
    setUndoing(true);
    setUndoMsg(null);
    try {
      const res = await authFetch("/api/admin/appearance", { method: "POST" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setUndoMsg(d.error || "No previous change available to undo.");
        return;
      }
      const restored = await res.json();
      setUndoHistory(
        Array.isArray(restored.history)
          ? restored.history.map((h: UndoHistoryItemDTO) => ({
              id: h.id,
              savedAt: h.savedAt,
              label: h.label,
            }))
          : []
      );
      setPreviewKey((k) => k + 1);
      setUndoMsg("Last live appearance change undone & preview refreshed.");
    } catch {
      setUndoMsg("Could not undo change. Please try again.");
    } finally {
      setUndoing(false);
    }
  }

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push("/admin/trips");
      return;
    }
    router.push(`/admin/trips?q=${encodeURIComponent(q)}`);
  }

  const avatarInitial = (admin.name || admin.email || "G")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Good morning, Go Nepal!"
      subtitle="Manage your website, tours, treks, and live operations from one place."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleQuickSearch} className="relative hidden sm:block">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trips & tours..."
              className="w-56 rounded-full border border-slate-200 bg-[#f8fafc] pl-9 pr-4 py-1.5 text-xs font-medium text-[#0f1c2e] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </form>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Website Live
          </Link>

          <Link
            href="/admin/bookings"
            aria-label="Pending notifications"
            className="relative grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-[#0f766e] hover:text-[#0f766e] transition-colors"
          >
            <Bell className="h-4 w-4" />
            {pendingAlerts > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {pendingAlerts > 99 ? "99+" : pendingAlerts}
              </span>
            )}
          </Link>

          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#0f1c2e] text-xs font-extrabold text-white">
            {avatarInitial}
          </span>
        </div>
      }
    >
      {/* 1. MISTY HIMALAYAN WELCOME BANNER */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-6 py-5 shadow-xs">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/footer-mountains.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 object-cover object-bottom opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white via-white/95 to-transparent"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0f766e]">
              &mdash; Daily Operations Snapshot
            </p>
            <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f1c2e]">
              What&apos;s next today?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {pendingAlerts > 0
                ? `You have ${stats.bookingsPending} pending booking${
                    stats.bookingsPending === 1 ? "" : "s"
                  } and ${stats.inquiriesNew} new inquir${
                    stats.inquiriesNew === 1 ? "y" : "ies"
                  } waiting for a reply.`
                : "Everything is caught up — a great time to add new tours, publish a travel guide, or refresh your homepage theme."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/trips"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-bold text-white hover:bg-[#0d9488] transition-colors"
            >
              <Mountain className="h-3.5 w-3.5" />
              Manage Trips &amp; Tours
            </Link>
            <Link
              href="/admin/appearance"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e] transition-colors"
            >
              <Palette className="h-3.5 w-3.5 text-[#0f766e]" />
              Theme &amp; Navbar
            </Link>
          </div>
        </div>
      </div>

      {/* 2. 4 CONNECTED KPI STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Link
          href="/admin/taxonomy"
          className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:border-[#0f766e]/50 hover:shadow-md transition-all flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#e6f4f1] text-[#0f766e]">
              <Globe2 className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Countries &amp; Regions
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#0f1c2e] tabular-nums">
                {stats.countriesActive}{" "}
                <span className="text-sm font-semibold text-slate-400">
                  / {stats.countriesTotal}
                </span>
              </div>
              <div className="mt-0.5 text-[11.5px] text-slate-500">
                {stats.regionsActive} active regions
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#0f766e] group-hover:translate-x-0.5 transition-all" />
        </Link>

        <Link
          href="/admin/trips"
          className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:border-[#0f766e]/50 hover:shadow-md transition-all flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#e6f4f1] text-[#0f766e]">
              <Mountain className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Published Trips &amp; Tours
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#0f1c2e] tabular-nums">
                {stats.tripsPublished}{" "}
                <span className="text-sm font-semibold text-slate-400">
                  / {stats.tripsTotal}
                </span>
              </div>
              <div className="mt-0.5 text-[11.5px] text-slate-500">
                {stats.tripsPublished === stats.tripsTotal
                  ? "All trips live"
                  : `${stats.tripsTotal - stats.tripsPublished} drafts`}
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#0f766e] group-hover:translate-x-0.5 transition-all" />
        </Link>

        <Link
          href="/admin/bookings"
          className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:border-[#0f766e]/50 hover:shadow-md transition-all flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#e6f4f1] text-[#0f766e]">
              <CalendarClock className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Booking Pipeline
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#0f1c2e] tabular-nums">
                {stats.bookingsPending}
              </div>
              <div className="mt-0.5 text-[11.5px] text-slate-500">
                {stats.bookingsPending === 0
                  ? "No pending bookings"
                  : `${stats.bookingsTotal} total bookings`}
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#0f766e] group-hover:translate-x-0.5 transition-all" />
        </Link>

        <Link
          href="/admin/bookings"
          className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:border-[#0f766e]/50 hover:shadow-md transition-all flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#e6f4f1] text-[#0f766e]">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                New Leads &amp; Subscribers
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#0f1c2e] tabular-nums">
                {stats.inquiriesNew + stats.subscribersActive}
              </div>
              <div className="mt-0.5 text-[11.5px] text-slate-500">
                {stats.inquiriesNew} new inquiries &middot;{" "}
                {stats.subscribersActive} subs
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#0f766e] group-hover:translate-x-0.5 transition-all" />
        </Link>
      </div>

      {/* 3. LIVE ACTUAL HOMEPAGE PREVIEW + WEBSITE HEALTH GAUGE */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-stretch">
        {/* LIVE IFRAME PREVIEW OF THE EXACT ACTUAL HOMEPAGE */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e6f4f1] text-[#0f766e]">
                <Mountain className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-[#0f1c2e]">
                  Homepage Preview
                </h3>
                <p className="text-[11px] text-slate-500">
                  Live embedded view of your exact landing page (/)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-emerald-700 mr-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Live
              </span>
              <button
                type="button"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e] cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Refresh
              </button>
              <Link
                href="/admin/appearance"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e]"
              >
                <Palette className="h-3 w-3" />
                Edit Theme
              </Link>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1 rounded-full border border-[#0f766e]/30 bg-[#e6f4f1] px-3 py-1.5 text-xs font-bold text-[#0f766e] hover:bg-[#0f766e] hover:text-white transition-colors"
              >
                <Eye className="h-3 w-3" />
                Preview
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Scaled Live Browser Frame */}
          <div className="relative h-[340px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <iframe
              key={previewKey}
              ref={iframeRef}
              src="/"
              title="Live Go Nepal Expedition Homepage Preview"
              className="h-[720px] w-[1440px] origin-top-left border-0 bg-white"
              style={{ transform: "scale(0.54)" }}
            />
          </div>
        </section>

        {/* WEBSITE HEALTH RING + UNDO LIVE UPDATES */}
        <section className="flex flex-col gap-5">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs flex-1 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#e6f4f1] text-[#0f766e]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-extrabold text-[#0f1c2e]">
                  Website Health
                </h3>
              </div>
              <Link
                href="/admin/seo"
                className="text-xs font-bold text-[#0f766e] hover:underline"
              >
                View Details →
              </Link>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative h-[126px] w-[126px] shrink-0">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#e6edf0"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold text-[#0f1c2e] tabular-nums">
                    {healthScore}%
                  </span>
                  <span className="text-[10.5px] font-semibold text-slate-500">
                    Site Health
                  </span>
                </div>
              </div>

              <ul className="space-y-2 text-xs font-medium text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0f766e] shrink-0" />
                  <span>
                    {stats.tripsPublished}/{stats.tripsTotal} trips published
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0f766e] shrink-0" />
                  <span>
                    {stats.categoriesActive} active categories
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0f766e] shrink-0" />
                  <span>
                    {stats.countriesActive} destination countries
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0f766e] shrink-0" />
                  <span>Live preview connected</span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl bg-[#e6f4f1] px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#0f766e]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Your website is in great shape!</span>
            </div>
          </div>
        </section>
      </div>

      {/* 4. UNDO LIVE CHANGES BAR (Quick Revert for Live Admin Updates) */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff4e8] text-[#d97724]">
              <Undo2 className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[#0f1c2e]">
                Undo Live Website Changes
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {undoHistory.length > 0
                  ? `${undoHistory.length} saved snapshot${
                      undoHistory.length === 1 ? "" : "s"
                    } available — latest: "${undoHistory[0].label}"`
                  : "Every live save from Theme & Navbar stores an automatic rollback snapshot here."}
              </p>
              {undoMsg && (
                <p className="text-xs font-bold text-[#0f766e] mt-1">{undoMsg}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUndoAppearance}
              disabled={undoing || undoHistory.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f1c2e] px-4 py-2 text-xs font-bold text-white hover:bg-[#0f766e] disabled:opacity-45 cursor-pointer transition-colors"
            >
              <Undo2 className="h-3.5 w-3.5" />
              {undoing ? "Reverting..." : "Undo Last Change"}
            </button>
            <Link
              href="/admin/appearance"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e]"
            >
              Edit Theme &amp; Navbar
            </Link>
            <Link
              href="/admin/seo"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e]"
            >
              SEO History
            </Link>
          </div>
        </div>
      </section>

      {/* 5. BOTTOM 2-COLUMN LIVE TABLES: RECENT BOOKINGS & RECENT INQUIRIES */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Recent Bookings */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#e6f4f1] text-[#0f766e]">
                <CalendarClock className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-extrabold text-[#0f1c2e]">
                Recent Bookings
              </h3>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-bold text-[#0f766e] hover:underline"
            >
              View All →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5">Customer</th>
                  <th className="pb-2.5">Trip</th>
                  <th className="pb-2.5">Date</th>
                  <th className="pb-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-slate-500 font-medium"
                    >
                      No bookings yet.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="py-3 font-bold text-[#0f1c2e]">
                        <span className="inline-flex items-center gap-2">
                          <span className="grid h-7 w-7 rounded-full bg-sky-100 text-sky-700 text-[11px] font-extrabold place-items-center shrink-0">
                            {b.customerName.charAt(0).toUpperCase()}
                          </span>
                          <span className="truncate max-w-[130px]">
                            {b.customerName}
                          </span>
                        </span>
                      </td>
                      <td className="py-3 text-slate-600 truncate max-w-[150px]">
                        {b.tripName}
                      </td>
                      <td className="py-3 text-slate-500 whitespace-nowrap">
                        {formatShortDate(b.createdAt)}
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${statusPillClass(
                            b.status
                          )}`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Inquiries */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#e6f4f1] text-[#0f766e]">
                <Mail className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-extrabold text-[#0f1c2e]">
                Recent Inquiries
              </h3>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-bold text-[#0f766e] hover:underline"
            >
              View All →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5">Name</th>
                  <th className="pb-2.5">Subject</th>
                  <th className="pb-2.5">Date</th>
                  <th className="pb-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentInquiries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-slate-500 font-medium"
                    >
                      No inquiries yet.
                    </td>
                  </tr>
                ) : (
                  recentInquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-slate-50/70">
                      <td className="py-3 font-bold text-[#0f1c2e]">
                        {inq.fullName}
                      </td>
                      <td className="py-3 text-slate-600 truncate max-w-[160px]">
                        {inq.interest || inq.type}
                      </td>
                      <td className="py-3 text-slate-500 whitespace-nowrap">
                        {formatShortDate(inq.createdAt)}
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${statusPillClass(
                            inq.status
                          )}`}
                        >
                          {inq.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
