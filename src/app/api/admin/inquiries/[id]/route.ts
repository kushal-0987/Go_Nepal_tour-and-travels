import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";

const updateInquirySchema = z.object({
  status: z
    .enum(["NEW", "CONTACTED", "QUOTED", "NEGOTIATION", "WON", "LOST", "ARCHIVED"])
    .optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "crm:write" });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid payload" },
      { status: 400 }
    );
  }

  const existing = await prisma.inquiry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Inquiry not found" }, { status: 404 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.inquiry.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.priority ? { priority: parsed.data.priority } : {}),
      },
    });

    if (parsed.data.status && parsed.data.status !== existing.status) {
      await tx.leadActivity.create({
        data: {
          type: "STATUS_CHANGE",
          content: `Inquiry ${existing.reference} moved from ${existing.status} to ${parsed.data.status}.`,
          inquiryId: existing.id,
          customerId: existing.customerId,
          adminUserId: auth.admin.id,
        },
      });
    }

    return row;
  });

  return NextResponse.json({ ok: true, inquiry: updated });
}
