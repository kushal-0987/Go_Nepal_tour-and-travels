import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";

const updateBookingSchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "DEPOSIT_PAID", "PAID", "COMPLETED", "CANCELLED"])
    .optional(),
  paymentStatus: z.enum(["UNPAID", "PARTIAL", "PAID", "REFUNDED"]).optional(),
  adminNotes: z.string().max(4000).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "bookings:write" });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateBookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid payload" },
      { status: 400 }
    );
  }

  const existing = await prisma.booking.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Booking not found" }, { status: 404 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.booking.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.paymentStatus ? { paymentStatus: parsed.data.paymentStatus } : {}),
        ...(parsed.data.adminNotes !== undefined ? { adminNotes: parsed.data.adminNotes } : {}),
      },
    });

    if (parsed.data.status && parsed.data.status !== existing.status) {
      await tx.leadActivity.create({
        data: {
          type: "STATUS_CHANGE",
          content: `Booking ${existing.reference} status updated from ${existing.status} to ${parsed.data.status}.`,
          bookingId: existing.id,
          customerId: existing.customerId,
          adminUserId: auth.admin.id,
        },
      });
    }

    return row;
  });

  return NextResponse.json({ ok: true, booking: updated });
}
