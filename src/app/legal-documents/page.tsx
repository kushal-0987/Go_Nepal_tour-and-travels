import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedLegalDocuments } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const instant = false;

export const metadata: Metadata = {
  title: "Legal Documents & Licenses | Go Nepal Expedition",
  description:
    "Government registration, Department of Tourism trekking license, TAAN membership, and Nepal Mountaineering Association credentials.",
};

const DEFAULT_CERTS = [
  {
    id: "c1",
    title: "Ministry of Culture, Tourism & Civil Aviation License",
    issuer: "Department of Tourism, Government of Nepal",
    registrationNumber: "License No. 1428/068",
    description:
      "Authorized to operate trekking, mountaineering expeditions, and inbound cultural tours across Nepal.",
  },
  {
    id: "c2",
    title: "Office of the Company Registrar",
    issuer: "Government of Nepal",
    registrationNumber: "Regd. No. 58177/068/069",
    description:
      "Registered private limited adventure operator headquartered in Thamel, Kathmandu.",
  },
  {
    id: "c3",
    title: "Trekking Agencies' Association of Nepal (TAAN)",
    issuer: "TAAN Kathmandu",
    registrationNumber: "Active Member #1084",
    description:
      "Bound by TAAN fair-porter welfare, TIMS permitting, and rescue coordination standards.",
  },
  {
    id: "c4",
    title: "Nepal Mountaineering Association (NMA)",
    issuer: "NMA Central Office",
    registrationNumber: "Member #0619",
    description:
      "Authorized issuer of NMA trekking peak climbing permits (Island Peak, Mera Peak, Lobuche East, Pisang).",
  },
];

export default async function LegalDocumentsPage() {
  await connection();
  const dbDocs = await getPublishedLegalDocuments();
  const certs =
    dbDocs.length > 0
      ? dbDocs.map((d) => ({
          id: d.id,
          title: d.title,
          issuer: d.authority || "Government of Nepal",
          registrationNumber: d.regNumber || "Verified",
          description:
            d.description ||
            "Official license and registration document on file at our Kathmandu office.",
        }))
      : DEFAULT_CERTS;

  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Legal Documents"
        title="Government Licenses & Accreditations"
        subtitle="Go Nepal Expedition is a fully licensed, tax-compliant, and insured Himalayan trekking & mountaineering operator registered in Kathmandu, Nepal."
        heroImage="/assets/stupa-boudhanath.jpg"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Context & Kathmandu Office Photo */}
          <div className="lg:col-span-4 space-y-4">
            <div className="overflow-hidden rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/stupa-boudhanath.jpg"
                alt="Kathmandu Valley heritage and Go Nepal Expedition headquarters"
                className="h-56 w-full object-cover"
              />
            </div>
            <div className="space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
                Official Registry
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#0f1c2e]">
                Verified &amp; Audited Since 2001
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every restricted-area permit, TIMS card, and NMA peak climbing
                permit is issued directly under our registered Kathmandu entity.
              </p>
              <Link
                href="/payment-details"
                className="inline-block pt-1 text-xs font-bold text-[#0f766e] hover:underline"
              >
                View Payment &amp; Deposit Safeguards &rarr;
              </Link>
            </div>
          </div>

          {/* Right Single Editorial Ledger (No Separate Boxes) */}
          <div className="lg:col-span-8 divide-y divide-slate-200/90 border-y border-slate-200/90">
            {certs.map((cert) => (
              <div key={cert.id} className="py-6 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
                    {cert.issuer}
                  </span>
                  <span className="rounded-full bg-[#e6f4f1] px-3 py-0.5 text-[11px] font-bold text-[#0f766e]">
                    {cert.registrationNumber}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-bold text-[#0f1c2e]">
                  {cert.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {cert.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
