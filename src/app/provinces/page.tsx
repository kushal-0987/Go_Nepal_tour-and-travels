import type { Metadata } from "next";
import { Suspense } from "react";
import "@/frontend/styles/go-nepal.css";
import { getProvincesDiscoveryPayload } from "@/backend/lib/provinces";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import ProvinceStepExplorer from "@/frontend/components/public/ProvinceStepExplorer";

export const metadata: Metadata = {
  title: "Explore All 7 Provinces of Nepal | Tours & Treks | Go Nepal",
  description:
    "Browse verified tours, pilgrimages, wildlife safaris, and Himalayan trekking routes across all seven provinces of Nepal — Gandaki, Koshi, Bagmati, Lumbini, Sudurpashchim, Madhesh, and Karnali.",
};

async function ProvincesDirectoryContent() {
  const provinces = await getProvincesDiscoveryPayload();

  return (
    <section
      id="explore-by-province"
      className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 sm:py-14"
      aria-label="Explore All 7 Provinces of Nepal"
    >
      <div className="mb-8 text-center">
        <span className="inline-block rounded-full bg-[#e6f4f1] px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#0f5c52]">
          All Seven Provinces of Nepal &bull; Verified Routes
        </span>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-[#0f1c2e]">
          Explore by Province
        </h1>
        <p className="mx-auto mt-2 max-w-[620px] text-sm text-slate-600">
          Select any province below to discover its Popular Tours and Popular
          Treks.
        </p>
      </div>

      <ProvinceStepExplorer provinces={provinces} syncUrlQuery={false} />
    </section>
  );
}

export default function ProvincesPage() {
  return (
    <PublicSubpageShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1120px] px-4 py-16 text-center text-sm text-slate-500">
            Loading all 7 provinces...
          </div>
        }
      >
        <ProvincesDirectoryContent />
      </Suspense>
    </PublicSubpageShell>
  );
}
