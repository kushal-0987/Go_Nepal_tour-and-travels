import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedTeamMembers } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const instant = false;

export const metadata: Metadata = {
  title: "Our Team | Go Nepal Expedition",
  description:
    "Meet our IFMGA-certified Sherpa mountaineers, high-altitude trek leaders, and Kathmandu expedition coordinators.",
};

const DEFAULT_TEAM = [
  {
    id: "t1",
    name: "Pasang Dawa Sherpa",
    role: "Lead IFMGA Expedition Guide",
    bio: "11-time Everest summiteer and veteran Ama Dablam & Manaslu leader with 19 years of high-altitude guiding across Nepal and Tibet.",
    photo: "/assets/hero-everest.jpg",
  },
  {
    id: "t2",
    name: "Tenzing Norbu Lama",
    role: "Senior Khumbu & Gokyo Specialist",
    bio: "Wilderness First Responder certified leader specializing in gradual acclimatization, Three Passes traverses, and pulse-oximeter protocols.",
    photo: "/assets/everest_ebc.jpg",
  },
  {
    id: "t3",
    name: "Sita Gurung",
    role: "Annapurna & Cultural Operations Head",
    bio: "Coordinates Annapurna Sanctuary lodges, Pokhara logistics, and heritage city guides across Kathmandu, Pokhara, and Lumbini.",
    photo: "/assets/annapurna_abc.jpg",
  },
];

export default async function TeamPage() {
  await connection();
  const dbTeam = await getPublishedTeamMembers();
  const members =
    dbTeam.length > 0
      ? dbTeam.map((m) => ({
          id: m.id,
          name: m.name,
          role: m.role,
          bio:
            m.quote ||
            m.experience ||
            "Licensed Himalayan trek & expedition specialist.",
          photo: m.imageUrl || "/assets/everest_ebc.jpg",
        }))
      : DEFAULT_TEAM;

  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Our Team"
        title="Licensed Sherpa Leaders & Operations"
        subtitle="Every expedition is led by government-licensed, Wilderness First Aid trained mountain professionals from Nepal's high valleys."
        heroImage="/assets/manaslu.jpg"
      >
        {/* Editorial Alternating Team Showcase (No Box Cards) */}
        <div className="divide-y divide-slate-200/90">
          {members.map((m, idx) => (
            <article
              key={m.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center py-10 first:pt-2"
            >
              <div
                className={`md:col-span-5 ${
                  idx % 2 === 1 ? "md:order-2" : ""
                }`}
              >
                <div className="overflow-hidden rounded-2xl shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.photo}
                    alt={m.name}
                    className="h-72 w-full object-cover"
                  />
                </div>
              </div>

              <div
                className={`md:col-span-7 space-y-3 ${
                  idx % 2 === 1 ? "md:order-1" : ""
                }`}
              >
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#0f766e]">
                  {m.role}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                  {m.name}
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
                  {m.bio}
                </p>
                <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold text-slate-500">
                  <span>&bull; Govt. Licensed Guide</span>
                  <span>&bull; Wilderness First Aid</span>
                  <span>&bull; High-Altitude Insured</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Crew Standards Strip */}
        <div className="mt-6 pt-8 border-t border-slate-200/90 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-serif text-xl font-bold text-[#0f1c2e]">
              Want to plan your route directly with our Kathmandu leaders?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Compare difficulty, altitude, and seasonal windows across all routes.
            </p>
          </div>
          <Link
            href="/compare"
            className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-xs font-bold text-white transition-colors"
          >
            Compare Expeditions &rarr;
          </Link>
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
