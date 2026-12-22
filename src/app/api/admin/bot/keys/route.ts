import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import {
  BOT_KEY_NAMES,
  clearBotApiKey,
  getBotKeysStatus,
  saveBotApiKeys,
  type BotKeyName,
} from "@/backend/lib/trip-import/botKeysStore";

const saveSchema = z.object({
  GEMINI_API_KEY: z.string().trim().max(300).optional(),
  OPENAI_API_KEY: z.string().trim().max(300).optional(),
  UNSPLASH_ACCESS_KEY: z.string().trim().max(300).optional(),
  PEXELS_API_KEY: z.string().trim().max(300).optional(),
});

const clearSchema = z.object({
  name: z.enum(BOT_KEY_NAMES as unknown as [BotKeyName, ...BotKeyName[]]),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, { permission: "settings:write" });
  if ("response" in auth) return auth.response;
  return NextResponse.json({ keys: getBotKeysStatus() });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminApi(req, { permission: "settings:write" });
  if ("response" in auth) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = saveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid API key payload." },
      { status: 400 }
    );
  }

  const keys = await saveBotApiKeys(parsed.data);
  return NextResponse.json({ keys });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi(req, { permission: "settings:write" });
  if ("response" in auth) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = clearSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid key name." }, { status: 400 });
  }

  const keys = await clearBotApiKey(parsed.data.name);
  return NextResponse.json({ keys });
}
