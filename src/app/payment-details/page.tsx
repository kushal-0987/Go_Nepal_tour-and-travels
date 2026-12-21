import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const metadata: Metadata = {
  title: "Payment Procedure & Details | Go Nepal Expedition",
  description:
    "How to pay your 20% trek deposit safely via bank wire, card, or in-person settlement in Kathmandu.",
};

export default function PaymentDetailsPage() {
  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Payment Procedure"
        title="Transparent Payment Schedule & Methods"
        subtitle="Reserve your Himalayan trek with a 20% deposit and settle the balance in Kathmandu with zero hidden surcharges."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3 text-sm text-slate-700">
            <span className="inline-block rounded-full bg-[#eef6f5] px-3 py-1 text-[11px] font-bold text-[#0f766e]">
              Step 1 · 20% Deposit
            </span>
            <h2 className="font-serif text-xl font-bold text-[#0f1c2e]">
              Confirm Permits &amp; Domestic Flights
            </h2>
            <p className="leading-relaxed">
              Once your custom itinerary and departure date are finalized, a 20%
              deposit locks in your Sherpa guide, Kathmandu–Lukla/Pokhara flight
              seats, and restricted-area permits.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-3 text-sm text-slate-700">
            <span className="inline-block rounded-full bg-[#eef6f5] px-3 py-1 text-[11px] font-bold text-[#0f766e]">
              Step 2 · 80% On Arrival
            </span>
            <h2 className="font-serif text-xl font-bold text-[#0f1c2e]">
              Balance Upon Arrival in Kathmandu
            </h2>
            <p className="leading-relaxed">
              Settle the remaining 80% during your pre-trek briefing in Thamel
              via USD/EUR/NPR cash, Visa/Mastercard, or SWIFT/Wise wire
              transfer.
            </p>
          </div>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
