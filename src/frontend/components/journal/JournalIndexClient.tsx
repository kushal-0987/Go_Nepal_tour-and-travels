"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { JournalPostDTO, TripReviewDTO } from "@/backend/lib/types";
import JournalCommentsClient from "@/frontend/components/journal/JournalCommentsClient";
import TripScrollRailClient from "@/frontend/components/public/TripScrollRailClient";

interface RecommendedRoute {
  slug: string;
  name: string;
  image: string;
  days: number;
  regionLabel: string;
  priceUsd: number;
}

interface JournalIndexClientProps {
  posts: JournalPostDTO[];
  reviews: TripReviewDTO[];
  recommendedRoutes: RecommendedRoute[];
}

export default function JournalIndexClient({
  posts,
  reviews,
  recommendedRoutes,
}: JournalIndexClientProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const unique = new Set<string>();
    posts.forEach((p) => {
      const cat = (p.category || p.badge || "Field Notes").trim();
      if (cat) unique.add(cat);
    });
    return ["All", ...Array.from(unique)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const cat = (p.category || p.badge || "Field Notes").trim();
      const matchCat = activeCategory === "All" || cat === activeCategory;
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.excerpt || "").toLowerCase().includes(q) ||
        (p.subtitle || "").toLowerCase().includes(q) ||
        (p.authorName || "").toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [posts, activeCategory, query]);

  const featuredPost = filteredPosts[0] ?? null;
  const gridPosts = filteredPosts.slice(1);

  return (
    <div className="bg-[#f4f7f9] text-[#0f1c2e]">
      {/* Editorial Split Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f1c2e] via-[#0d3b42] to-[#0f766e] text-white">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center mix-blend-luminosity pointer-events-none"
          style={{ backgroundImage: "url('/assets/hero-everest.jpg')" }}
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-[1320px] px-6 py-16 sm:py-20 grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#5eead4] backdrop-blur-xs">
              Himalayan Stories &bull; Field Dispatches
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-tight">
              Traveler Blogs &amp; <br className="hidden sm:block" />
              Trail Guides
            </h1>
            <p className="max-w-xl text-sm sm:text-base text-white/80 leading-relaxed">
              Honest route notes, seasonal acclimatization updates, gear checklists, and real stories written by our Kathmandu guides and international trekkers.
            </p>

            {/* Live Search Bar */}
            <div className="max-w-lg pt-2">
              <div className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-xl">
                <svg
                  className="h-4 w-4 text-slate-400 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search stories, routes, or authors..."
                  className="w-full bg-transparent text-sm text-[#0f1c2e] placeholder:text-slate-400 focus:outline-none py-1.5"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Quick Editorial Stats Card */}
          <div className="hidden lg:grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-5 backdrop-blur-sm">
              <div className="text-3xl font-black text-[#5eead4]">{posts.length}</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-white/75 mt-1">
                Published Dispatches
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-5 backdrop-blur-sm">
              <div className="text-3xl font-black text-[#5eead4]">4.9</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-white/75 mt-1">
                Avg. Traveler Rating
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-5 backdrop-blur-sm col-span-2 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-white">
                  Written by Local Sherpa &amp; Kathmandu Guides
                </div>
                <div className="text-xs text-white/70 mt-0.5">
                  Updated with real 2026/2027 trail conditions
                </div>
              </div>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#5eead4]/20 text-[#5eead4] font-bold">
                &#10003;
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Strip */}
      <div className="sticky top-[72px] z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1320px] px-6 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                activeCategory === cat
                  ? "bg-[#0f766e] text-white shadow-xs"
                  : "bg-[#f1f5f9] text-slate-600 hover:bg-[#e6f4f1] hover:text-[#0f766e]"
              }`}
            >
              {cat}
            </button>
          ))}
          <span className="ml-auto shrink-0 text-xs font-semibold text-slate-400 pl-4 hidden sm:inline">
            {filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}
          </span>
        </div>
      </div>

      <TripScrollRailClient
        tabs={[
          { id: "blog-stories", label: "Stories" },
          ...(reviews.length > 0 ? [{ id: "blog-reviews", label: "Reviews" }] : []),
          { id: "blog-comments", label: "Comments" },
          ...(recommendedRoutes.length > 0
            ? [{ id: "blog-routes", label: "Routes" }]
            : []),
        ]}
      />

      {/* Main Content */}
      <div id="blog-stories" className="scroll-mt-32 mx-auto max-w-[1320px] px-6 py-12 space-y-16">
        {filteredPosts.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center border border-slate-200/80">
            <h2 className="font-serif text-2xl font-bold text-[#0f1c2e]">
              No matching stories found
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Try clearing your search or choosing another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("All");
              }}
              className="mt-5 rounded-full bg-[#0f766e] px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Featured Lead Dispatch */}
            {featuredPost && (
              <article className="group grid lg:grid-cols-[1.25fr_0.95fr] gap-0 overflow-hidden rounded-3xl bg-white shadow-md">
                <Link
                  href={`/journal/${featuredPost.slug}`}
                  className="relative block min-h-[300px] lg:min-h-[420px] overflow-hidden bg-slate-200"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featuredPost.image || "/assets/everest_ebc.jpg"}
                    alt={featuredPost.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-[#0f1c2e]/85 px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#5eead4] backdrop-blur-xs">
                    Featured Dispatch
                  </span>
                </Link>
                <div className="flex flex-col justify-center p-8 sm:p-10 space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-500">
                    <span className="rounded-full bg-[#e6f4f1] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0f766e]">
                      {featuredPost.category || featuredPost.badge}
                    </span>
                    <span>{featuredPost.readingTimeMin} min read</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-[#0f1c2e]">
                    <Link
                      href={`/journal/${featuredPost.slug}`}
                      className="hover:text-[#0f766e] transition-colors"
                    >
                      {featuredPost.title}
                    </Link>
                  </h2>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 line-clamp-3">
                    {featuredPost.excerpt || featuredPost.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
                    <span className="rounded-full bg-[#f4f7f9] border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-[#0f1c2e]">
                      By <span className="text-[#0f766e]">{featuredPost.authorName}</span>
                    </span>
                    <Link
                      href={`/journal/${featuredPost.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0f766e] hover:bg-[#115e59] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors"
                    >
                      Read Full Story &rarr;
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {/* Latest Stories Editorial Grid (Borderless Photo Cards) */}
            {gridPosts.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
                      Latest Dispatches
                    </span>
                    <h2 className="font-serif text-3xl font-bold text-[#0f1c2e]">
                      More Stories From The Trail
                    </h2>
                  </div>
                </div>

                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {gridPosts.map((post) => (
                    <article
                      key={post.slug}
                      className="group flex flex-col bg-transparent"
                    >
                      <Link
                        href={`/journal/${post.slug}`}
                        className="relative block h-[225px] overflow-hidden rounded-2xl bg-slate-200 shadow-sm"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.image || "/assets/lukla-airport.jpg"}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          loading="lazy"
                        />
                      </Link>
                      <div className="pt-4 flex flex-col flex-1 space-y-2">
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#0f766e]">
                          <span>{post.category || post.badge}</span>
                          <span className="text-slate-300">&bull;</span>
                          <span className="text-slate-500 font-semibold normal-case tracking-normal">
                            {post.readingTimeMin} min read
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-bold leading-snug text-[#0f1c2e]">
                          <Link
                            href={`/journal/${post.slug}`}
                            className="hover:text-[#0f766e] transition-colors"
                          >
                            {post.title}
                          </Link>
                        </h3>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-2 flex-1">
                          {post.excerpt || post.subtitle}
                        </p>
                        <div className="flex items-center justify-between pt-2">
                          <span className="text-xs font-bold text-[#0f1c2e]">
                            By{" "}
                            <span className="text-[#0f766e]">
                              {post.authorName}
                            </span>
                          </span>
                          <Link
                            href={`/journal/${post.slug}`}
                            className="text-xs font-bold text-[#0f766e] hover:underline"
                          >
                            Read &rarr;
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Real Verified Traveler Reviews Section */}
        {reviews.length > 0 && (
          <section id="blog-reviews" className="scroll-mt-32 space-y-6">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0f766e]">
                Verified Guest Voices
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0f1c2e]">
                What Travelers Say After Reading &amp; Trekking
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.slice(0, 6).map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl bg-white p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-amber-500 text-sm tracking-wide" aria-label={`${rev.rating} out of 5 stars`}>
                        {"★".repeat(Math.max(1, Math.min(5, rev.rating)))}
                      </div>
                      <span className="rounded-full bg-[#e6f4f1] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#115e59]">
                        {rev.source || "Verified"}
                      </span>
                    </div>
                    {rev.title && (
                      <h3 className="text-sm font-bold text-[#0f1c2e]">
                        {rev.title}
                      </h3>
                    )}
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-4">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div>
                      <div className="text-xs font-bold text-[#0f1c2e]">
                        {rev.authorName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {rev.authorCountry || "Nepal Traveler"}
                      </div>
                    </div>
                    {rev.tripSlug && (
                      <Link
                        href={`/destinations/${rev.tripSlug}`}
                        className="text-[11px] font-bold text-[#0f766e] hover:underline shrink-0"
                      >
                        View Trip &rarr;
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Group Community Comments & Interactive Discussion */}
        <div id="blog-comments" className="scroll-mt-32">
          <JournalCommentsClient />
        </div>

        {/* Related Routes Band */}
        {recommendedRoutes.length > 0 && (
          <section id="blog-routes" className="scroll-mt-32 rounded-3xl bg-gradient-to-br from-[#0f1c2e] to-[#0f766e] p-8 sm:p-10 text-white space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#5eead4]">
                  Turn Stories Into Reality
                </span>
                <h2 className="font-serif text-3xl font-bold mt-1">
                  Popular Routes Mentioned in Our Blogs
                </h2>
              </div>
              <Link
                href="/destinations"
                className="rounded-full bg-white text-[#0f1c2e] hover:bg-[#e6f4f1] px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Explore All Routes &rarr;
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recommendedRoutes.map((r) => (
                <Link
                  key={r.slug}
                  href={`/destinations/${r.slug}`}
                  className="group flex items-center gap-4 rounded-2xl bg-white/10 border border-white/15 p-3 hover:bg-white/15 transition-colors backdrop-blur-xs"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.image}
                    alt={r.name}
                    className="h-20 w-24 shrink-0 rounded-xl object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#5eead4]">
                      {r.days} Days &bull; {r.regionLabel}
                    </div>
                    <div className="text-sm font-bold text-white truncate mt-0.5 group-hover:text-[#99f6e4] transition-colors">
                      {r.name}
                    </div>
                    <div className="text-xs text-white/75 mt-1">
                      From ${r.priceUsd.toLocaleString()}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
