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
        heroImage="/assets/hero-everest.jpg"
      >
        {/* Open 4-Metric Editorial Band (No Boxes) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-7 border-y border-slate-200/90">
          {[
            { num: "25+", label: "Years Guiding", sub: "Thamel, Kathmandu since 2001" },
            { num: "14,500+", label: "Trekkers Guided", sub: "Everest, Annapurna, Manaslu & Mustang" },
            { num: "98%", label: "Summit & Pass Rate", sub: "Conservative pacing & daily SpO2 checks" },
            { num: "100%", label: "Local Crew", sub: "Zero overseas brokers or middlemen" },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <strong className="font-serif text-3xl sm:text-4xl font-bold text-[#0f766e]">
                {stat.num}
              </strong>
              <div className="text-sm font-bold text-[#0f1c2e]">{stat.label}</div>
              <p className="text-xs text-slate-600">{stat.sub}</p>
            </div>
          ))}
        </div>

        {/* Split Editorial Story + Real Trail Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center py-12 border-b border-slate-200/90">
          <div className="lg:col-span-6 space-y-4 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#d97724]">
              Our Heritage &amp; Operations
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#0f1c2e] leading-tight">
              Why Direct Local Operation Matters
            </h2>
            <p>
              Many international trekking agencies resell Nepal trips through
              multiple overseas brokers. When you trek with Go Nepal Expedition,
              every permit, domestic Lukla or Pokhara flight, Sherpa leader, and
              emergency rescue plan is managed directly by our Kathmandu basecamp
              desk.
            </p>
            <p>
              Our guides carry pulse oximeters, satellite communicators on remote
              passes, and comprehensive first-aid kits—while ensuring fair wages,
              full high-altitude insurance, and warm mountain gear for every
              porter on the trail.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/team"
                className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-xs font-bold text-white transition-colors"
              >
                Meet Our Sherpa Team &rarr;
              </Link>
              <Link
                href="/legal-documents"
                className="rounded-full border border-slate-300 hover:border-[#0f766e] px-6 py-2.5 text-xs font-bold text-[#0f1c2e] transition-colors"
              >
                View Govt. Licenses
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/everest_ebc.jpg"
                alt="Everest Base Camp trail led by Go Nepal Expedition Sherpa guides"
                className="h-[340px] w-full object-cover"
              />
            </div>
            <p className="text-xs text-slate-500 mt-2.5">
              Khumbu Valley approach toward Namche Bazaar and Everest Base Camp.
            </p>
          </div>
        </div>

        {/* Clean 3-Column Timeline Strip (No Boxes) */}
        <div className="pt-12 space-y-6">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
              How We Operate
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-1">
              From Kathmandu Briefing to High Camp
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Thamel Basecamp Briefing",
                body: "Gear check, TIMS & National Park permit handover, and route weather review with your lead Sherpa in Kathmandu.",
              },
              {
                step: "02",
                title: "Gradual Acclimatization",
                body: "Rest days at Namche, Dingboche, or Samagaun with morning and evening pulse-oximeter SpO2 tracking.",
              },
              {
                step: "03",
                title: "24/7 Rescue & Flight Desk",
                body: "Direct coordination with domestic airlines, helicopter operators, and your travel insurer whenever weather shifts.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="border-l-2 border-[#0f766e] pl-5 space-y-1.5"
              >
                <span className="text-xs font-extrabold tracking-widest text-[#d97724]">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-bold text-[#0f1c2e]">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
