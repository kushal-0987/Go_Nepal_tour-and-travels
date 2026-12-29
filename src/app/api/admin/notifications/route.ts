import { NextResponse } from "next/server";
import prisma from "@/backend/lib/prisma";
import { hasAdminPermission, requireAdminApi } from "@/backend/lib/auth/guards";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const canReadBookings = hasAdminPermission(auth.admin.role, "bookings:read");
  const canReadCrm = hasAdminPermission(auth.admin.role, "crm:read");
  const canReadTrips = hasAdminPermission(auth.admin.role, "trips:read");

  const [pendingBookings, newInquiries, pendingHotelPhotos, pendingHotelProperties] =
    await Promise.all([
      canReadBookings
        ? prisma.booking.count({ where: { status: "PENDING" } })
        : Promise.resolve(0),
      canReadCrm
        ? prisma.inquiry.count({ where: { status: "NEW" } })
        : Promise.resolve(0),
      canReadTrips
        ? prisma.hotelMediaAsset.count({ where: { verificationStatus: "PENDING" } })
        : Promise.resolve(0),
      canReadTrips
        ? prisma.hotelProperty.count({
            where: {
              OR: [
                { verificationStatus: "PENDING_VERIFICATION" },
                { publicationStatus: "PENDING_REVIEW" },
              ],
            },
          })
        : Promise.resolve(0),
    ]);

  const hotelApprovalAlerts = pendingHotelPhotos + pendingHotelProperties;

  return NextResponse.json({
    ok: true,
    pendingBookings,
    newInquiries,
    totalAlerts: pendingBookings + newInquiries,
    pendingHotelPhotos,
    pendingHotelProperties,
    hotelApprovalAlerts,
  });
}
