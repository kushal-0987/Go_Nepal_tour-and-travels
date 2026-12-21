import { NextResponse } from "next/server";
import prisma from "@/backend/lib/prisma";
import { requireAdminApi } from "@/backend/lib/auth/guards";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "crm:read" });
  if (!auth.ok) return auth.response;

  const inquiries = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ ok: true, inquiries });
}
