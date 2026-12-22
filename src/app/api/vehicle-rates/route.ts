import { connection, NextResponse } from "next/server";
import { getPublicVehicleRatesPayload } from "@/backend/lib/vehicle-rates/publicData";

export async function GET() {
  await connection();
  try {
    const payload = await getPublicVehicleRatesPayload();
    return NextResponse.json({ ok: true, ...payload });
  } catch (err) {
    console.error("GET /api/vehicle-rates failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not load vehicle routes and fares right now." },
      { status: 500 }
    );
  }
}
