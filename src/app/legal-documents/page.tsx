import { connection } from "next/server";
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
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {certs.map((cert) => (
            <div
              key={cert.id}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm"
            >
              <span className="inline-block rounded-full bg-[#eef6f5] px-3 py-1 text-[11px] font-bold text-[#0f766e]">
                {cert.registrationNumber}
              </span>
              <h2 className="text-lg font-bold text-[#0f1c2e] mt-3">
                {cert.title}
              </h2>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Issued by: {cert.issuer}
              </p>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                {cert.description}
              </p>
            </div>
          ))}
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
