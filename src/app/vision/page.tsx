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
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              title: "Zero-Shortcut Acclimatization",
              body: "We never compress ascent schedules just to look shorter on paper. Every itinerary builds in dedicated rest days and daily oxygen saturation monitoring.",
            },
            {
              title: "100% Direct Local Empowerment",
              body: "Trekking fees flow directly to local Kathmandu staff, mountain guides, porters, and family-run teahouses along the route.",
            },
            {
              title: "Leave No Trace Above 4,000m",
              body: "All Expedition teams carry reusable water filtration, pack out non-biodegradable waste, and follow Nepal Mountaineering Association clean-camp protocols.",
            },
            {
              title: "Transparent Honest Pricing",
              body: "No hidden permit surcharges or surprise Kathmandu add-ons. Every quote lists exact inclusions, exclusions, and contingency options upfront.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm"
            >
              <h2 className="font-serif text-xl font-bold text-[#0f1c2e]">
                {card.title}
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {card.body}
              </p>
            </div>
          ))}
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
