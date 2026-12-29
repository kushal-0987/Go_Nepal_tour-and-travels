"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  ImageIcon,
  Link2,
  Mail,
  Plug,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";
import { authFetch } from "@/backend/lib/auth/client";

interface AdminHotelRow {
  id: string;
  slug: string;
  name: string;
  propertyType: string;
  internalCategory: string;
  officialStarRating: number | null;
  priceStatus: string;
  verificationStatus: string;
  publicationStatus: string;
  isFeatured: boolean;
  countrySlug: string;
  country: string;
  locality: string;
  localitySlug: string;
  primaryImage: string;
  mediaCount: number;
  verifiedMediaCount: number;
  sourceCount: number;
  roomTypeCount: number;
  tripLinkCount: number;
  enquiryCount: number;
  officialWebsite: string | null;
  updatedAt: string;
}

interface AdminProviderRow {
  id: string;
  code: string;
  name: string;
  docsUrl: string;
  isConnected: boolean;
  isActive: boolean;
  statusNote: string | null;
  capabilities: string[];
}

interface AdminEnquiryRow {
  id: string;
  reference: string;
  customerName: string;
  email: string;
  phone: string | null;
  hotelName: string | null;
  roomCategory: string | null;
  checkIn: string | null;
  checkOut: string | null;
  adults: number;
  children: number;
  rooms: number;
  message: string | null;
  status: string;
  createdAt: string;
}

interface AdminMediaRow {
  id: string;
  hotelId: string;
  hotelName: string;
  hotelSlug: string;
  countrySlug: string;
  localitySlug: string;
  locality: string;
  imageUrl: string;
  altText: string;
  category: string;
  sourceUrl: string | null;
  provider: string | null;
  licence: string | null;
  attribution: string | null;
  verificationStatus: string;
  isPrimary: boolean;
}

interface AdminHotelStats {
  totalHotels: number;
  publishedCount: number;
  draftCount: number;
  verifiedCount: number;
  pendingVerificationCount: number;
  verifiedPhotosCount: number;
  pendingPhotosCount: number;
  tripStopLinkCount: number;
  totalEnquiries: number;
  byCountry: Record<string, number>;
}

