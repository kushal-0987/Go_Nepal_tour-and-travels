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
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  canWrite: boolean;
  initialStats: AdminHotelStats;
  initialHotels: AdminHotelRow[];
  initialProviders: AdminProviderRow[];
  initialEnquiries: AdminEnquiryRow[];
}) {
  const [hotels, setHotels] = useState(initialHotels);
  const [query, setQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [tab, setTab] = useState<"properties" | "providers" | "enquiries">("properties");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredHotels = hotels.filter((h) => {
    if (countryFilter !== "all" && h.countrySlug !== countryFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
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

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Hotels & Accommodation"
      subtitle="Manage local-image hotel properties, publication status, supplier API connections, and stay enquiries."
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
            <span>Verified Properties</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#0f1c2e]">
            {initialStats.verifiedCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            all images stored locally &amp; approved
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Local Photos &amp; Links</span>
            <ImageIcon className="h-4 w-4 text-[#0f766e]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[#0f1c2e]">
            {initialStats.tripStopLinkCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            exact-locality stop links · {initialStats.verifiedPhotosCount} photos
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
            { id: "properties" as const, label: `Properties (${hotels.length})` },
            { id: "providers" as const, label: `Supplier APIs (${initialProviders.length})` },
            { id: "enquiries" as const, label: `Enquiries (${initialEnquiries.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-[#0f766e] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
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
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Category / Star</th>
                  <th className="px-4 py-3">Media &amp; Sources</th>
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
                        {h.mediaCount} local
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

      {/* Tab 2: Supplier APIs */}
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
