"use client";

import { useState } from "react";
import {
  Palette,
  Menu,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import type {
  NavItemConfig,
  SectionThemeConfig,
  SiteAppearanceConfig,
} from "@/backend/lib/appearance-store";
import { authFetch } from "@/backend/lib/auth/client";
import AdminShell, { type AdminIdentityDTO } from "./AdminShell";

function SectionMiniPreview({ sec }: { sec: SectionThemeConfig }) {
  switch (sec.id) {
    case "navbar":
      return (
        <div
          className="relative h-24 w-full px-3 flex items-center justify-between border-b border-slate-200/70"
          style={{ backgroundColor: sec.bg, color: sec.text }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/Logo-dark.png"
            alt="Go Nepal"
            className="h-5 w-auto object-contain"
          />
          <div className="flex items-center gap-2.5 text-[9.5px] font-bold opacity-85">
            <span>Treks</span>
            <span>Tours</span>
            <span>Compare</span>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-[9px] font-bold text-white"
            style={{ backgroundColor: sec.accent }}
          >
            Plan Trip
          </span>
        </div>
      );

    case "hero":
      return (
        <div
          className="relative h-24 w-full overflow-hidden flex items-center px-3.5"
          style={{ backgroundColor: sec.bg, color: sec.text }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/pokhara-phewa-upright.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(90deg, ${sec.bg}e6 0%, ${sec.bg}88 60%, transparent 100%)`,
            }}
          />
          <div className="relative z-10 space-y-1.5">
            <div className="text-[11px] font-extrabold leading-tight">
              Pokhara &amp; Sarangkot
            </div>
            <span
              className="inline-block rounded-full px-2 py-0.5 text-[8.5px] font-bold text-white"
              style={{ backgroundColor: sec.accent }}
            >
              Explore Tour →
            </span>
          </div>
        </div>
      );

    case "popularTours":
      return (
        <div
          className="relative h-24 w-full px-3 py-2 flex flex-col justify-between border-b border-slate-200/70"
          style={{ backgroundColor: sec.bg, color: sec.text }}
        >
          <div className="flex items-center justify-between text-[9px] font-extrabold">
            <span>Popular Tours</span>
            <span style={{ color: sec.accent }}>See All →</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              "/assets/tour-heritage-lakes.jpg",
              "/assets/pokhara-phewa-upright.jpg",
              "/assets/tour-bardiya-safari.jpg",
            ].map((src) => (
              <div
                key={src}
                className="h-12 overflow-hidden rounded-md border border-black/10 bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      );

    case "bookingSteps":
      return (
        <div
          className="relative h-24 w-full overflow-hidden flex flex-col justify-center gap-2.5 px-3.5"
          style={{ backgroundColor: sec.bg, color: sec.text }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/topo-map.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div className="relative z-10 text-[9.5px] font-extrabold text-center">
            Advance Booking Steps
          </div>
          <div className="relative z-10 flex items-center justify-between px-1">
            {["01", "02", "03", "04", "05", "06"].map((n, i) => (
              <div key={n} className="flex items-center gap-1">
                <span
                  className="grid h-5 w-5 place-items-center rounded-full text-[8px] font-extrabold text-white shadow-xs"
                  style={{ backgroundColor: sec.accent }}
                >
                  {n}
                </span>
                {i < 5 && (
                  <span className="h-[1.5px] w-3 bg-white/40 rounded-full" />
                )}
              </div>
            ))}
          </div>
        </div>
      );

    case "trekkingShowcase":
      return (
        <div
          className="relative h-24 w-full px-3 flex items-end justify-center gap-2 pb-2 overflow-hidden border-b border-slate-200/70"
          style={{
            background: `linear-gradient(180deg, #f4f7f9 44%, ${sec.bg} 44%)`,
            color: sec.text,
          }}
        >
          {[
            { src: "/assets/trek-annapurna.jpg", h: "h-12" },
            { src: "/assets/everest_ebc.jpg", h: "h-16" },
            { src: "/assets/trek-manaslu.jpg", h: "h-12" },
          ].map((item, idx) => (
            <div
              key={item.src}
              className={`${item.h} w-14 overflow-hidden rounded-lg shadow-sm`}
              style={{
                border: idx === 1 ? `2px solid ${sec.accent}` : "1px solid rgba(255,255,255,0.4)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      );

    case "culture":
      return (
        <div
          className="relative h-24 w-full px-3 py-2 flex items-center gap-2 border-b border-slate-200/70"
          style={{ backgroundColor: sec.bg, color: sec.text }}
        >
          <div className="h-full w-1/2 overflow-hidden rounded-md relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/stupa-boudhanath.jpg"
              alt=""
              className="h-full w-full object-cover"
            />
            <span
              className="absolute bottom-1 left-1 rounded px-1.5 py-0.5 text-[7.5px] font-bold text-white"
              style={{ backgroundColor: sec.accent }}
            >
              Heritage
            </span>
          </div>
          <div className="grid h-full w-1/2 grid-cols-2 grid-rows-2 gap-1">
            {[
              "/assets/kathmandu_culture.jpg",
              "/assets/nepal-culture.jpg",
              "/assets/tour-ktm-valley-heritage.jpg",
              "/assets/tour-ktm-heritage-day.jpg",
            ].map((src) => (
              <div key={src} className="overflow-hidden rounded-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      );

    case "whyUs":
      return (
        <div
          className="relative h-24 w-full px-3 py-2.5 grid grid-cols-2 gap-2 border-b border-slate-200/70"
          style={{ backgroundColor: sec.bg, color: sec.text }}
        >
          {["Licensed", "Safety", "Local", "Support"].map((lbl) => (
            <div
              key={lbl}
              className="flex items-center gap-1.5 rounded-md bg-white px-2 py-1 border border-slate-200/80 shadow-2xs"
            >
              <span
                className="h-3.5 w-3.5 rounded-full shrink-0"
                style={{ backgroundColor: sec.accent }}
              />
              <span className="text-[9px] font-bold truncate">{lbl}</span>
            </div>
          ))}
        </div>
      );

    case "reviews":
      return (
        <div
          className="relative h-24 w-full px-3 py-2 flex items-center gap-2.5 border-b border-slate-200/70"
          style={{ backgroundColor: sec.bg, color: sec.text }}
        >
          <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/tour-heritage-lakes.jpg"
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div
              className="text-[11px] leading-none tracking-wider"
              style={{ color: sec.accent }}
            >
              ★★★★★
            </div>
            <div className="text-[9.5px] font-extrabold truncate">
              4.9 / 5 Verified Reviews
            </div>
            <div className="text-[8.5px] opacity-65 truncate">
              Ramesh &amp; Sunita · Nepal
            </div>
          </div>
        </div>
      );

    case "footer":
    default:
      return (
        <div
          className="relative h-24 w-full overflow-hidden flex flex-col justify-between px-3.5 py-2.5"
          style={{ backgroundColor: sec.bg, color: sec.text }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/footer-mountains.webp"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-bottom opacity-30"
          />
          <div
            className="relative z-10 flex items-center justify-between text-[9px] font-bold"
          >
            <span>Go Nepal Expedition</span>
            <span style={{ color: sec.accent }}>Contact →</span>
          </div>
          <div className="relative z-10 flex gap-3 text-[8.5px] opacity-75">
            <span>Treks</span>
            <span>Tours</span>
            <span>Kailash</span>
            <span>Privacy</span>
          </div>
        </div>
      );
  }
}

export default function AdminAppearanceClient({
  admin,
  permissions,
  initialConfig,
  defaultConfig,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialConfig: SiteAppearanceConfig;
  defaultConfig: SiteAppearanceConfig;
}) {
  const [tab, setTab] = useState<"themes" | "navbar">("themes");
  const [sections, setSections] = useState<SectionThemeConfig[]>(
    initialConfig.sectionThemes
  );
  const [navItems, setNavItems] = useState<NavItemConfig[]>(
    initialConfig.navItems
  );
  const [newLabel, setNewLabel] = useState("");
  const [newHref, setNewHref] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  function updateSectionColor(
    id: string,
    field: "bg" | "text" | "accent",
    value: string
  ) {
    setSections((prev) =>
      prev.map((sec) => (sec.id === id ? { ...sec, [field]: value } : sec))
    );
  }

  function resetSection(id: string) {
    const def = defaultConfig.sectionThemes.find((s) => s.id === id);
    if (!def) return;
    setSections((prev) => prev.map((sec) => (sec.id === id ? { ...def } : sec)));
  }

  function addNavItem() {
    const label = newLabel.trim();
    const href = newHref.trim();
    if (!label || !href) {
      setMessage({ type: "err", text: "Enter both a menu label and URL." });
      return;
    }
    const id = `custom-${Date.now()}`;
    setNavItems((prev) => [
      ...prev,
      {
        id,
        label,
        href:
          href.startsWith("/") || href.startsWith("http") ? href : `/${href}`,
        visible: true,
        isBuiltin: false,
      },
    ]);
    setNewLabel("");
    setNewHref("");
    setMessage(null);
  }

  function updateNavItem(
    id: string,
    patch: Partial<Pick<NavItemConfig, "label" | "href" | "visible">>
  ) {
    setNavItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function moveNavItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= navItems.length) return;
    setNavItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }

  function deleteNavItem(id: string) {
    setNavItems((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await authFetch("/api/admin/appearance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionThemes: sections, navItems }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setMessage({
          type: "err",
          text: err.error || "Failed to save appearance settings.",
        });
        return;
      }
      setMessage({
        type: "ok",
        text: "Appearance & Navbar saved! Previous state stored for one-click Undo on Dashboard.",
      });
    } catch {
      setMessage({ type: "err", text: "Network error while saving settings." });
    } finally {
      setSaving(false);
    }
  }

  async function handleResetAll() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await authFetch("/api/admin/appearance", { method: "DELETE" });
      if (res.ok) {
        const data = (await res.json()) as SiteAppearanceConfig;
        setSections(data.sectionThemes);
        setNavItems(data.navItems);
        setMessage({
          type: "ok",
          text: "Reset all section colors and navbar links to defaults.",
        });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Theme & Navbar Manager"
      subtitle="See a real mini-preview of each website section, adjust its colors, and manage navbar links."
      actions={
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetAll}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-bold text-white hover:bg-[#0d9488] cursor-pointer disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {message && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
              message.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {message.type === "ok" && (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setTab("themes")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer transition-colors ${
              tab === "themes"
                ? "bg-[#0f1c2e] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Palette className="h-4 w-4" />
            Section Color Themes ({sections.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("navbar")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer transition-colors ${
              tab === "navbar"
                ? "bg-[#0f1c2e] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Menu className="h-4 w-4" />
            Navbar Links ({navItems.length})
          </button>
        </div>

        {/* TAB 1: REAL VISUAL SECTION PREVIEWS */}
        {tab === "themes" && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow"
              >
                {/* Authentic Mini Preview of That Actual Website Section */}
                <SectionMiniPreview sec={sec} />

                <div className="p-4 space-y-3">
                  {/* Compact Title & Reset Row */}
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#0f1c2e] truncate">
                      <span className="text-[#0f766e] font-extrabold mr-1.5">
                        0{idx + 1}
                      </span>
                      {sec.label}
                    </h3>
                    <button
                      type="button"
                      onClick={() => resetSection(sec.id)}
                      className="text-[11px] font-semibold text-slate-400 hover:text-[#0f766e] cursor-pointer shrink-0"
                    >
                      Reset
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500 leading-snug -mt-1.5">
                    {sec.description}
                  </p>

                  {/* Color Pickers */}
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { key: "bg", label: "Background" },
                        { key: "text", label: "Text" },
                        { key: "accent", label: "Accent" },
                      ] as const
                    ).map(({ key, label }) => (
                      <div key={key}>
                        <label className="block text-[9.5px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                          {label}
                        </label>
                        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-[#fbfcfd] px-1.5 py-1">
                          <input
                            type="color"
                            value={sec[key]}
                            onChange={(e) =>
                              updateSectionColor(sec.id, key, e.target.value)
                            }
                            className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0 shrink-0"
                          />
                          <input
                            type="text"
                            value={sec[key]}
                            onChange={(e) =>
                              updateSectionColor(sec.id, key, e.target.value)
                            }
                            className="w-full min-w-0 text-[10.5px] font-mono text-slate-700 bg-transparent focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: NAVBAR LINKS MANAGER */}
        {tab === "navbar" && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-sm font-bold text-[#0f1c2e] mb-3">
                Add New Navbar Item
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3">
                <input
                  type="text"
                  placeholder="Menu Label (e.g. Kailash 2027)"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f766e] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Link URL (e.g. /destinations/category/tours)"
                  value={newHref}
                  onChange={(e) => setNewHref(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f766e] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addNavItem}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0f766e] px-4 py-2 text-sm font-bold text-white hover:bg-[#0d9488] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Link
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs divide-y divide-slate-100">
              {navItems.map((item, idx) => (
                <div
                  key={item.id}
                  className={`p-4 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-center ${
                    !item.visible ? "bg-slate-50/70 opacity-70" : ""
                  }`}
                >
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) =>
                      updateNavItem(item.id, { label: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-[#0f1c2e]"
                  />
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) =>
                      updateNavItem(item.id, { href: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-mono text-slate-600"
                  />
                  <div className="flex items-center gap-1.5 justify-end">
                    <button
                      type="button"
                      onClick={() => moveNavItem(idx, -1)}
                      disabled={idx === 0}
                      title="Move Up"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveNavItem(idx, 1)}
                      disabled={idx === navItems.length - 1}
                      title="Move Down"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateNavItem(item.id, { visible: !item.visible })
                      }
                      title={item.visible ? "Hide in Navbar" : "Show in Navbar"}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 h-8 text-xs font-bold cursor-pointer ${
                        item.visible
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-300 bg-white text-slate-500"
                      }`}
                    >
                      {item.visible ? (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Hidden
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNavItem(item.id)}
                      title="Delete Link"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
