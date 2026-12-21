import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const metadata: Metadata = {
  title: "Terms & Conditions | Go Nepal Expedition",
  description:
    "Booking terms, deposit policy, weather contingencies, travel insurance requirements, and cancellation rules.",
};

export default function TermsPage() {
  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Terms & Conditions"
        title="Expedition Booking Terms"
        subtitle="Clear, fair terms designed around Himalayan weather realities and flexible travel planning."
      >
        <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-5 text-sm text-slate-700 leading-relaxed">
          <section>
            <h2 className="font-bold text-[#0f1c2e] text-base">
              1. Reservation &amp; Deposit
            </h2>
            <p className="mt-1">
              A 20% deposit confirms your departure date, TIMS/National Park
              permits, and domestic Lukla or Pokhara flight reservations. The
              remaining 80% balance is due upon arrival in Kathmandu prior to
              trek departure.
            </p>
          </section>
          <section>
            <h2 className="font-bold text-[#0f1c2e] text-base">
              2. Mandatory Travel &amp; Helicopter Insurance
            </h2>
            <p className="mt-1">
              All trekkers and climbers must hold valid travel insurance covering
              emergency medical treatment and high-altitude helicopter
              evacuation up to the maximum elevation of their itinerary (e.g.,
              6,000m for trekking, 7,000m+ for peak climbing).
            </p>
          </section>
          <section>
            <h2 className="font-bold text-[#0f1c2e] text-base">
              3. Date Changes &amp; Cancellations
            </h2>
            <p className="mt-1">
              Free date rescheduling is available up to 30 days before arrival.
              Unused deposits may be credited toward a future Himalayan
              departure within 24 months.
            </p>
          </section>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
