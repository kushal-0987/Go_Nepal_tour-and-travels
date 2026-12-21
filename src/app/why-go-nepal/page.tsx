import Link from "next/link";
import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const metadata: Metadata = {
  title: "Why Go Nepal Expedition | Safety, Sherpa Leaders & Local Heart",
  description:
    "Discover why 14,500+ trekkers choose Go Nepal Expedition for safe acclimatization, licensed Sherpa guides, and direct Kathmandu operations.",
};

export default function WhyGoNepalPage() {
  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Why Go Nepal Expedition"
        title="Safe Acclimatization, Local Heart"
        subtitle="Built around physiological safety, direct Sherpa leadership, and transparent Kathmandu logistics since 2001."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              title: "Daily Pulse-Oximeter Telemetry",
              desc: "Morning and evening SpO2 & heart-rate checks above 3,000m to catch altitude fatigue early.",
            },
            {
              title: "Licensed Sherpa Mountaineers",
              desc: "1:2 climbing ratios on 6,000m+ peaks and Wilderness First Responder certified trek leaders.",
            },
            {
              title: "24/7 Kathmandu Basecamp Desk",
              desc: "Immediate helicopter evacuation coordination and weather routing when mountain flights shift.",
            },
            {
              title: "Handpicked Teahouses & Lodges",
              desc: "Clean twin rooms, heated dining halls, and hygienic mountain kitchens vetted every season.",
            },
            {
              title: "100% Direct Local Pricing",
              desc: "Zero overseas middlemen—more value for your trip and fair wages for local crews.",
            },
            {
              title: "Flexible 20% Deposit & Rescheduling",
              desc: "Lock in permits and Lukla flights with 20% down and free date changes up to 30 days out.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm"
            >
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#0f766e] mb-3" />
              <h2 className="text-base font-bold text-[#0f1c2e]">
                {item.title}
              </h2>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/reviews"
            className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-5 py-2.5 text-xs font-bold text-white"
          >
            Read Verified Google Reviews →
          </Link>
          <Link
            href="/compare"
            className="rounded-full border border-slate-300 hover:border-[#0f766e] px-5 py-2.5 text-xs font-bold text-[#0f1c2e]"
          >
            Compare Treks Side-by-Side
          </Link>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
