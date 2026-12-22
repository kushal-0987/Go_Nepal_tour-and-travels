import Link from "next/link";
import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const metadata: Metadata = {
  title: "Our Vision | Go Nepal Expedition",
  description:
    "Our vision for sustainable Himalayan mountaineering, fair porter welfare, and zero-shortcut safety.",
};

export default function VisionPage() {
  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Our Vision"
        title="Safe Summits, Thriving Mountain Communities"
        subtitle="We envision a Himalayan trekking industry where every ascent respects altitude physiology, preserves fragile alpine trails, and uplifts local Sherpa & Tamang families."
        heroImage="/assets/annapurna_abc.jpg"
      >
        {/* Editorial Split with Trail Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pb-12 border-b border-slate-200/90">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/langtang.jpg"
                alt="High Himalayan valley trail in Nepal"
                className="h-[360px] w-full object-cover"
              />
            </div>
            <p className="text-xs text-slate-500 mt-2.5">
              Preserving high-altitude trails and locally owned teahouse valleys.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-200/80">
            {[
              {
                num: "01",
                title: "Zero-Shortcut Acclimatization",
                body: "We never compress ascent schedules just to look shorter on paper. Every itinerary builds in dedicated rest days and daily oxygen saturation monitoring.",
              },
              {
                num: "02",
                title: "100% Direct Local Empowerment",
                body: "Trekking fees flow directly to local Kathmandu staff, mountain guides, porters, and family-run teahouses along the route.",
              },
              {
                num: "03",
                title: "Leave No Trace Above 4,000m",
                body: "All Expedition teams carry reusable water filtration, pack out non-biodegradable waste, and follow Nepal Mountaineering Association clean-camp protocols.",
              },
              {
                num: "04",
                title: "Transparent Honest Pricing",
                body: "No hidden permit surcharges or surprise Kathmandu add-ons. Every quote lists exact inclusions, exclusions, and contingency options upfront.",
              },
            ].map((pillar) => (
              <div key={pillar.num} className="py-5 first:pt-0 last:pb-0 flex gap-4">
                <span className="font-serif text-xl font-bold text-[#d97724] shrink-0">
                  {pillar.num}
                </span>
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#0f1c2e]">
                    {pillar.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {pillar.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-600 max-w-xl">
            Read how we put our vision into action through our 20 kg porter
            charter and plastic-free trail initiatives.
          </p>
          <Link
            href="/responsible-travel"
            className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-xs font-bold text-white transition-colors"
          >
            Responsible Travel Charter &rarr;
          </Link>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
