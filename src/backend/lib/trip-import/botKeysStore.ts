import "server-only";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

export type BotKeyName =
  | "GEMINI_API_KEY"
  | "OPENAI_API_KEY"
  | "UNSPLASH_ACCESS_KEY"
  | "PEXELS_API_KEY";

export const BOT_KEY_NAMES: readonly BotKeyName[] = [
  "GEMINI_API_KEY",
  "OPENAI_API_KEY",
  "UNSPLASH_ACCESS_KEY",
  "PEXELS_API_KEY",
] as const;

type StoredKeys = Partial<Record<BotKeyName, string>>;

const KEYS_FILE = path.join(process.cwd(), "data", "bot-api-keys.json");

function readStoredSync(): StoredKeys {
  try {
    if (!fs.existsSync(KEYS_FILE)) return {};
    const raw = fs.readFileSync(KEYS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as StoredKeys;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function resolveBotApiKey(name: BotKeyName): string {
  const stored = readStoredSync();
  const fromDashboard = stored[name]?.trim();
  if (fromDashboard) return fromDashboard;
  return (process.env[name] ?? "").trim();
}

export function maskApiKey(val: string): string {
  const clean = val.trim();
  if (!clean) return "";
  if (clean.length <= 8) return "••••••••";
  return `${clean.slice(0, 4)}••••••••${clean.slice(-4)}`;
}

export interface BotKeyStatus {
  name: BotKeyName;
  configured: boolean;
  source: "dashboard" | "env" | "none";
  preview: string;
}

export function getBotKeysStatus(): BotKeyStatus[] {
  const stored = readStoredSync();
  return BOT_KEY_NAMES.map((name) => {
    const dashVal = stored[name]?.trim() ?? "";
    const envVal = (process.env[name] ?? "").trim();
    if (dashVal) {
      return {
        name,
        configured: true,
        source: "dashboard",
        preview: maskApiKey(dashVal),
      };
    }
    if (envVal) {
      return {
        name,
        configured: true,
        source: "env",
        preview: maskApiKey(envVal),
      };
    }
    return { name, configured: false, source: "none", preview: "" };
  });
}

export async function saveBotApiKeys(
  patch: Partial<Record<BotKeyName, string>>
): Promise<BotKeyStatus[]> {
  const current = readStoredSync();
  const next: StoredKeys = { ...current };

  for (const name of BOT_KEY_NAMES) {
    if (name in patch) {
      const val = (patch[name] ?? "").trim();
      if (val) {
        next[name] = val;
        process.env[name] = val;
      }
    }
  }

  await fsp.mkdir(path.dirname(KEYS_FILE), { recursive: true });
  await fsp.writeFile(KEYS_FILE, JSON.stringify(next, null, 2), {
    encoding: "utf-8",
    mode: 0o600,
  });

  return getBotKeysStatus();
}

export async function clearBotApiKey(name: BotKeyName): Promise<BotKeyStatus[]> {
  const current = readStoredSync();
  delete current[name];
  await fsp.mkdir(path.dirname(KEYS_FILE), { recursive: true });
  await fsp.writeFile(KEYS_FILE, JSON.stringify(current, null, 2), {
    encoding: "utf-8",
    mode: 0o600,
  });
  return getBotKeysStatus();
}
