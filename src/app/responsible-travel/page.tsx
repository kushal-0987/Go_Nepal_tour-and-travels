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
      >
        <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-6 text-sm text-slate-700 leading-relaxed">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0f1c2e]">
              1. Porter Welfare &amp; Fair Pay
            </h2>
            <p className="mt-1.5">
              We enforce a strict 20 kg maximum load per porter, provide
              all-weather boots, down jackets, sunglasses, and comprehensive
              high-altitude medical and helicopter rescue insurance.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0f1c2e]">
              2. Plastic-Free Mountain Trails
            </h2>
            <p className="mt-1.5">
              We encourage reusable insulated bottles with safe water
              purification tablets or boiled water at vetted lodges, eliminating
              hundreds of single-use plastic bottles per group.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0f1c2e]">
              3. Local Community Partnerships
            </h2>
            <p className="mt-1.5">
              By staying at locally owned teahouses and hiring guides from the
              Khumbu, Annapurna, Langtang, and Gorkha valleys, tourism revenue
              stays directly within mountain communities.
            </p>
          </div>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
