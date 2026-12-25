import { Suspense } from "react";
import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import PopularDiscoveryClient from "@/frontend/components/public/PopularDiscoveryClient";
import { getPopularDiscoveryData } from "@/backend/lib/popular";

export const metadata: Metadata = {
  title: "Popular Tours & Treks in Nepal | Go Nepal",
  description:
    "Discover Nepal's most visited tours, pilgrimage circuits, wildlife safaris, and iconic trekking routes including Kathmandu, Pokhara, Chitwan, Lumbini, Muktinath, Everest Base Camp, and Annapurna.",
  alternates: { canonical: "/popular" },
};

async function PopularPageContent() {
  const data = await getPopularDiscoveryData();
  return <PopularDiscoveryClient data={data} />;
}

export default function PopularPage() {
  return (
    <PublicSubpageShell>
      {/* Hero with 2025 Official Tourism Evidence Strip */}
      <section className="bg-[#0f2e2b] text-white py-12 sm:py-16 px-4 sm:px-6 border-b border-[#0f524a]">
        <div className="mx-auto max-w-[1320px] space-y-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block rounded-full border border-teal-300/30 bg-teal-900/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-200">
              Most Visited Experiences &bull; Go Nepal
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
              Discover Nepal&apos;s Most Popular Tours &amp; Treks
            </h1>
            <p className="text-sm sm:text-base text-teal-50/90 leading-relaxed">
              Curated nationally across Kathmandu, Pokhara, Chitwan, Lumbini, Muktinath, Janakpur, Everest, Annapurna, and Langtang—linking directly to each canonical package page.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { value: "1.16M", label: "International Arrivals (2025)" },
              { value: "699,744", label: "Holiday & Pleasure Visitors" },
              { value: "167,380", label: "Pilgrimage Visitors" },
              { value: "165,056", label: "Trekking & Mountaineering" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm px-4 py-3.5"
              >
                <strong className="block text-xl sm:text-2xl font-extrabold text-white">
                  {stat.value}
                </strong>
                <span className="block text-[11px] text-teal-100/85 mt-0.5">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="min-h-[300px] flex items-center justify-center text-sm font-semibold text-[#0f766e]">
            Loading popular tours and treks...
          </div>
        }
      >
        <PopularPageContent />
      </Suspense>
    </PublicSubpageShell>
  );
}
