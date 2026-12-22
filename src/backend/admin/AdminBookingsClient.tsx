"use client";

import { useState } from "react";
import { CalendarClock, Mail, Phone, Users } from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";
import { authFetch } from "@/backend/lib/auth/client";

export interface AdminBookingItemDTO {
  id: string;
  reference: string;
  tripSlug: string;
  tripName: string;
  departureDate: string | null;
  travellers: number;
  totalAmount: number;
  currency: string;
  status: string;
  paymentStatus: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  specialNotes: string | null;
  createdAt: string;
}

export interface AdminInquiryItemDTO {
  id: string;
  reference: string;
  type: string;
  status: string;
  priority: string;
  fullName: string;
  email: string;
  phone: string | null;
  country: string | null;
  interest: string | null;
  routeName: string | null;
  groupSize: number | null;
  message: string | null;
  createdAt: string;
}

const BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "DEPOSIT_PAID",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

const PAYMENT_STATUSES = ["UNPAID", "PARTIAL", "PAID", "REFUNDED"];

const INQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "NEGOTIATION",
  "WON",
  "LOST",
  "ARCHIVED",
];

export default function AdminBookingsClient({
  admin,
  permissions,
  initialBookings,
  initialInquiries,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialBookings: AdminBookingItemDTO[];
  initialInquiries: AdminInquiryItemDTO[];
}) {
  const [tab, setTab] = useState<"bookings" | "inquiries">("bookings");
  const [bookings, setBookings] = useState(initialBookings);
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [savingId, setSavingId] = useState<string | null>(null);

  const canWriteBookings = permissions.includes("bookings:write");
  const canWriteCrm = permissions.includes("crm:write");
  const pendingBookingsCount = bookings.filter((b) => b.status === "PENDING").length;
  const newInquiriesCount = inquiries.filter((i) => i.status === "NEW").length;

  async function updateBooking(
    id: string,
    patch: { status?: string; paymentStatus?: string }
  ) {
    setSavingId(id);
    try {
      const res = await authFetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
        );
        window.dispatchEvent(new Event("admin:notifications-refresh"));
      }
    } finally {
      setSavingId(null);
    }
  }

  async function updateInquiry(id: string, patch: { status?: string }) {
    setSavingId(id);
    try {
      const res = await authFetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((inq) => (inq.id === id ? { ...inq, ...patch } : inq))
        );
        window.dispatchEvent(new Event("admin:notifications-refresh"));
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Bookings & CRM Inquiries"
      subtitle="Review expedition reservations, custom trek inquiries, and update guest statuses."
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "bookings"
              ? "bg-[#0f766e] text-white"
              : "bg-white border border-slate-200 text-[#0f1c2e] hover:border-[#0f766e]"
          }`}
        >
          <CalendarClock className="h-4 w-4" />
          <span>Expedition Bookings ({bookings.length})</span>
          {pendingBookingsCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              {pendingBookingsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab("inquiries")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "inquiries"
              ? "bg-[#0f766e] text-white"
              : "bg-white border border-slate-200 text-[#0f1c2e] hover:border-[#0f766e]"
          }`}
        >
          <Mail className="h-4 w-4" />
          <span>Custom Trek Inquiries ({inquiries.length})</span>
          {newInquiriesCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              {newInquiriesCount}
            </span>
          )}
        </button>
      </div>

      {tab === "bookings" ? (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          {bookings.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No expedition bookings recorded yet. Bookings submitted from the live website will appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Trek / Package</th>
                    <th className="px-4 py-3">Traveler</th>
                    <th className="px-4 py-3">Group &amp; Total</th>
                    <th className="px-4 py-3">Booking Status</th>
                    <th className="px-4 py-3">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <tr
                      key={b.id}
                      className={
                        b.status === "PENDING"
                          ? "bg-rose-50/45 hover:bg-rose-50/70"
                          : "hover:bg-slate-50/70"
                      }
                    >
                      <td className="px-4 py-3.5 align-top">
                        <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0f766e]">
                          {b.status === "PENDING" && (
                            <span
                              title="New pending booking"
                              className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse shrink-0"
                            />
                          )}
                          <span>{b.reference}</span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {new Date(b.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-semibold text-[#0f1c2e]">
                          {b.tripName}
                        </div>
                        {b.departureDate && (
                          <div className="text-xs text-slate-500 mt-0.5">
                            Departs: {new Date(b.departureDate).toLocaleDateString()}
                          </div>
                        )}
                        {b.specialNotes && (
                          <p className="text-xs text-slate-500 mt-1 max-w-xs">
                            Note: {b.specialNotes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-semibold text-[#0f1c2e]">
                          {b.customerName}
                        </div>
                        <div className="text-xs text-slate-500">{b.customerEmail}</div>
                        {b.customerPhone && (
                          <div className="text-xs text-slate-500 inline-flex items-center gap-1 mt-0.5">
                            <Phone className="h-3 w-3" />
                            {b.customerPhone}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="inline-flex items-center gap-1 font-medium text-[#0f1c2e]">
                          <Users className="h-3.5 w-3.5 text-[#0f766e]" />
                          {b.travellers} pax
                        </div>
                        <div className="font-bold text-[#0f766e] mt-0.5">
                          {b.currency} {b.totalAmount.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <select
                          disabled={!canWriteBookings || savingId === b.id}
                          value={b.status}
                          onChange={(e) =>
                            updateBooking(b.id, { status: e.target.value })
                          }
                          className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0f1c2e]"
                        >
                          {BOOKING_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <select
                          disabled={!canWriteBookings || savingId === b.id}
                          value={b.paymentStatus}
                          onChange={(e) =>
                            updateBooking(b.id, { paymentStatus: e.target.value })
                          }
                          className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0f1c2e]"
                        >
                          {PAYMENT_STATUSES.map((ps) => (
                            <option key={ps} value={ps}>
                              {ps}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          {inquiries.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No custom trek inquiries yet. Inquiries from the Plan Trip / Book modal appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Traveler</th>
                    <th className="px-4 py-3">Trek / Interest</th>
                    <th className="px-4 py-3">Message</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inquiries.map((inq) => (
                    <tr
                      key={inq.id}
                      className={
                        inq.status === "NEW"
                          ? "bg-rose-50/45 hover:bg-rose-50/70"
                          : "hover:bg-slate-50/70"
                      }
                    >
                      <td className="px-4 py-3.5 align-top">
                        <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0f766e]">
                          {inq.status === "NEW" && (
                            <span
                              title="New inquiry arrived"
                              className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse shrink-0"
                            />
                          )}
                          <span>{inq.reference}</span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {new Date(inq.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-semibold text-[#0f1c2e]">
                          {inq.fullName}
                        </div>
                        <div className="text-xs text-slate-500">{inq.email}</div>
                        {inq.phone && (
                          <div className="text-xs text-slate-500">{inq.phone}</div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-semibold text-[#0f1c2e]">
                          {inq.interest || inq.routeName || inq.type}
                        </div>
                        {inq.groupSize && (
                          <div className="text-xs text-slate-500">
                            Group size: {inq.groupSize}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top max-w-sm">
                        <p className="text-xs text-slate-600 whitespace-pre-wrap">
                          {inq.message || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <select
                          disabled={!canWriteCrm || savingId === inq.id}
                          value={inq.status}
                          onChange={(e) =>
                            updateInquiry(inq.id, { status: e.target.value })
                          }
                          className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0f1c2e]"
                        >
                          {INQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