export default function AdminHotelsClient({
  admin,
  permissions,
  canWrite,
  initialStats,
  initialHotels,
  initialProviders,
  initialEnquiries,
  initialMediaItems,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  canWrite: boolean;
  initialStats: AdminHotelStats;
  initialHotels: AdminHotelRow[];
  initialProviders: AdminProviderRow[];
  initialEnquiries: AdminEnquiryRow[];
  initialMediaItems: AdminMediaRow[];
}) {
  const [hotels, setHotels] = useState(initialHotels);
  const [mediaItems, setMediaItems] = useState(initialMediaItems);
  const [mediaFilter, setMediaFilter] = useState<"ALL" | "PENDING" | "VERIFIED" | "REJECTED">("ALL");
  const [query, setQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [tab, setTab] = useState<"properties" | "photos" | "providers" | "enquiries">("properties");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredHotels = hotels.filter((h) => {
    if (countryFilter !== "all" && h.countrySlug !== countryFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      async function patchMedia(
    mediaId: string,
    verificationStatus: "VERIFIED" | "PENDING" | "REJECTED",
  ) {
    if (!canWrite) return;
    setSavingId(mediaId);
    setNotice(null);
    try {
      const res = await authFetch("/api/admin/hotels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaId, verificationStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.error || "Photo update failed.");
        return;
      }
      setMediaItems((prev) =>
        prev.map((m) => (m.id === mediaId ? { ...m, verificationStatus } : m)),
      );
      window.dispatchEvent(new Event("admin:notifications-refresh"));
      setNotice(`Photo marked as ${verificationStatus}.`);
    } catch {
      setNotice("Network error updating photo status.");
    } finally {
      setSavingId(null);
    }
  }

  async function approveAllPendingPhotos() {
    if (!canWrite) return;
    setSavingId("BULK_PHOTOS");
    setNotice(null);
    try {
      const res = await authFetch("/api/admin/hotels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE_ALL_PENDING_PHOTOS" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.error || "Bulk photo approval failed.");
        return;
      }
      setMediaItems((prev) =>
        prev.map((m) =>
          m.verificationStatus === "PENDING"
            ? { ...m, verificationStatus: "VERIFIED" }
            : m,
        ),
      );
      window.dispatchEvent(new Event("admin:notifications-refresh"));
      setNotice(`Approved ${data.count ?? 0} pending photo(s).`);
    } catch {
      setNotice("Network error during bulk photo approval.");
    } finally {
      setSavingId(null);
    }
  }

  async function approveAllPendingProperties() {
    if (!canWrite) return;
    setSavingId("BULK_PROPS");
    setNotice(null);
    try {
      const res = await authFetch("/api/admin/hotels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE_ALL_PENDING_PROPERTIES" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.error || "Bulk property approval failed.");
        return;
      }
      setHotels((prev) =>
        prev.map((h) =>
          h.verificationStatus === "PENDING_VERIFICATION" ||
          h.publicationStatus === "PENDING_REVIEW"
            ? {
                ...h,
                verificationStatus: "VERIFIED",
                publicationStatus: "APPROVED",
              }
            : h,
        ),
      );
      window.dispatchEvent(new Event("admin:notifications-refresh"));
      setNotice(`Approved ${data.count ?? 0} pending propert(ies).`);
    } catch {
      setNotice("Network error during bulk property approval.");
    } finally {
      setSavingId(null);
    }
  }

  const pendingPhotosCount = mediaItems.filter(
    (m) => m.verificationStatus === "PENDING",
  ).length;
  const pendingPropsCount = hotels.filter(
    (h) =>
      h.verificationStatus === "PENDING_VERIFICATION" ||
      h.publicationStatus === "PENDING_REVIEW",
  ).length;

  const filteredMedia = mediaItems.filter((m) =>
    mediaFilter === "ALL" ? true : m.verificationStatus === mediaFilter,
  );

  return (
        h.name.toLowerCase().includes(q) ||
        h.locality.toLowerCase().includes(q) ||
        h.internalCategory.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function patchHotel(
    id: string,
    payload: {
      publicationStatus?: string;
      verificationStatus?: string;
      isFeatured?: boolean;
    },
  ) {
    if (!canWrite) return;
    setSavingId(id);
    setNotice(null);
    try {
      const res = await authFetch("/api/admin/hotels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.error || "Update failed.");
        return;
      }
      setHotels((prev) =>
        prev.map((h) => (h.id === id ? { ...h, ...payload } : h)),
      );
      setNotice("Saved hotel update.");
    } catch {
      setNotice("Network error saving update.");
    } finally {
      setSavingId(null);
    }
  }

  async function patchMedia(
    mediaId: string,
    verificationStatus: "VERIFIED" | "PENDING" | "REJECTED",
  ) {
    if (!canWrite) return;
    setSavingId(mediaId);
    setNotice(null);
    try {
      const res = await authFetch("/api/admin/hotels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaId, verificationStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.error || "Photo update failed.");
        return;
      }
      setMediaItems((prev) =>
        prev.map((m) => (m.id === mediaId ? { ...m, verificationStatus } : m)),
      );
      window.dispatchEvent(new Event("admin:notifications-refresh"));
      setNotice(`Photo marked as ${verificationStatus}.`);
    } catch {
      setNotice("Network error updating photo status.");
    } finally {
      setSavingId(null);
    }
  }

  async function approveAllPendingPhotos() {
    if (!canWrite) return;
    setSavingId("BULK_PHOTOS");
    setNotice(null);
    try {
      const res = await authFetch("/api/admin/hotels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE_ALL_PENDING_PHOTOS" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.error || "Bulk photo approval failed.");
        return;
      }
      setMediaItems((prev) =>
        prev.map((m) =>
          m.verificationStatus === "PENDING"
            ? { ...m, verificationStatus: "VERIFIED" }
            : m,
        ),
      );
      window.dispatchEvent(new Event("admin:notifications-refresh"));
      setNotice(`Approved ${data.count ?? 0} pending photo(s).`);
    } catch {
      setNotice("Network error during bulk photo approval.");
    } finally {
      setSavingId(null);
    }
  }

  async function approveAllPendingProperties() {
    if (!canWrite) return;
    setSavingId("BULK_PROPS");
    setNotice(null);
    try {
      const res = await authFetch("/api/admin/hotels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE_ALL_PENDING_PROPERTIES" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setNotice(data.error || "Bulk property approval failed.");
        return;
      }
      setHotels((prev) =>
        prev.map((h) =>
          h.verificationStatus === "PENDING_VERIFICATION" ||
          h.publicationStatus === "PENDING_REVIEW"
            ? {
                ...h,
                verificationStatus: "VERIFIED",
                publicationStatus: "APPROVED",
              }
            : h,
        ),
      );
      window.dispatchEvent(new Event("admin:notifications-refresh"));
      setNotice(`Approved ${data.count ?? 0} pending propert(ies).`);
    } catch {
      setNotice("Network error during bulk property approval.");
    } finally {
      setSavingId(null);
    }
  }

  const pendingPhotosCount = mediaItems.filter(
    (m) => m.verificationStatus === "PENDING",
  ).length;
  const pendingPropsCount = hotels.filter(
    (h) =>
      h.verificationStatus === "PENDING_VERIFICATION" ||
      h.publicationStatus === "PENDING_REVIEW",
  ).length;

  const filteredMedia = mediaItems.filter((m) =>
    mediaFilter === "ALL" ? true : m.verificationStatus === mediaFilter,
  );

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Hotels & Accommodation"
      subtitle="Manage real verified properties, photo attribution, publication status, supplier API connections, and stay enquiries."
      actions={
        <Link
          href="/hotels"
          target="_blank"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-bold text-white hover:bg-[#115e59]"
        >
          View Public Directory
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Properties</span>
            <Building2 className="h-4 w-4 text-[#0f766e]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#0f1c2e]">
            {initialStats.totalHotels}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {initialStats.publishedCount} published · {initialStats.draftCount} draft
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Verification Status</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#0f1c2e]">
            {initialStats.verifiedCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            verified · {initialStats.pendingVerificationCount} source/pending
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Photos &amp; Tour Links</span>
            <ImageIcon className="h-4 w-4 text-[#0f766e]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#0f1c2e]">
            {initialStats.tripStopLinkCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            exact-locality stop links · {initialStats.verifiedPhotosCount} verified photos
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Stay Enquiries</span>
            <Mail className="h-4 w-4 text-[#0f766e]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#0f1c2e]">
            {initialStats.totalEnquiries}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Nepal {initialStats.byCountry.nepal ?? 0} · India{" "}
            {initialStats.byCountry.india ?? 0} · Tibet{" "}
            {initialStats.byCountry.tibet ?? 0} · Kailash{" "}
            {initialStats.byCountry.kailash ?? 0}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 rounded-xl border border-slate-200 bg-white p-1">
          {[
            {
              id: "properties" as const,
              label: `Properties (${hotels.length})`,
              alertCount: pendingPropsCount,
            },
            {
              id: "photos" as const,
              label: `Photos & Approval (${mediaItems.length})`,
              alertCount: pendingPhotosCount,
            },
            {
              id: "providers" as const,
              label: `Supplier APIs (${initialProviders.length})`,
              alertCount: 0,
            },
            {
              id: "enquiries" as const,
              label: `Enquiries (${initialEnquiries.length})`,
              alertCount: 0,
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-[#0f766e] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>{t.label}</span>
              {t.alertCount > 0 && (
                <span
                  title={`${t.alertCount} awaiting approval`}
                  className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                  {t.alertCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {notice && (
          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
            {notice}
          </span>
        )}
      </div>

      {/* Tab 1: Properties */}
      {tab === "properties" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="flex flex-1 min-w-[220px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search property, locality, or category..."
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="all">All Regions</option>
              <option value="nepal">Nepal</option>
              <option value="india">India</option>
              <option value="tibet">Tibet</option>
              <option value="kailash">Kailash</option>
            </select>
            {canWrite && pendingPropsCount > 0 && (
              <button
                type="button"
                disabled={savingId === "BULK_PROPS"}
                onClick={approveAllPendingProperties}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {savingId === "BULK_PROPS"
                  ? "Approving..."
                  : `Approve All Pending (${pendingPropsCount})`}
              </button>
            )}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Category / Star</th>
                  <th className="px-4 py-3">Evidence</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3">Publication</th>
                  <th className="px-4 py-3">Featured</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHotels.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={h.primaryImage}
                          alt={h.name}
                          className="h-10 w-14 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div>
                          <Link
                            href={`/hotels/${h.countrySlug}/${h.localitySlug}/${h.slug}`}
                            target="_blank"
                            className="font-bold text-[#0f1c2e] hover:text-[#0f766e]"
                          >
                            {h.name}
                          </Link>
                          <p className="text-[11px] text-slate-500">
                            {h.propertyType} · {h.tripLinkCount} tour links
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-800">{h.locality}</span>
                      <span className="block text-[11px] capitalize text-slate-500">
                        {h.countrySlug}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-800">{h.internalCategory}</span>
                      {h.officialStarRating ? (
                        <span className="ml-1.5 inline-flex items-center gap-0.5 text-amber-600 font-bold">
                          <Star className="h-3 w-3 fill-current" />
                          {h.officialStarRating}
                        </span>
                      ) : (
                        <span className="block text-[10.5px] text-slate-400">
                          No official star cert.
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-600">
                      <span className="inline-flex items-center gap-1 mr-2">
                        <ImageIcon className="h-3 w-3" />
                        {h.verifiedMediaCount}/{h.mediaCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Link2 className="h-3 w-3" />
                        {h.sourceCount} src
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={!canWrite || savingId === h.id}
                        value={h.verificationStatus}
                        onChange={(e) =>
                          patchHotel(h.id, { verificationStatus: e.target.value })
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold"
                      >
                        <option value="VERIFIED">VERIFIED</option>
                        <option value="SOURCE_SUPPORTED">SOURCE SUPPORTED</option>
                        <option value="PENDING_VERIFICATION">PENDING</option>
                        <option value="CONFLICT">CONFLICT</option>
                        <option value="INACTIVE">INACTIVE</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={!canWrite || savingId === h.id}
                        value={h.publicationStatus}
                        onChange={(e) =>
                          patchHotel(h.id, { publicationStatus: e.target.value })
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold"
                      >
                        <option value="DRAFT">DRAFT</option>
                        <option value="PENDING_REVIEW">PENDING REVIEW</option>
                        <option value="APPROVED">APPROVED</option>
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={!canWrite || savingId === h.id}
                        onClick={() => patchHotel(h.id, { isFeatured: !h.isFeatured })}
                        className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold cursor-pointer ${
                          h.isFeatured
                            ? "bg-[#0f766e] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {h.isFeatured ? "Featured" : "Standard"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Photos & Approval Queue */}
      {tab === "photos" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="flex flex-wrap gap-2">
              {(["ALL", "PENDING", "VERIFIED", "REJECTED"] as const).map((status) => {
                const count =
                  status === "ALL"
                    ? mediaItems.length
                    : mediaItems.filter((m) => m.verificationStatus === status).length;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setMediaFilter(status)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                      mediaFilter === status
                        ? "bg-[#0f1c2e] text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {status} ({count})
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3">
              {canWrite && pendingPhotosCount > 0 && (
                <button
                  type="button"
                  disabled={savingId === "BULK_PHOTOS"}
                  onClick={approveAllPendingPhotos}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:opacity-60 cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {savingId === "BULK_PHOTOS"
                    ? "Approving All..."
                    : `Approve All Pending (${pendingPhotosCount})`}
                </button>
              )}
              <p className="text-xs text-slate-500 hidden sm:block">
                Review property photos and attribution before publishing.
              </p>
            </div>
          </div>

          {filteredMedia.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No photos match the selected status filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMedia.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="relative aspect-[16/10] bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.imageUrl}
                      alt={m.altText}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase ${
                        m.verificationStatus === "VERIFIED"
                          ? "bg-emerald-600 text-white"
                          : m.verificationStatus === "REJECTED"
                          ? "bg-rose-600 text-white"
                          : "bg-amber-500 text-white"
                      }`}
                    >
                      {m.verificationStatus}
                    </span>
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10.5px] font-semibold capitalize text-white">
                      {m.category}
                      {m.isPrimary ? " · Primary" : ""}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4 space-y-2">
                    <div>
                      <Link
                        href={`/hotels/${m.countrySlug}/${m.localitySlug}/${m.hotelSlug}`}
                        target="_blank"
                        className="text-sm font-bold text-[#0f1c2e] hover:text-[#0f766e]"
                      >
                        {m.hotelName}
                      </Link>
                      <p className="text-[11px] capitalize text-slate-500">
                        {m.locality} · {m.countrySlug}
                      </p>
                    </div>

                    <p className="text-[11px] text-slate-600 line-clamp-2">
                      <strong>Alt:</strong> {m.altText}
                    </p>

                    <div className="text-[11px] text-slate-500 space-y-0.5">
                      {m.provider && (
                        <p>
                          <strong>Provider:</strong> {m.provider}
                        </p>
                      )}
                      {m.licence && (
                        <p>
                          <strong>Licence:</strong> {m.licence}
                        </p>
                      )}
                      {m.attribution && (
                        <p>
                          <strong>Attribution:</strong> {m.attribution}
                        </p>
                      )}
                      {m.sourceUrl && (
                        <a
                          href={m.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#0f766e] hover:underline"
                        >
                          Source URL <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="mt-auto grid grid-cols-3 gap-1.5 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        disabled={!canWrite || savingId === m.id}
                        onClick={() => patchMedia(m.id, "VERIFIED")}
                        className={`rounded-lg px-2 py-1.5 text-[11px] font-bold cursor-pointer transition-colors disabled:opacity-50 ${
                          m.verificationStatus === "VERIFIED"
                            ? "bg-emerald-600 text-white"
                            : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        }`}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={!canWrite || savingId === m.id}
                        onClick={() => patchMedia(m.id, "PENDING")}
                        className={`rounded-lg px-2 py-1.5 text-[11px] font-bold cursor-pointer transition-colors disabled:opacity-50 ${
                          m.verificationStatus === "PENDING"
                            ? "bg-amber-500 text-white"
                            : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                        }`}
                      >
                        Pending
                      </button>
                      <button
                        type="button"
                        disabled={!canWrite || savingId === m.id}
                        onClick={() => patchMedia(m.id, "REJECTED")}
                        className={`rounded-lg px-2 py-1.5 text-[11px] font-bold cursor-pointer transition-colors disabled:opacity-50 ${
                          m.verificationStatus === "REJECTED"
                            ? "bg-rose-600 text-white"
                            : "bg-rose-50 text-rose-800 hover:bg-rose-100"
                        }`}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Supplier APIs */}
      {tab === "providers" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {initialProviders.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Plug className="h-4 w-4 text-[#0f766e]" />
                  <h3 className="font-bold text-[#0f1c2e]">{p.name}</h3>
                </div>
                {p.isConnected ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                    <Clock className="h-3 w-3" />
                    Not Connected
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                {p.statusNote || "Awaiting API credentials and supplier certification."}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {p.capabilities.map((cap) => (
                  <span
                    key={cap}
                    className="rounded bg-slate-100 px-2 py-0.5 text-[10.5px] font-medium text-slate-700"
                  >
                    {cap}
                  </span>
                ))}
              </div>
              <a
                href={p.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0f766e] hover:underline"
              >
                API Documentation <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Enquiries */}
      {tab === "enquiries" && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          {initialEnquiries.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No hotel stay enquiries submitted yet.
            </div>
          ) : (
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Hotel / Request</th>
                  <th className="px-4 py-3">Stay</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initialEnquiries.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3 font-mono font-bold text-[#0f766e]">
                      {e.reference}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-[#0f1c2e]">{e.customerName}</span>
                      <span className="block text-slate-500">{e.email}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-800">
                        {e.hotelName || "Tour Package Stay"}
                      </span>
                      {e.message && (
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                          {e.message}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {e.adults}A · {e.children}C · {e.rooms}R
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-700">
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </AdminShell>
  );
}
