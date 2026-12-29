"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Globe, Save } from "lucide-react";
import { authFetch } from "@/backend/lib/auth/client";

interface AdminCollectionRow {
  id: string;
  slug: string;
  title: string;
  shortLabel: string;
  description: string;
  heroHeading: string;
  heroImage: string;
  navImage: string;
  travelRequirementsNote: string | null;
  imageRelevanceVerified: boolean;
  imageSourceVerified: boolean;
  imageLicenseVerified: boolean;
  imageAttribution: string | null;
  featuredInNav: boolean;
  isActive: boolean;
  sortOrder: number;
  _count?: { tripLinks: number };
}

export default function AdminCollectionsPanel() {
  const [collections, setCollections] = useState<AdminCollectionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authFetch("/api/admin/collections")
      .then((res) => res.json())
      .then((data: { ok?: boolean; collections?: AdminCollectionRow[] }) => {
        if (!active) return;
        if (data.ok && Array.isArray(data.collections)) {
          setCollections(data.collections);
        }
      })
      .catch(() => {
        if (active) setError("Unable to load destination collections.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function patchLocal<K extends keyof AdminCollectionRow>(
    slug: string,
    field: K,
    value: AdminCollectionRow[K],
  ) {
    setCollections((prev) =>
      prev.map((c) => (c.slug === slug ? { ...c, [field]: value } : c)),
    );
    setSavedSlug(null);
  }

  async function handleSave(col: AdminCollectionRow) {
    setSavingSlug(col.slug);
    setError(null);
    setSavedSlug(null);
    try {
      const res = await authFetch("/api/admin/collections", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: col.slug,
          title: col.title.trim(),
          description: col.description.trim(),
          heroHeading: col.heroHeading.trim(),
          heroImage: col.heroImage.trim(),
          navImage: col.navImage.trim(),
          travelRequirementsNote: col.travelRequirementsNote?.trim() || null,
          imageRelevanceVerified: col.imageRelevanceVerified,
          imageSourceVerified: col.imageSourceVerified,
          imageLicenseVerified: col.imageLicenseVerified,
          imageAttribution: col.imageAttribution?.trim() || null,
          featuredInNav: col.featuredInNav,
          isActive: col.isActive,
          sortOrder: col.sortOrder,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || `Failed to save ${col.title}.`);
        return;
      }
      setSavedSlug(col.slug);
    } catch {
      setError(`Network error while saving ${col.title}.`);
    } finally {
      setSavingSlug(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        Loading destination collections...
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
          Destinations Navigation Manager
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[#0f1c2e]">
          Four Major Travel Collections (Nepal, India, Tibet &amp; Kailash)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage mega-menu descriptions, cover photos, image licensing flags,
          and travel-requirements notices directly in PostgreSQL.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {collections.map((col) => (
          <div
            key={col.slug}
            className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Globe className="h-4 w-4 text-[#0f766e]" />
                <h3 className="font-bold text-[#0f1c2e]">{col.title}</h3>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-[#0f5c52]">
                  {col._count?.tripLinks ?? 0} linked packages
                </span>
                <Link
                  href={`/tours/${col.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f766e] hover:underline"
                >
                  /tours/{col.slug} <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              <button
                type="button"
                onClick={() => handleSave(col)}
                disabled={savingSlug === col.slug}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f766e] hover:bg-[#115e59] disabled:opacity-60 px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                {savedSlug === col.slug ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>
                      {savingSlug === col.slug ? "Saving..." : "Save Collection"}
                    </span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Collection Title
                </label>
                <input
                  type="text"
                  value={col.title}
                  onChange={(e) => patchLocal(col.slug, "title", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Nav Image URL
                </label>
                <input
                  type="text"
                  value={col.navImage}
                  onChange={(e) =>
                    patchLocal(col.slug, "navImage", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  Hero Image URL
                </label>
                <input
                  type="text"
                  value={col.heroImage}
                  onChange={(e) =>
                    patchLocal(col.slug, "heroImage", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Short Description (Navigation Mega Menu)
              </label>
              <input
                type="text"
                value={col.description}
                onChange={(e) =>
                  patchLocal(col.slug, "description", e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Travel Requirements / Permit Notice (Optional — Tibet, Kailash, India)
              </label>
              <textarea
                rows={2}
                value={col.travelRequirementsNote ?? ""}
                onChange={(e) =>
                  patchLocal(
                    col.slug,
                    "travelRequirementsNote",
                    e.target.value,
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Image Attribution &amp; Source Notes
              </label>
              <input
                type="text"
                value={col.imageAttribution ?? ""}
                onChange={(e) =>
                  patchLocal(col.slug, "imageAttribution", e.target.value)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-slate-700">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={col.featuredInNav}
                  onChange={(e) =>
                    patchLocal(col.slug, "featuredInNav", e.target.checked)
                  }
                  className="h-4 w-4 accent-[#0f766e]"
                />
                <span>Show in Destinations Nav</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={col.isActive}
                  onChange={(e) =>
                    patchLocal(col.slug, "isActive", e.target.checked)
                  }
                  className="h-4 w-4 accent-[#0f766e]"
                />
                <span>Active</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={col.imageRelevanceVerified}
                  onChange={(e) =>
                    patchLocal(
                      col.slug,
                      "imageRelevanceVerified",
                      e.target.checked,
                    )
                  }
                  className="h-4 w-4 accent-[#0f766e]"
                />
                <span>Relevance Verified</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={col.imageSourceVerified}
                  onChange={(e) =>
                    patchLocal(
                      col.slug,
                      "imageSourceVerified",
                      e.target.checked,
                    )
                  }
                  className="h-4 w-4 accent-[#0f766e]"
                />
                <span>Source Verified</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={col.imageLicenseVerified}
                  onChange={(e) =>
                    patchLocal(
                      col.slug,
                      "imageLicenseVerified",
                      e.target.checked,
                    )
                  }
                  className="h-4 w-4 accent-[#0f766e]"
                />
                <span>License Cleared</span>
              </label>

              <label className="inline-flex items-center gap-1.5">
                <span>Order:</span>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={col.sortOrder}
                  onChange={(e) =>
                    patchLocal(
                      col.slug,
                      "sortOrder",
                      Number.parseInt(e.target.value || "0", 10) || 0,
                    )
                  }
                  className="w-16 rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs"
                />
              </label>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
