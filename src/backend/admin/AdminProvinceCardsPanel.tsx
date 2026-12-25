"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, MapPin, Save } from "lucide-react";
import { authFetch } from "@/backend/lib/auth/client";

interface AdminProvinceRow {
  id: string;
  slug: string;
  officialName: string;
  shortLabel: string;
  shortDescription: string;
  thumbnailImage: string;
  cardTagline: string | null;
  toursCoverImage: string | null;
  treksCoverImage: string | null;
  _count?: { tripLinks: number; destinations: number };
}

export default function AdminProvinceCardsPanel() {
  const [provinces, setProvinces] = useState<AdminProvinceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authFetch("/api/admin/provinces")
      .then((res) => res.json())
      .then((data: { ok?: boolean; provinces?: AdminProvinceRow[] }) => {
        if (!active) return;
        if (data.ok && Array.isArray(data.provinces)) {
          setProvinces(data.provinces);
        }
      })
      .catch(() => {
        if (active) setError("Unable to load provinces from database.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function updateField(
    slug: string,
    field: "cardTagline" | "toursCoverImage" | "treksCoverImage" | "thumbnailImage",
    value: string,
  ) {
    setProvinces((prev) =>
      prev.map((p) => (p.slug === slug ? { ...p, [field]: value } : p)),
    );
    setSavedSlug(null);
  }

  async function handleSave(prov: AdminProvinceRow) {
    setSavingSlug(prov.slug);
    setError(null);
    setSavedSlug(null);
    try {
      const res = await authFetch("/api/admin/provinces", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provinceSlug: prov.slug,
          thumbnailImage: prov.thumbnailImage.trim(),
          cardTagline: prov.cardTagline?.trim() || null,
          toursCoverImage: prov.toursCoverImage?.trim() || null,
          treksCoverImage: prov.treksCoverImage?.trim() || null,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || `Failed to save ${prov.officialName}.`);
        return;
      }
      setSavedSlug(prov.slug);
    } catch {
      setError(`Network error while saving ${prov.officialName}.`);
    } finally {
      setSavingSlug(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        Loading province card settings...
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
          Database-Backed Province Cards
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[#0f1c2e]">
          Explore by Province — Taglines &amp; Cover Images
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Changes here update the homepage Explore by Province section and{" "}
          <code>/provinces</code> directly from PostgreSQL.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {provinces.map((prov) => (
          <div
            key={prov.slug}
            className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0f766e]" />
                <h3 className="font-bold text-[#0f1c2e]">{prov.officialName}</h3>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-[#0f5c52]">
                  {prov._count?.tripLinks ?? 0} linked routes
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleSave(prov)}
                disabled={savingSlug === prov.slug}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f766e] hover:bg-[#115e59] disabled:opacity-60 px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                {savedSlug === prov.slug ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>
                      {savingSlug === prov.slug ? "Saving..." : "Save Province"}
                    </span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Card Tagline (2 lines)
                </label>
                <input
                  type="text"
                  value={prov.cardTagline ?? ""}
                  onChange={(e) =>
                    updateField(prov.slug, "cardTagline", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Province List Thumbnail URL
                </label>
                <input
                  type="text"
                  value={prov.thumbnailImage}
                  onChange={(e) =>
                    updateField(prov.slug, "thumbnailImage", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Popular Tours Cover Image URL
                </label>
                <input
                  type="text"
                  value={prov.toursCoverImage ?? ""}
                  onChange={(e) =>
                    updateField(prov.slug, "toursCoverImage", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Popular Treks Cover Image URL
                </label>
                <input
                  type="text"
                  value={prov.treksCoverImage ?? ""}
                  onChange={(e) =>
                    updateField(prov.slug, "treksCoverImage", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f766e] focus:outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
