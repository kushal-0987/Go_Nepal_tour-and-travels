import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import {
  getHomeReviews,
  getJournalPostBySlug,
  getPublishedJournalPosts,
} from "@/backend/lib/data";
import { sanitizeRichHtml } from "@/backend/lib/html-sanitize";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import JournalCommentsClient from "@/frontend/components/journal/JournalCommentsClient";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getJournalPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const [post, allPosts, reviews] = await Promise.all([
    getJournalPostBySlug(slug),
    getPublishedJournalPosts(),
    getHomeReviews(4),
  ]);
  if (!post) notFound();

  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <PublicSubpageShell>
      <div className="bg-[#f4f7f9] text-[#0f1c2e]">
        {/* Editorial Article Header */}
        <section className="bg-white border-b border-slate-200/80">
          <div className="mx-auto max-w-[1320px] px-6 py-10 sm:py-12 space-y-5">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500"
            >
              <Link href="/" className="hover:text-[#0f766e]">
                Home
              </Link>
              <span>/</span>
              <Link href="/journal" className="hover:text-[#0f766e]">
                Traveler Blogs
              </Link>
              <span>/</span>
              <span className="text-[#0f766e]">
                {post.category || post.badge}
              </span>
            </nav>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-500">
              <span className="rounded-full bg-[#e6f4f1] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0f766e]">
                {post.category || post.badge}
              </span>
              <span className="rounded-full bg-[#f4f7f9] border border-slate-200 px-3 py-1 text-[11px] font-bold text-[#0f1c2e]">
                By <span className="text-[#0f766e]">{post.authorName}</span>
              </span>
              <span>{post.readingTimeMin} min read</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#0f1c2e] leading-tight max-w-4xl">
              {post.title}
            </h1>
            {post.subtitle && (
              <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
                {post.subtitle}
              </p>
            )}
          </div>
        </section>

        {/* Two-Column Reader + Sticky Related Sidebar */}
        <div className="mx-auto max-w-[1320px] px-6 py-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-9 items-start">
          {/* Left Main Content */}
          <main className="space-y-9 min-w-0">
            {post.image && (
              <div className="overflow-hidden rounded-3xl bg-slate-200 aspect-[16/9] shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <article className="rounded-3xl bg-white p-7 sm:p-10 border border-slate-200/80 shadow-xs">
              <div
                className="region-seo-prose"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichHtml(
                    post.content && post.content.trim().length > 0
                      ? post.content
                      : `<p>${post.excerpt}</p>`
                  ),
                }}
              />
            </article>

            {/* Real Verified Reviews Band */}
            {reviews.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
                      Traveler Feedback
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
                      Verified Reviews From Our Trekkers
                    </h2>
                  </div>
                  <Link
                    href="/reviews"
                    className="text-xs font-bold text-[#0f766e] hover:underline shrink-0"
                  >
                    All Reviews &rarr;
                  </Link>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {reviews.slice(0, 4).map((rev) => (
                    <article
                      key={rev.id}
                      className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-amber-500 text-sm">
                            {"★".repeat(Math.max(1, Math.min(5, rev.rating)))}
                          </span>
                          <span className="rounded-full bg-[#e6f4f1] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#115e59]">
                            {rev.source || "Verified"}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-3">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </div>
                      <div className="text-xs font-bold text-[#0f1c2e] pt-2 border-t border-slate-100">
                        {rev.authorName}
                        <span className="font-normal text-slate-500">
                          {" "}
                          &middot; {rev.authorCountry || "Nepal Traveler"}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Reader & Group Comments */}
            <JournalCommentsClient articleTitle={post.title} />
          </main>

          {/* Right Sticky Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-[100px]">
            {/* Author Card */}
            <div className="rounded-3xl bg-white p-6 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f766e] to-[#0f1c2e] text-sm font-extrabold text-white">
                  {post.authorName
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((s) => s[0])
                    .join("")
                    .toUpperCase()}
                </div>
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0f766e]">
                    Written By
                  </div>
                  <div className="text-sm font-bold text-[#0f1c2e]">
                    {post.authorName}
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                Kathmandu &amp; Sherpa editorial team sharing real trail conditions, route advice, and expedition safety guidance.
              </p>
            </div>

            {/* Suggested Related Blogs */}
            {relatedPosts.length > 0 && (
              <div className="rounded-3xl bg-white p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
                  Suggested Related Blogs
                </div>
                <div className="space-y-4">
                  {relatedPosts.map((rp) => (
                    <Link
                      key={rp.slug}
                      href={`/journal/${rp.slug}`}
                      className="group flex gap-3 items-start"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={rp.image || "/assets/lukla-airport.jpg"}
                        alt={rp.title}
                        className="h-16 w-20 shrink-0 rounded-xl object-cover"
                        loading="lazy"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#0f766e]">
                          {rp.category || rp.badge}
                        </div>
                        <div className="text-xs font-bold text-[#0f1c2e] leading-snug line-clamp-2 group-hover:text-[#0f766e] transition-colors">
                          {rp.title}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Plan Your Trip CTA Card */}
            <div className="rounded-3xl bg-gradient-to-br from-[#0f1c2e] to-[#0f766e] p-6 text-white space-y-3 shadow-md">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#5eead4]">
                Ready to Go?
              </div>
              <h3 className="font-serif text-xl font-bold leading-snug">
                Plan Your Nepal Trek, Tour or Private Vehicle
              </h3>
              <p className="text-xs text-white/80 leading-relaxed">
                Speak directly with our local Kathmandu operations desk for custom dates, permits, and group quotes.
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  href="/destinations"
                  className="rounded-full bg-white text-[#0f1c2e] hover:bg-[#e6f4f1] px-4 py-2 text-center text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Explore Treks &amp; Tours
                </Link>
                <Link
                  href="/vehicle-rental"
                  className="rounded-full border border-white/30 bg-white/10 hover:bg-white/20 px-4 py-2 text-center text-xs font-bold uppercase tracking-wider text-white transition-colors"
                >
                  Rent a Vehicle
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom Related Blogs Band */}
        {relatedPosts.length > 0 && (
          <section className="border-t border-slate-200/80 bg-white py-12 px-6">
            <div className="mx-auto max-w-[1320px] space-y-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
                    Keep Reading
                  </span>
                  <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
                    More From Traveler Blogs
                  </h2>
                </div>
                <Link
                  href="/journal"
                  className="text-xs font-bold text-[#0f766e] hover:underline"
                >
                  View All Articles &rarr;
                </Link>
              </div>

              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {relatedPosts.map((rp) => (
                  <article key={rp.slug} className="group flex flex-col">
                    <Link
                      href={`/journal/${rp.slug}`}
                      className="block h-[210px] overflow-hidden rounded-2xl bg-slate-200 shadow-sm"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={rp.image || "/assets/everest_ebc.jpg"}
                        alt={rp.title}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                      />
                    </Link>
                    <div className="pt-3.5 space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#0f766e]">
                        {rp.category || rp.badge} &bull; {rp.readingTimeMin} min read
                      </div>
                      <h3 className="font-serif text-xl font-bold text-[#0f1c2e] leading-snug">
                        <Link
                          href={`/journal/${rp.slug}`}
                          className="hover:text-[#0f766e] transition-colors"
                        >
                          {rp.title}
                        </Link>
                      </h3>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </PublicSubpageShell>
  );
}
