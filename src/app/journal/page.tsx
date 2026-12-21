import { connection } from "next/server";
import type { Metadata } from "next";
import {
  getHomeReviews,
  getPublishedJournalPosts,
  getPublishedTrips,
} from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import JournalIndexClient from "@/frontend/components/journal/JournalIndexClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Traveler Blogs & Himalayan Trail Guides",
  description:
    "Read Himalayan trekking stories, acclimatization tips, real traveler reviews, and seasonal trail dispatches from Go Nepal Expedition.",
};

export default async function JournalIndexPage() {
  await connection();
  const [posts, reviews, trips] = await Promise.all([
    getPublishedJournalPosts(),
    getHomeReviews(6),
    getPublishedTrips(),
  ]);

  const recommendedRoutes = trips.slice(0, 3).map((t) => {
    const usd =
      t.priceUsd && t.priceUsd > 0
        ? t.priceUsd
        : t.price <= 15000
        ? t.price
        : Math.round(t.price / 135);
    return {
      slug: t.slug,
      name: t.name,
      image: t.image || "/assets/everest_ebc.jpg",
      days: t.days,
      regionLabel: t.region || t.area || "Nepal",
      priceUsd: usd,
    };
  });

  return (
    <PublicSubpageShell>
      <JournalIndexClient
        posts={posts}
        reviews={reviews}
        recommendedRoutes={recommendedRoutes}
      />
    </PublicSubpageShell>
  );
}
