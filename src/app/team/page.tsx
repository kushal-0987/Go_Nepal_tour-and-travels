import { connection } from "next/server";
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
    bio: "11-time Everest summiteer and veteran Ama Dablam & Manaslu leader with 19 years of high-altitude guiding.",
    photo: "/assets/hero-everest.jpg",
  },
  {
    id: "t2",
    name: "Tenzing Norbu Lama",
    role: "Senior Khumbu & Gokyo Specialist",
    bio: "Wilderness First Responder certified leader specializing in gradual acclimatization and Three Passes routes.",
    photo: "/assets/everest_ebc.jpg",
  },
  {
    id: "t3",
    name: "Sita Gurung",
    role: "Annapurna & Cultural Operations Head",
    bio: "Coordinates Annapurna Sanctuary lodges, Pokhara logistics, and heritage city guides across Nepal.",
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
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {members.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.photo}
                alt={m.name}
                className="h-56 w-full object-cover"
              />
              <div className="p-5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0f766e]">
                  {m.role}
                </span>
                <h2 className="text-lg font-bold text-[#0f1c2e] mt-1">
                  {m.name}
                </h2>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {m.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
