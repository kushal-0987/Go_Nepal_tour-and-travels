import type { Metadata } from "next";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const metadata: Metadata = {
  title: "Privacy Policy | Go Nepal Expedition",
  description:
    "How Go Nepal Expedition protects your passport details, TIMS permit records, and personal contact information.",
};

export default function PrivacyPage() {
  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Privacy Policy"
        title="Your Data & Permit Security"
        subtitle="We collect only the information required to issue Nepal trekking permits, domestic flight tickets, and emergency rescue registrations."
      >
        <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-5 text-sm text-slate-700 leading-relaxed">
          <section>
            <h2 className="font-bold text-[#0f1c2e] text-base">
              1. Information We Collect
            </h2>
            <p className="mt-1">
              When you book a trek or inquiry, we collect your name, email,
              phone number, dietary/medical notes, and passport copy strictly for
              TIMS cards, National Park permits, restricted-area permits, and
              domestic airline ticketing.
            </p>
          </section>
          <section>
            <h2 className="font-bold text-[#0f1c2e] text-base">
              2. Zero Third-Party Selling
            </h2>
            <p className="mt-1">
              We never sell, rent, or share traveler contact details with
              third-party marketers. Data is shared only with Nepal Department
              of Immigration, TAAN, NMA, and domestic airlines as legally
              required for your trip.
            </p>
          </section>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
