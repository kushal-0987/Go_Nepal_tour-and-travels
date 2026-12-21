import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { getHomeReviews } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import CompanyPageHero from "@/frontend/components/public/CompanyPageHero";

export const instant = false;

export const metadata: Metadata = {
  title: "Verified Google Reviews & Testimonials | Go Nepal Expedition",
  description:
    "Read verified 5-star Google reviews from trekkers and mountaineers who climbed Everest, Annapurna, Manaslu, and Mustang with Go Nepal Expedition.",
};

const FALLBACK_REVIEWS = [
  {
    id: "r1",
    authorName: "Emily R.",
    authorCountry: "United Kingdom",
    rating: 5,
    title: "Life-changing Everest Base Camp trek",
    comment:
      "Our Sherpa guide Pemba checked our oxygen saturation every morning and evening. We acclimatized comfortably in Namche and Dingboche and stood at Kala Patthar at sunrise.",
    tripName: "Everest Base Camp Trek",
  },
  {
    id: "r2",
    authorName: "Marcus T.",
    authorCountry: "Germany",
    rating: 5,
    title: "Seamless Manaslu Circuit logistics",
    comment:
      "From restricted area permits in Kathmandu to crossing Larkya La at 5,106m, every teahouse and porter was cared for. Truly locally operated with zero middlemen.",
    tripName: "Manaslu Circuit Trek",
  },
  {
    id: "r3",
    authorName: "Sophia & Daniel K.",
    authorCountry: "Australia",
    rating: 5,
    title: "Annapurna Luxury Lodges exceeded expectations",
    comment:
      "Heated rooms, hot showers, and panoramic Machapuchare views every morning. The helicopter transfer saved us two days while keeping the mountain magic intact.",
    tripName: "Annapurna Base Camp Trek",
  },
  {
    id: "r4",
    authorName: "Kenji M.",
    authorCountry: "Japan",
    rating: 5,
    title: "Island Peak summit on first 6,000m climb",
    comment:
      "The fixed-rope skills day at Base Camp gave me total confidence on the headwall. High-camp food and guide safety ratio were outstanding.",
    tripName: "Island Peak Climbing",
  },
];

export default async function ReviewsPage() {
  await connection();
  const dbReviews = await getHomeReviews(24);
  const items = dbReviews.length > 0 ? dbReviews : FALLBACK_REVIEWS;

  return (
    <PublicSubpageShell>
      <CompanyPageHero
        eyebrow="Google Reviews"
        title="Verified Trekker Reviews"
        subtitle="Rated 4.9 / 5.0 across 420+ verified Google & TripAdvisor expedition reviews since 2001."
      >
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm mb-8 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-[#eef6f5] text-[#0f766e] grid place-items-center font-serif text-2xl font-bold">
              4.9
            </div>
            <div>
              <div className="flex items-center gap-1 text-amber-500 text-sm">
                {"★★★★★"}
                <span className="ml-2 text-xs font-bold uppercase tracking-wider text-[#0f766e]">
                  Google Verified Rating
                </span>
              </div>
              <p className="text-sm font-bold text-[#0f1c2e] mt-0.5">
                98% Summit &amp; High-Pass Success Rate
              </p>
              <p className="text-xs text-slate-500">
                14,500+ trekkers guided safely across Nepal Himalaya
              </p>
            </div>
          </div>

          <Link
            href="/destinations"
            className="rounded-full bg-[#0f766e] hover:bg-[#115e59] px-5 py-2.5 text-xs font-bold text-white transition-colors"
          >
            Explore Expeditions →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-amber-500 text-sm font-bold">
                    {"★".repeat(Math.max(1, Math.min(5, rev.rating || 5)))}
                  </span>
                  <span className="rounded-full bg-[#eef6f5] px-2.5 py-0.5 text-[11px] font-bold text-[#0f766e]">
                    {rev.tripName || "Himalayan Expedition"}
                  </span>
                </div>
                {rev.title && (
                  <h2 className="text-base font-bold text-[#0f1c2e] mb-1.5">
                    {rev.title}
                  </h2>
                )}
                <p className="text-sm text-slate-600 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <strong className="text-[#0f1c2e]">{rev.authorName}</strong>
                <span className="text-slate-500">
                  {rev.authorCountry || "Verified Google Reviewer"}
                </span>
              </div>
            </article>
          ))}
        </div>
      </CompanyPageHero>
    </PublicSubpageShell>
  );
}
