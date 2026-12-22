import { NextResponse } from "next/server";
import { readAppearanceConfig } from "@/backend/lib/appearance-store";

export async function GET() {
  const config = await readAppearanceConfig();
  return NextResponse.json(config);
}
