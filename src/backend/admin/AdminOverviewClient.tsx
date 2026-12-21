"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Globe2,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Mountain,
  ShieldCheck,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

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

export default function AdminOverviewClient({
  admin,
  permissions,
  stats,
  recentBookings,
  recentInquiries,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  stats: AdminOverviewStatsDTO;
  recentBookings: RecentBookingDTO[];
  recentInquiries: RecentInquiryDTO[];
}) {
  const canReadTrips = permissions.includes("trips:read");
  const canReadBookings = permissions.includes("bookings:read");
  const canReadCrm = permissions.includes("crm:read");

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Operations Overview"
      subtitle="Manage countries, categories, regions, expedition packages, and live guest bookings."
      actions={
        <>
          {canReadTrips && (
            <Link
              href="/admin/taxonomy"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e] transition-colors"
            >
              <Globe2 className="h-4 w-4 text-[#0f766e]" />
              <span>Countries &amp; Regions</span>
            </Link>
          )}
          {canReadTrips && (
            <Link
              href="/admin/categories"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0f1c2e] hover:border-[#0f766e] hover:text-[#0f766e] transition-colors"
            >
              <Layers className="h-4 w-4 text-[#0f766e]" />
              <span>Categories</span>
            </Link>
          )}
          {canReadTrips && (
            <Link
              href="/admin/trips"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] hover:bg-[#115e59] px-4 py-2 text-sm font-semibold text-white transition-colors shadow-xs"
            >
              <Mountain className="h-4 w-4" />
              <span>Manage Trips</span>
            </Link>
          )}
        </>
      }
    >
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#475569]">
              Countries &amp; Regions
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f766e]/10 text-[#0f766e]">
              <Globe2 className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl sm:text-4xl text-[#0f1c2e] tabular-nums">
            {stats.countriesActive}{" "}
            <span className="font-sans text-base font-normal text-[#475569]">
              / {stats.regionsActive} regions
            </span>
          </p>
          <p className="text-sm text-[#475569] tabular-nums">
            {stats.countriesTotal} total countries · {stats.regionsTotal} total regions
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#475569]">
              Published Trips
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f766e]/10 text-[#0f766e]">
              <Mountain className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl sm:text-4xl text-[#0f1c2e] tabular-nums">
            {stats.tripsPublished}{" "}
            <span className="font-sans text-base font-normal text-[#475569]">
              / {stats.tripsTotal} total
            </span>
          </p>
          <p className="text-sm text-[#475569] tabular-nums">
            {stats.categoriesActive} active trip categories
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#475569]">
              Booking Pipeline
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CalendarClock className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl sm:text-4xl text-[#0f1c2e] tabular-nums">
            {stats.bookingsPending}{" "}
            <span className="font-sans text-base font-normal text-[#475569]">
              pending
            </span>
          </p>
          <p className="text-sm text-[#475569] tabular-nums">
            {stats.bookingsTotal} total expedition bookings
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#475569]">
              Leads &amp; Subscribers
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-[#0f766e]">
              <MessageSquare className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading font-bold text-3xl sm:text-4xl text-[#0f1c2e] tabular-nums">
            {stats.inquiriesNew}{" "}
            <span className="font-sans text-base font-normal text-[#475569]">
              new leads
            </span>
          </p>
          <p className="text-sm text-[#475569] tabular-nums">
            {stats.inquiriesTotal} inquiries · {stats.subscribersActive} subscribers
          </p>
        </div>
      </div>

      {/* Quick Action Modules */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {canReadTrips && (
          <Link
            href="/admin/taxonomy"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-[#0f766e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f766e]/10 text-[#0f766e]">
                <Globe2 className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#0f766e]" />
            </div>
            <h2 className="mt-4 font-heading font-bold text-xl text-[#0f1c2e]">
              Countries &amp; Regions
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
              Add destination countries and organize regional sub-groups displayed in the live navbar mega-menu.
            </p>
          </Link>
        )}

        {canReadTrips && (
          <Link
            href="/admin/categories"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-[#0f766e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f766e]/10 text-[#0f766e]">
                <Layers className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#0f766e]" />
            </div>
            <h2 className="mt-4 font-heading font-bold text-xl text-[#0f1c2e]">
              Trip Categories
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
              Manage mega-menu categories like Trekking Routes, Tours, Peak Climbing, and Short Treks.
            </p>
          </Link>
        )}

        {canReadTrips && (
          <Link
            href="/admin/trips"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-[#0f766e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f766e]/10 text-[#0f766e]">
                <MapPin className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#0f766e]" />
            </div>
            <h2 className="mt-4 font-heading font-bold text-xl text-[#0f1c2e]">
              Trips &amp; Itineraries
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
              Publish trekking packages, upload photos &amp; route maps, update tariffs, FAQs, and itineraries.
            </p>
          </Link>
        )}

        <Link
          href="/admin/security"
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-emerald-600 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-emerald-700" />
          </div>
          <h2 className="mt-4 font-heading font-bold text-xl text-[#0f1c2e]">
            Security &amp; Audit Trail
          </h2>
          <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
            Inspect active administrator sessions, rotate your Argon2id passphrase, and review audit logs.
          </p>
        </Link>
      </div>

      {/* Live Pipeline Previews */}
      {(canReadBookings || canReadCrm) && (
        <div className="grid gap-6 lg:grid-cols-2">
          {canReadBookings && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-[#0f766e]">
                  <CalendarClock className="h-4 w-4 text-[#0f766e]" />
                  <h2 className="font-heading font-bold text-lg text-[#0f1c2e]">
                    Recent Bookings
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#475569]">
                  Latest {recentBookings.length}
                </span>
              </div>

              {recentBookings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="pb-2.5 pr-3">Ref</th>
                        <th className="pb-2.5 pr-3">Trip</th>
                        <th className="pb-2.5 pr-3">Guest</th>
                        <th className="pb-2.5 pr-3">Tariff</th>
                        <th className="pb-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/80">
                          <td className="py-3 pr-3 font-mono text-xs font-medium text-[#0f766e] whitespace-nowrap">
                            {b.reference}
                          </td>
                          <td className="py-3 pr-3 font-medium text-[#0f1c2e] truncate max-w-[160px]">
                            {b.tripName}
                          </td>
                          <td className="py-3 pr-3 text-[#475569] truncate max-w-[120px]">
                            {b.customerName}
                          </td>
                          <td className="py-3 pr-3 font-semibold text-[#0f766e] tabular-nums whitespace-nowrap">
                            ${b.totalAmount.toLocaleString("en-US")}
                          </td>
                          <td className="py-3">
                            <span className="inline-block rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-[#0f1c2e]">
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-[#475569]">
                  No booking requests recorded yet.
                </p>
              )}
            </section>
          )}

          {canReadCrm && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-[#0f766e]">
                  <Mail className="h-4 w-4 text-[#0f766e]" />
                  <h2 className="font-heading font-bold text-lg text-[#0f1c2e]">
                    Recent Inquiries
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#475569]">
                  Latest {recentInquiries.length}
                </span>
              </div>

              {recentInquiries.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="pb-2.5 pr-3">Ref</th>
                        <th className="pb-2.5 pr-3">Guest</th>
                        <th className="pb-2.5 pr-3">Interest / Type</th>
                        <th className="pb-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentInquiries.map((inq) => (
                        <tr key={inq.id} className="hover:bg-slate-50/80">
                          <td className="py-3 pr-3 font-mono text-xs font-medium text-[#0f766e] whitespace-nowrap">
                            {inq.reference}
                          </td>
                          <td className="py-3 pr-3 font-medium text-[#0f1c2e] truncate max-w-[140px]">
                            {inq.fullName}
                          </td>
                          <td className="py-3 pr-3 text-[#475569] truncate max-w-[160px]">
                            {inq.interest || inq.type}
                          </td>
                          <td className="py-3">
                            <span className="inline-block rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-[#0f766e]">
                              {inq.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-[#475569]">
                  No customer inquiries recorded yet.
                </p>
              )}
            </section>
          )}
        </div>
      )}
    </AdminShell>
  );
}
