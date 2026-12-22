import Link from "next/link";
import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const metadata: Metadata = {
  title: "Responsible Travel | Go Nepal Expedition",
  description:
    "Our commitment to fair porter weight limits, full mountain crew insurance, plastic-free trails, and community stewardship.",
};

export default function ResponsibleTravelPage() {
  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Responsible Travel"
        title="Protecting the Himalaya & Its People"
        subtitle="Every expedition follows strict porter welfare limits, environmental stewardship, and direct village reinvestment."
        heroImage="/assets/langtang.jpg"
      >
        {/* Impact Figures Band */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 py-7 border-y border-slate-200/90">
          {[
            { num: "20 kg", label: "Strict Porter Load Cap", sub: "Enforced at every trailhead check" },
            { num: "100%", label: "Insured Mountain Crew", sub: "Medical, accident & helicopter cover" },
            { num: "0", label: "Single-Use Plastic Target", sub: "Refill stations & boiled lodge water" },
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

        {/* Split Editorial Charter + Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center py-12">
          <div className="lg:col-span-7 divide-y divide-slate-200/80">
            {[
              {
                num: "01",
                title: "Porter Welfare & Fair Pay",
                body: "We enforce a strict 20 kg maximum load per porter, provide all-weather boots, down jackets, UV sunglasses, warm lodge accommodation, and comprehensive high-altitude medical and helicopter rescue insurance.",
              },
              {
                num: "02",
                title: "Plastic-Free Mountain Trails",
                body: "We provide safe water purification guidance and encourage insulated bottles filled with boiled or filtered water at vetted lodges, eliminating hundreds of single-use plastic bottles per group.",
              },
              {
                num: "03",
                title: "Local Community Partnerships",
                body: "By staying at locally owned teahouses and hiring guides from the Khumbu, Annapurna, Langtang, and Gorkha valleys, tourism revenue stays directly within mountain families.",
              },
            ].map((item) => (
              <div key={item.num} className="py-6 first:pt-0 last:pb-0 space-y-1.5">
                <span className="text-xs font-extrabold tracking-widest text-[#d97724]">
                  COMMITMENT {item.num}
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#0f1c2e]">
                  {item.title}
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="overflow-hidden rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/lodge-annapurna.jpg"
                alt="Locally owned Himalayan mountain lodge along the Annapurna trail"
                className="h-[340px] w-full object-cover"
              />
            </div>
            <p className="text-xs text-slate-500">
              Partnering with family-owned teahouses across Annapurna, Khumbu, and Langtang.
            </p>
            <Link
              href="/vision"
              className="inline-block rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-xs font-bold text-white transition-colors"
            >
              Read Our Vision &rarr;
            </Link>
          </div>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
