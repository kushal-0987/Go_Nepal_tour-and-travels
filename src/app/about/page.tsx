import Link from "next/link";
import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const metadata: Metadata = {
  title: "About Us | Go Nepal Expedition",
  description:
    "Locally operated out of Thamel, Kathmandu since 2001. Meet the Sherpa-led team behind Go Nepal Expedition.",
};

export default function AboutPage() {
  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="About Us"
        title="Locally Operated Out of Kathmandu Since 2001"
        subtitle="Born in the shadow of the Himalaya, Go Nepal Expedition connects travelers directly with licensed Sherpa mountaineers, local lodge families, and zero-shortcut acclimatization."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {[
            { num: "25+", label: "Years Guiding", desc: "Operating continuously from Thamel, Kathmandu since 2001." },
            { num: "14,500+", label: "Trekkers Guided", desc: "Across Everest, Annapurna, Manaslu, Langtang & Mustang." },
            { num: "98%", label: "Summit & Pass Rate", desc: "Built on daily pulse-oximeter checks and conservative pacing." },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm"
            >
              <strong className="font-serif text-4xl font-bold text-[#0f766e]">
                {stat.num}
              </strong>
              <h2 className="text-base font-bold text-[#0f1c2e] mt-2">
                {stat.label}
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {stat.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-4 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-serif text-2xl font-bold text-[#0f1c2e]">
            Why Direct Local Operation Matters
          </h2>
          <p>
            Many international trekking agencies resell Nepal trips through
            multiple overseas brokers. When you trek with Go Nepal Expedition,
            every permit, domestic Lukla/Pokhara flight, Sherpa leader, and
            emergency rescue plan is managed directly by our Kathmandu basecamp
            desk.
          </p>
          <p>
            Our guides carry pulse oximeters, satellite communicators on remote
            passes, and first-aid kits, while ensuring fair wages, full insurance,
            and warm gear for every porter on the trail.
          </p>
          <div className="pt-3 flex flex-wrap gap-3">
            <Link
              href="/team"
              className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-5 py-2.5 text-xs font-bold text-white"
            >
              Meet Our Sherpa Team →
            </Link>
            <Link
              href="/compare"
              className="rounded-full border border-slate-300 hover:border-[#0f766e] px-5 py-2.5 text-xs font-bold text-[#0f1c2e]"
            >
              Compare Expeditions
            </Link>
          </div>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
