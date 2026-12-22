import Link from "next/link";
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
        heroImage="/assets/stupa-boudhanath.jpg"
      >
        {/* 2-Step Split Timeline + Kathmandu Photo (No Boxed Cards) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-12 border-b border-slate-200/90">
          <div className="lg:col-span-7 divide-y divide-slate-200/90">
            <div className="pb-7 space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#d97724]">
                Step 01 &bull; 20% Deposit
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                Confirm Permits &amp; Domestic Flights
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                Once your custom itinerary and departure date are finalized, a
                20% deposit locks in your Sherpa guide, Kathmandu–Lukla or
                Pokhara flight seats, and restricted-area permits.
              </p>
            </div>

            <div className="pt-7 space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#0f766e]">
                Step 02 &bull; 80% Balance On Arrival
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                Settle Balance in Kathmandu
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                Pay the remaining 80% during your pre-trek briefing in Thamel
                via USD/EUR/NPR cash, Visa/Mastercard, or SWIFT/Wise wire
                transfer prior to trailhead departure.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/pokhara-phewa-upright.jpg"
                alt="Scenic Nepal arrival and pre-trek briefing destination"
                className="h-[340px] w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Accepted Payment Channels Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10">
          {[
            {
              title: "SWIFT / Wise Bank Wire",
              desc: "Direct transfer to our registered Go Nepal Expedition corporate USD/NPR account in Kathmandu.",
            },
            {
              title: "Visa & Mastercard",
              desc: "Secure online payment link for deposits or in-person terminal settlement at our Thamel office.",
            },
            {
              title: "Cash in Kathmandu",
              desc: "Clean, post-2013 USD, EUR, GBP, or NPR notes accepted at your arrival briefing with official receipt.",
            },
          ].map((method) => (
            <div key={method.title} className="border-l-2 border-[#0f766e] pl-5 space-y-1">
              <h3 className="text-base font-bold text-[#0f1c2e]">
                {method.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {method.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-8 border-t border-slate-200/90 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-slate-600">
            Free date rescheduling up to 30 days prior to arrival. Unused
            deposits stay valid for 24 months.
          </p>
          <Link
            href="/terms"
            className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-xs font-bold text-white transition-colors"
          >
            View Booking Terms &rarr;
          </Link>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
