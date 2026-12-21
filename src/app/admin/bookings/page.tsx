import { Suspense } from "react";
import prisma from "@/backend/lib/prisma";
import { hasAdminPermission, requireAdmin } from "@/backend/lib/auth/guards";
import AdminBookingsClient from "@/backend/admin/AdminBookingsClient";

async function AdminBookingsGate() {
  const auth = await requireAdmin();
  const canReadBookings = hasAdminPermission(auth.admin.role, "bookings:read");
  const canReadCrm = hasAdminPermission(auth.admin.role, "crm:read");

  const [bookings, inquiries] = await Promise.all([
    canReadBookings
      ? prisma.booking.findMany({
          orderBy: { createdAt: "desc" },
          take: 150,
        })
      : Promise.resolve([]),
    canReadCrm
      ? prisma.inquiry.findMany({
          orderBy: { createdAt: "desc" },
          take: 150,
        })
      : Promise.resolve([]),
  ]);

  return (
    <AdminBookingsClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialBookings={bookings.map((b) => ({
        id: b.id,
        reference: b.reference,
        tripSlug: b.tripSlug,
        tripName: b.tripName,
        departureDate: b.departureDate ? b.departureDate.toISOString() : null,
        travellers: b.travellers,
        totalAmount: b.totalAmount,
        currency: b.currency,
        status: b.status,
        paymentStatus: b.paymentStatus,
        customerName: b.customerName,
        customerEmail: b.customerEmail,
        customerPhone: b.customerPhone,
        specialNotes: b.specialNotes,
        createdAt: b.createdAt.toISOString(),
      }))}
      initialInquiries={inquiries.map((inq) => ({
        id: inq.id,
        reference: inq.reference,
        type: inq.type,
        status: inq.status,
        priority: inq.priority,
        fullName: inq.fullName,
        email: inq.email,
        phone: inq.phone,
        country: inq.country,
        interest: inq.interest,
        routeName: inq.routeName,
        groupSize: inq.groupSize,
        message: inq.message,
        createdAt: inq.createdAt.toISOString(),
      }))}
    />
  );
}

export default function AdminBookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f4f7f9] font-sans text-sm font-semibold text-[#0f766e]">
          Loading Bookings &amp; Inquiries...
        </div>
      }
    >
      <AdminBookingsGate />
    </Suspense>
  );
}
