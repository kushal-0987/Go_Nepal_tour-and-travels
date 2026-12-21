import Link from "next/link";
import { connection } from "next/server";
import prisma from "@/backend/lib/prisma";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";

export const instant = false;

export default async function GuidesIndexPage() {
  await connection();
  let guides: {
    id: string;
    slug: string;
    title: string;
    subtitle: string;
    location: string;
    heroImage: string;
  }[] = [];

  try {
    guides = await prisma.travelGuide.findMany({
      where: { isPublished: true },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        location: true,
        heroImage: true,
      },
    });
  } catch {
    guides = [];
  }

  return (
    <PublicSubpageShell>
      <section className="bg-white border-b border-slate-200 py-14 px-6 text-center">
        <div className="mx-auto max-w-2xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#0f766e]">
            Himalayan Knowledge Base
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#0f1c2e]">
            Nepal Travel &amp; Trail Guides
          </h1>
          <p className="text-sm text-slate-600">
            Destination guides, permit rules, and regional logistics managed from our Kathmandu desk.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-14">
        {guides.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center text-sm text-slate-600 border border-slate-200">
            No published travel guides yet. Create guides in{" "}
            <Link href="/admin/guides" className="font-bold text-[#0f766e]">
              /admin/guides
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((g) => (
              <Link
                key={g.id}
                href={`/guides/${g.slug}`}
                className="group rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all"
              >
                <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={g.heroImage || "/assets/kathmandu_culture.jpg"}
                    alt={g.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0f766e]">
                    {g.location}
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#0f1c2e] group-hover:text-[#0f766e]">
                    {g.title}
                  </h2>
                  {g.subtitle && (
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {g.subtitle}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </PublicSubpageShell>
  );
}
