"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, Globe } from "lucide-react";

export type SupportedLang = "en" | "hi" | "ne" | "zh-CN";

const LANGUAGES: Array<{
  code: SupportedLang;
  shortLabel: string;
  label: string;
  native: string;
}> = [
  { code: "en", shortLabel: "EN", label: "English", native: "English" },
  { code: "hi", shortLabel: "हिं", label: "Hindi", native: "हिन्दी" },
  { code: "ne", shortLabel: "ने", label: "Nepali", native: "नेपाली" },
  { code: "zh-CN", shortLabel: "中文", label: "Chinese", native: "中文" },
];

function readCurrentLang(): SupportedLang {
  if (typeof document === "undefined") return "en";
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match) return "en";
  const val = decodeURIComponent(match[1]);
  if (val.endsWith("/hi")) return "hi";
  if (val.endsWith("/ne")) return "ne";
  if (val.endsWith("/zh-CN")) return "zh-CN";
  return "en";
}

function setGoogTransCookie(lang: SupportedLang) {
  const host = window.location.hostname;
  const expirePast = "Thu, 01 Jan 1970 00:00:00 GMT";

  if (lang === "en") {
    document.cookie = `googtrans=; expires=${expirePast}; path=/`;
    document.cookie = `googtrans=; expires=${expirePast}; path=/; domain=${host}`;
    document.cookie = `googtrans=; expires=${expirePast}; path=/; domain=.${host}`;
    document.cookie = `go_nepal_lang=en; path=/; max-age=31536000; SameSite=Lax`;
    return;
  }

  const cookieVal = `/en/${lang}`;
  document.cookie = `googtrans=${cookieVal}; path=/; max-age=31536000; SameSite=Lax`;
  if (host.includes(".")) {
    document.cookie = `googtrans=${cookieVal}; path=/; domain=.${host}; max-age=31536000; SameSite=Lax`;
  }
  document.cookie = `go_nepal_lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
}

function triggerGoogleTranslate(lang: SupportedLang): boolean {
  const combo = document.querySelector<HTMLSelectElement>(
    ".goog-te-combo",
  );
  if (!combo) return false;
  combo.value = lang === "en" ? "en" : lang;
  combo.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

export default function LanguageSwitcher({
  variant = "light",
  compact = false,
}: {
  variant?: "light" | "glass";
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const current = useSyncExternalStore<SupportedLang>(
    () => () => {},
    readCurrentLang,
    () => "en",
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const active =
    LANGUAGES.find((l) => l.code === current) ?? LANGUAGES[0];

  const handleSelect = (lang: SupportedLang) => {
    setOpen(false);
    setGoogTransCookie(lang);
    document.documentElement.setAttribute("lang", lang);

    // If switching back to English, a clean reload guarantees zero leftover translated nodes
    if (lang === "en") {
      window.location.reload();
      return;
    }

    // Try instant live switch first; fall back to reload so Google Translate translates 100% of SSR content
    const triggered = triggerGoogleTranslate(lang);
    if (!triggered) {
      window.location.reload();
    } else {
      window.setTimeout(() => {
        if (document.documentElement.classList.contains("translated-ltr")) return;
        triggerGoogleTranslate(lang);
      }, 250);
    }
  };

  return (
    <div
      ref={containerRef}
      className="notranslate relative inline-flex shrink-0"
      translate="no"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select website language"
        className={
          variant === "glass"
            ? "inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 px-3 py-1.5 text-xs font-bold text-[#0f1c2e] shadow-xs backdrop-blur-sm transition-colors hover:border-[#0f766e] hover:text-[#0f766e] cursor-pointer"
            : "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#0f766e] hover:text-[#0f766e] cursor-pointer"
        }
      >
        <Globe className="h-3.5 w-3.5 text-[#0f766e] shrink-0" />
        <span>{compact ? active.shortLabel : active.native}</span>
        <ChevronDown
          className={`h-3 w-3 opacity-70 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available languages"
          className="absolute right-0 top-full z-[90] mt-2 w-44 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_14px_34px_rgba(15,28,46,0.14)]"
        >
          {LANGUAGES.map((lang) => {
            const isSelected = lang.code === current;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(lang.code)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#e6f5f2] font-bold text-[#0f5c52]"
                    : "font-semibold text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="inline-flex h-5 min-w-[26px] items-center justify-center rounded-md bg-slate-100 px-1 text-[10px] font-bold text-slate-600">
                    {lang.shortLabel}
                  </span>
                  <span>{lang.native}</span>
                </span>
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#0f766e]"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
