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
        heroImage="/images/trips/hero-ama-dablam.jpg"
      >
        {/* Split Safety Telemetry Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-12 border-b border-slate-200/90">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#d97724]">
              High-Altitude Safety Protocol
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] leading-tight">
              Daily Oximeter Telemetry &amp; 24/7 Basecamp Support
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              Above 3,000 meters, altitude sickness gives early signals before it
              becomes dangerous. Our guides record morning and evening SpO2
              saturation and resting heart-rate logs for every guest, backed by
              our 24/7 Kathmandu operations desk for immediate helicopter
              evacuation if ever needed.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/reviews"
                className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-xs font-bold text-white transition-colors"
              >
                Read Verified Google Reviews &rarr;
              </Link>
              <Link
                href="/compare"
                className="rounded-full border border-slate-300 hover:border-[#0f766e] px-6 py-2.5 text-xs font-bold text-[#0f1c2e] transition-colors"
              >
                Compare Treks Side-by-Side
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/heli-everest.jpg"
                alt="Himalayan helicopter and high-altitude support in Khumbu"
                className="h-[320px] w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Clean 2-Column Editorial List (No Boxes) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 pt-12">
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
              className="border-l-2 border-[#0f766e] pl-5 space-y-1"
            >
              <h3 className="text-base font-bold text-[#0f1c2e]">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
