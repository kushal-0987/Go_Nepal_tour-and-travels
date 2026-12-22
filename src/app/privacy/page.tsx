import Link from "next/link";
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
        heroImage="/assets/pokhara-phewa-upright.jpg"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Context & Photo */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="overflow-hidden rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/mustang-vip.jpg"
                alt="Upper Mustang restricted permit trail"
                className="h-52 w-full object-cover"
              />
            </div>
            <div className="border-l-2 border-[#0f766e] pl-4 space-y-1.5 text-xs text-slate-600">
              <strong className="block text-sm text-[#0f1c2e]">
                Data Stewardship
              </strong>
              <p>
                Passport scans and insurance policies are used strictly for
                Nepal Immigration, TAAN, NMA, and emergency evacuation records.
              </p>
            </div>
            <Link
              href="/legal-documents"
              className="inline-block text-xs font-bold text-[#0f766e] hover:underline"
            >
              View Govt. Licenses &rarr;
            </Link>
          </aside>

          {/* Right Continuous Policy Document */}
          <div className="lg:col-span-8 divide-y divide-slate-200/90 border-y border-slate-200/90 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            {[
              {
                num: "01",
                title: "Information We Collect",
                body: "When you book a trek or submit an inquiry, we collect your name, email, phone number, dietary/medical notes, emergency contact, and passport copy strictly for TIMS cards, National Park permits, restricted-area permits, and domestic airline ticketing.",
              },
              {
                num: "02",
                title: "Zero Third-Party Selling",
                body: "We never sell, rent, or share traveler contact details with third-party marketers. Data is shared only with Nepal Department of Immigration, TAAN, NMA, and domestic airlines as legally required for your trip.",
              },
              {
                num: "03",
                title: "Retention & Deletion Requests",
                body: "Permit documents are retained only as required by Nepal tourism regulations. You may request export or deletion of your personal contact and inquiry records at any time by contacting our Kathmandu desk.",
              },
            ].map((sec) => (
              <section key={sec.num} className="py-6 space-y-1.5">
                <span className="text-xs font-extrabold tracking-widest text-[#d97724]">
                  SECTION {sec.num}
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
