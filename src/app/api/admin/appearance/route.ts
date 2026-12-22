import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import {
  DEFAULT_APPEARANCE_CONFIG,
  readAppearanceConfig,
  undoLastAppearanceChange,
  writeAppearanceConfig,
} from "@/backend/lib/appearance-store";

const hexSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Must be a valid 6-digit hex color");

const payloadSchema = z.object({
  sectionThemes: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        label: z.string().trim().min(1).max(80),
        description: z.string().trim().max(200),
        bg: hexSchema,
        text: hexSchema,
        accent: hexSchema,
      })
    )
    .min(1),
  navItems: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        label: z.string().trim().min(1).max(60),
        href: z.string().trim().min(1).max(200),
        visible: z.boolean(),
        isBuiltin: z.boolean().optional(),
      })
    )
    .min(1),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, { permission: "settings:write" });
  if ("response" in auth) return auth.response;

  const config = await readAppearanceConfig();
  return NextResponse.json(config);
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminApi(req, { permission: "settings:write" });
  if ("response" in auth) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid appearance payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const saved = await writeAppearanceConfig({
    updatedAt: new Date().toISOString(),
    sectionThemes: parsed.data.sectionThemes,
    navItems: parsed.data.navItems,
  });

  return NextResponse.json(saved);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, { permission: "settings:write" });
  if ("response" in auth) return auth.response;

  const restored = await undoLastAppearanceChange();
  if (!restored) {
    return NextResponse.json(
      { error: "No previous appearance changes available to undo." },
      { status: 404 }
    );
  }
  return NextResponse.json(restored);
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi(req, { permission: "settings:write" });
  if ("response" in auth) return auth.response;

  const saved = await writeAppearanceConfig(
    DEFAULT_APPEARANCE_CONFIG,
    "Reset to default theme & navbar"
  );
  return NextResponse.json(saved);
}
