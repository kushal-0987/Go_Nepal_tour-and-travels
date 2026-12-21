import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import prisma from "@/backend/lib/prisma";
import { sanitizeRichHtml } from "@/backend/lib/html-sanitize";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";

export const instant = false;

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  let guide = null;
  try {
    guide = await prisma.travelGuide.findFirst({
      where: { slug, isPublished: true },
    });
  } catch {
    guide = null;
  }

  if (!guide) notFound();

  return (
    <PublicSubpageShell>
      <article className="mx-auto max-w-3xl px-6 py-14 space-y-8">
        <div className="space-y-3">
          <Link
            href="/guides"
            className="text-xs font-bold uppercase tracking-widest text-[#0f766e] hover:underline"
          >
            &larr; All Travel Guides
          </Link>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {guide.location}
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#0f1c2e]">
            {guide.title}
          </h1>
          {guide.subtitle && (
            <p className="text-base text-slate-600">{guide.subtitle}</p>
          )}
        </div>

        <div className="rounded-3xl bg-white p-8 sm:p-10 border border-slate-200/80 shadow-xs">
          <div
            className="region-seo-prose"
            dangerouslySetInnerHTML={{
              __html: sanitizeRichHtml(guide.content),
            }}
          />
        </div>
      </article>
    </PublicSubpageShell>
  );
}
