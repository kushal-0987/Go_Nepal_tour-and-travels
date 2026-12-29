import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/backend/lib/prisma";

const hotelEnquirySchema = z.object({
  hotelId: z.string().trim().min(1).max(100).optional(),
  tripSlug: z.string().trim().min(1).max(160).optional(),
  customerName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional(),
  checkIn: z.string().trim().max(40).optional(),
  checkOut: z.string().trim().max(40).optional(),
  adults: z.coerce.number().int().min(1).max(30).default(2),
  children: z.coerce.number().int().min(0).max(20).default(0),
  rooms: z.coerce.number().int().min(1).max(20).default(1),
  roomCategory: z.string().trim().max(120).optional(),
  selectionMode: z.enum(["SPECIFIC_HOTELS", "CATEGORY_PREFERENCE", "LET_GO_NEPAL_ARRANGE"]).optional(),
  selectedStopsJson: z.string().max(4000).optional(),
  message: z.string().trim().max(2500).optional(),
});

function generateReference(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `HTL-${yy}${mm}${dd}-${rand}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = hotelEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please check the required fields and try again.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const parseDate = (val?: string) => {
      if (!val) return null;
      const dt = new Date(val);
      return Number.isNaN(dt.getTime()) ? null : dt;
    };

    if (d.hotelId) {
      const exists = await prisma.hotelProperty.findUnique({
        where: { id: d.hotelId },
        select: { id: true },
      });
      if (!exists) {
        return NextResponse.json(
          { ok: false, error: "Selected hotel property was not found." },
          { status: 404 },
        );
      }
    }

    const messageParts: string[] = [];
    if (d.tripSlug) messageParts.push(`Tour package: ${d.tripSlug}`);
    if (d.selectionMode) messageParts.push(`Preference mode: ${d.selectionMode}`);
    if (d.selectedStopsJson) messageParts.push(`Selected stops: ${d.selectedStopsJson}`);
    if (d.message) messageParts.push(d.message);

    const record = await prisma.hotelEnquiry.create({
      data: {
        reference: generateReference(),
        hotelId: d.hotelId ?? null,
        customerName: d.customerName,
        email: d.email.toLowerCase(),
        phone: d.phone || null,
        checkIn: parseDate(d.checkIn),
        checkOut: parseDate(d.checkOut),
        adults: d.adults,
        children: d.children,
        rooms: d.rooms,
        categoryPref: d.roomCategory || null,
        message:
          messageParts.length > 0
            ? messageParts.join("\n")
            : "Stay availability & quote request",
        status: "NEW",
      },
      select: {
        id: true,
        reference: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      ok: true,
      enquiry: record,
      message:
        "Your stay enquiry has been received. Our team will verify live availability and reply with a confirmed quote.",
    });
  } catch (err) {
    console.error("[POST /api/hotel-enquiries]", err);
    return NextResponse.json(
      { ok: false, error: "Unable to submit enquiry right now. Please try again." },
      { status: 500 },
    );
  }
}
