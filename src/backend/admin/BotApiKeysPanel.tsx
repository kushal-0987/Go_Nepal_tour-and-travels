"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  KeyRound,
  Save,
  Trash2,
} from "lucide-react";
import { authFetch } from "@/backend/lib/auth/client";

type KeyName =
  | "GEMINI_API_KEY"
  | "OPENAI_API_KEY"
  | "UNSPLASH_ACCESS_KEY"
  | "PEXELS_API_KEY";

interface KeyStatus {
  name: KeyName;
  configured: boolean;
  source: "dashboard" | "env" | "none";
  preview: string;
}

const KEY_META: {
  name: KeyName;
  label: string;
  placeholder: string;
  hint: string;
  required?: boolean;
}[] = [
  {
    name: "GEMINI_API_KEY",
    label: "GEMINI_API_KEY",
    placeholder: "AIza...",
    hint: "Required — get a key from aistudio.google.com",
    required: true,
  },
  {
    name: "OPENAI_API_KEY",
    label: "OPENAI_API_KEY",
    placeholder: "sk-...",
    hint: "Optional fallback extractor for text sources",
  },
  {
    name: "UNSPLASH_ACCESS_KEY",
    label: "UNSPLASH_ACCESS_KEY",
    placeholder: "Optional Unsplash Access Key",
    hint: "Optional — Wikimedia Commons works automatically without a key",
  },
  {
    name: "PEXELS_API_KEY",
    label: "PEXELS_API_KEY",
    placeholder: "Optional Pexels API Key",
    hint: "Optional extra stock photo source",
  },
];

export default function BotApiKeysPanel() {
  const [open, setOpen] = useState(true);
  const [statuses, setStatuses] = useState<KeyStatus[]>([]);
  const [drafts, setDrafts] = useState<Record<KeyName, string>>({
    GEMINI_API_KEY: "",
    OPENAI_API_KEY: "",
    UNSPLASH_ACCESS_KEY: "",
    PEXELS_API_KEY: "",
  });
  const [visible, setVisible] = useState<Record<KeyName, boolean>>({
    GEMINI_API_KEY: false,
    OPENAI_API_KEY: false,
    UNSPLASH_ACCESS_KEY: false,
    PEXELS_API_KEY: false,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  useEffect(() => {
    authFetch("/api/admin/bot/keys")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.keys) {
          setStatuses(d.keys);
          const gemini = d.keys.find(
            (k: KeyStatus) => k.name === "GEMINI_API_KEY"
          );
          if (gemini?.configured) setOpen(false);
        }
      })
      .catch(() => {});
  }, []);

  const geminiStatus = statuses.find((k) => k.name === "GEMINI_API_KEY");

  async function handleSave() {
    setSaving(true);
    setMsg(null);
    try {
      const payload: Partial<Record<KeyName, string>> = {};
      (Object.keys(drafts) as KeyName[]).forEach((k) => {
        if (drafts[k].trim()) payload[k] = drafts[k].trim();
      });
      if (Object.keys(payload).length === 0) {
        setMsg({ type: "err", text: "Paste at least one API key to save." });
        return;
      }
      const res = await authFetch("/api/admin/bot/keys", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg({ type: "err", text: data.error || "Failed to save API keys." });
        return;
      }
      if (data.keys) setStatuses(data.keys);
      setDrafts({
        GEMINI_API_KEY: "",
        OPENAI_API_KEY: "",
        UNSPLASH_ACCESS_KEY: "",
        PEXELS_API_KEY: "",
      });
      setMsg({
        type: "ok",
        text: "API keys saved securely & active immediately (no restart needed).",
      });
    } catch {
      setMsg({ type: "err", text: "Network error while saving API keys." });
    } finally {
      setSaving(false);
    }
  }

  async function handleClear(name: KeyName) {
    setMsg(null);
    const res = await authFetch("/api/admin/bot/keys", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.keys) {
      setStatuses(data.keys);
      setMsg({ type: "ok", text: `Cleared saved ${name}.` });
    }
  }

  return (
    <div className="mb-6 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-3 bg-[#f8fafc] hover:bg-slate-100/80 transition-colors cursor-pointer text-left"
      >
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e6f4f1] text-[#0f766e]">
            <KeyRound className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-[#0f1c2e]">
                AI API Keys Configuration
              </span>
              {geminiStatus?.configured ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Gemini Connected ({geminiStatus.source})
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-800">
                  GEMINI_API_KEY Required
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Set or update Gemini, OpenAI, Unsplash &amp; Pexels keys right
              here without editing .env files.
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        )}
      </button>

      {open && (
        <div className="p-5 border-t border-slate-200 space-y-4">
          {msg && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                msg.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {msg.text}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {KEY_META.map((meta) => {
              const st = statuses.find((s) => s.name === meta.name);
              return (
                <div
                  key={meta.name}
                  className="rounded-xl border border-slate-200 bg-[#fbfcfd] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-extrabold font-mono text-[#0f1c2e]">
                      {meta.label}
                      {meta.required && (
                        <span className="text-rose-500 ml-1">*</span>
                      )}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {st?.configured ? (
                        <span className="rounded-full bg-[#e6f4f1] px-2 py-0.5 text-[10px] font-bold text-[#0f766e]">
                          {st.source === "dashboard" ? "Saved" : ".env"}:{" "}
                          {st.preview}
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          Not set
                        </span>
                      )}
                      {st?.source === "dashboard" && (
                        <button
                          type="button"
                          onClick={() => handleClear(meta.name)}
                          title={`Clear ${meta.name}`}
                          className="grid h-6 w-6 place-items-center rounded-md border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="relative">
                    <input
                      type={visible[meta.name] ? "text" : "password"}
                      value={drafts[meta.name]}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [meta.name]: e.target.value,
                        }))
                      }
                      placeholder={
                        st?.configured
                          ? "Paste new key to replace..."
                          : meta.placeholder
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white pl-3 pr-9 py-2 text-xs font-mono text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setVisible((prev) => ({
                          ...prev,
                          [meta.name]: !prev[meta.name],
                        }))
                      }
                      aria-label="Toggle visibility"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {visible[meta.name] ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">{meta.hint}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-500">
              Stored locally in gitignored <code>data/bot-api-keys.json</code>{" "}
              and masked in API responses.
            </span>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-bold text-white hover:bg-[#0d9488] cursor-pointer disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save API Keys"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
