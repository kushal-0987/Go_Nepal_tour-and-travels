"use client";

import { useState } from "react";

export interface BlogComment {
  id: string;
  name: string;
  location: string;
  tripTag: string;
  date: string;
  comment: string;
  likes: number;
  initials: string;
}

const DEFAULT_COMMENTS: BlogComment[] = [
  {
    id: "c-1",
    name: "Daniel & Sarah Mitchell",
    location: "United Kingdom • Group of 4",
    tripTag: "Everest Base Camp",
    date: "Nov 12, 2026",
    comment:
      "This guide genuinely saved our acclimatization day in Namche. Our group followed the hydration and pacing notes from this post and everyone reached Kala Patthar feeling strong.",
    likes: 18,
    initials: "DM",
  },
  {
    id: "c-2",
    name: "Priya Nair",
    location: "India • Family Group",
    tripTag: "Pokhara & Annapurna",
    date: "Oct 28, 2026",
    comment:
      "The packing advice for chilly mornings versus sunny afternoons was spot on. Best travel blog we found while planning our Nepal trip—clear, practical, and straight from local guides.",
    likes: 14,
    initials: "PN",
  },
  {
    id: "c-3",
    name: "Lukas Weber",
    location: "Germany • Solo Trekker",
    tripTag: "Manaslu Circuit",
    date: "Oct 09, 2026",
    comment:
      "Booked after reading the seasonal pass notes here. Really appreciate that Go Nepal writes honest trail updates instead of generic brochure copy.",
    likes: 11,
    initials: "LW",
  },
];

interface JournalCommentsClientProps {
  articleTitle?: string;
}

export default function JournalCommentsClient({
  articleTitle,
}: JournalCommentsClientProps) {
  const [comments, setComments] = useState<BlogComment[]>(DEFAULT_COMMENTS);
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [tripTag, setTripTag] = useState("");
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function toggleLike(id: string) {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedText = text.trim();
    if (!trimmedName || !trimmedText) return;

    const parts = trimmedName.split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : trimmedName.slice(0, 2).toUpperCase();

    const newComment: BlogComment = {
      id: `c-${Date.now()}`,
      name: trimmedName,
      location: location.trim() || "Fellow Traveler",
      tripTag: tripTag.trim() || (articleTitle ? articleTitle.slice(0, 28) : "Nepal Trail"),
      date: "Just now",
      comment: trimmedText,
      likes: 0,
      initials,
    };

    setComments((prev) => [newComment, ...prev]);
    setName("");
    setLocation("");
    setTripTag("");
    setText("");
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 3500);
  }

  return (
    <section className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0f766e]">
            Traveler Community
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e] mt-1">
            Reader Comments ({comments.length})
          </h2>
        </div>
        <span className="rounded-full bg-[#e6f4f1] px-3 py-1 text-xs font-bold text-[#115e59]">
          Group &amp; Solo Discussions
        </span>
      </div>

      {/* Existing Comments Thread */}
      <div className="divide-y divide-slate-100">
        {comments.map((c) => {
          const isLiked = likedIds.has(c.id);
          return (
            <article key={c.id} className="py-5 first:pt-1 flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f766e] to-[#0f1c2e] text-xs font-extrabold text-white shadow-xs">
                {c.initials}
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-[#0f1c2e]">{c.name}</h3>
                    <span className="text-xs text-slate-400">&bull;</span>
                    <span className="text-xs text-slate-500 font-medium">
                      {c.location}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {c.date}
                  </span>
                </div>

                <div className="inline-flex items-center rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0f766e]">
                  {c.tripTag}
                </div>

                <p className="text-sm leading-relaxed text-slate-700 pt-0.5">
                  {c.comment}
                </p>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => toggleLike(c.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      isLiked
                        ? "bg-[#0f766e] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-[#e6f4f1] hover:text-[#0f766e]"
                    }`}
                  >
                    <svg
                      className="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill={isLiked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                    </svg>
                    Helpful ({c.likes + (isLiked ? 1 : 0)})
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add Comment Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-[#f4f7f9] p-5 sm:p-6 border border-slate-200/80 space-y-4"
      >
        <div>
          <h3 className="text-base font-bold text-[#0f1c2e]">
            Share your trail tip or question
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Planning with a group or just returned from Nepal? Join the conversation.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name *"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0f1c2e] placeholder:text-slate-400 focus:border-[#0f766e] focus:outline-none"
          />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Country / Group size"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0f1c2e] placeholder:text-slate-400 focus:border-[#0f766e] focus:outline-none"
          />
          <input
            type="text"
            value={tripTag}
            onChange={(e) => setTripTag(e.target.value)}
            placeholder="Route (e.g. ABC Trek)"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0f1c2e] placeholder:text-slate-400 focus:border-[#0f766e] focus:outline-none"
          />
        </div>

        <textarea
          required
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write your comment, review, or question for our guides..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0f1c2e] placeholder:text-slate-400 focus:border-[#0f766e] focus:outline-none resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-colors cursor-pointer"
          >
            Post Comment
          </button>
          {submitted && (
            <span className="text-xs font-bold text-[#0f766e]">
              ✓ Comment added to the thread!
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
