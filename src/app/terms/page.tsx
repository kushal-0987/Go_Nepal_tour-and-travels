import Link from "next/link";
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
        heroImage="/assets/manaslu.jpg"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Sticky Summary & Trail Photo */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/manaslu.jpg"
                alt="Manaslu high pass expedition"
                className="h-52 w-full object-cover"
              />
            </div>
            <div className="border-l-2 border-[#0f766e] pl-4 space-y-2 text-xs text-slate-600">
              <strong className="block text-sm text-[#0f1c2e]">
                Key Highlights
              </strong>
              <p>&bull; 20% deposit to lock permits &amp; flights</p>
              <p>&bull; 80% balance due on arrival in Kathmandu</p>
              <p>&bull; Free rescheduling 30+ days before departure</p>
              <p>&bull; Mandatory high-altitude evacuation cover</p>
            </div>
            <Link
              href="/payment-details"
              className="inline-block rounded-full bg-[#0f766e] hover:bg-[#115e59] px-5 py-2.5 text-xs font-bold text-white transition-colors"
            >
              Payment Procedure &rarr;
            </Link>
          </aside>

          {/* Right Continuous Editorial Charter (No Box Cards) */}
          <div className="lg:col-span-8 divide-y divide-slate-200/90 border-y border-slate-200/90 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            {[
              {
                num: "01",
                title: "Reservation & 20% Deposit",
                body: "A 20% deposit confirms your departure date, TIMS/National Park permits, and domestic Lukla or Pokhara flight reservations. The remaining 80% balance is due upon arrival in Kathmandu prior to trek departure.",
              },
              {
                num: "02",
                title: "Mandatory Travel & Helicopter Insurance",
                body: "All trekkers and climbers must hold valid travel insurance covering emergency medical treatment and high-altitude helicopter evacuation up to the maximum elevation of their itinerary (6,000m for high passes, 7,000m+ for peak climbing).",
              },
              {
                num: "03",
                title: "Date Changes & Cancellations",
                body: "Free date rescheduling is available up to 30 days before arrival. Unused deposits may be credited toward any future Himalayan departure within 24 months.",
              },
              {
                num: "04",
                title: "Himalayan Weather & Flight Contingencies",
                body: "Mountain flights to Lukla, Jomsom, and Simikot are weather-dependent. Our Kathmandu desk prioritizes rebooking on the next available flight or coordinating shared helicopter charters when visibility closes.",
              },
              {
                num: "05",
                title: "Guide Safety Authority",
                body: "For your safety above 3,500m, our lead Sherpa guide reserves the right to adjust pace, add acclimatization rest, or initiate descent if pulse-oximeter readings indicate acute mountain sickness.",
              },
            ].map((sec) => (
              <section key={sec.num} className="py-6 space-y-1.5">
                <span className="text-xs font-extrabold tracking-widest text-[#d97724]">
                  CLAUSE {sec.num}
                </span>
                <h2 className="font-serif text-xl font-bold text-[#0f1c2e]">
                  {sec.title}
                </h2>
                <p>{sec.body}</p>
              </section>
            ))}
          </div>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
