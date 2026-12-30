import { NextResponse } from "next/server";
import prisma from "@/backend/lib/prisma";
import { hasAdminPermission, requireAdminApi } from "@/backend/lib/auth/guards";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const canReadBookings = hasAdminPermission(auth.admin.role, "bookings:read");
  const canReadCrm = hasAdminPermission(auth.admin.role, "crm:read");

  const [pendingBookings, newInquiries] = await Promise.all([
    canReadBookings
      ? prisma.booking.count({ where: { status: "PENDING" } })
      : Promise.resolve(0),
    canReadCrm
      ? prisma.inquiry.count({ where: { status: "NEW" } })
      : Promise.resolve(0),
  ]);

  return NextResponse.json({
    ok: true,
    pendingBookings,
    newInquiries,
    totalAlerts: pendingBookings + newInquiries,
  });
}
