import { connection } from "next/server";
import type { Metadata } from "next";
import { getComparableTrips } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import TripCompareClient from "@/frontend/components/public/TripCompareClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Compare Tours & Treks Side-by-Side",
  description:
    "Compare popular Nepal tours, pilgrimages, wildlife safaris, and Himalayan trekking routes side-by-side across duration, altitude, daily cost, pacing, and best seasons.",
  keywords: [
    "compare Nepal treks",
    "compare Nepal tours",
    "Everest vs Annapurna",
    "Chitwan vs Bardiya",
    "Nepal travel planner",
  ],
  alternates: { canonical: "https://gonepaltravels.com/compare" },
  openGraph: {
    type: "website",
    title: "Compare Tours & Treks Side-by-Side | Go Nepal",
    description:
      "Compare popular Nepal tours, pilgrimages, wildlife safaris, and Himalayan trekking routes side-by-side.",
    url: "https://gonepaltravels.com/compare",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compare Tours & Treks Side-by-Side | Go Nepal",
    description:
      "Compare popular Nepal tours, pilgrimages, wildlife safaris, and Himalayan trekking routes side-by-side.",
  },
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ trips?: string }>;
}) {
  await connection();
  const { trips: tripsParam } = await searchParams;
  const allTrips = await getComparableTrips();
  const initialSlugs = tripsParam
    ? tripsParam
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <PublicSubpageShell>
      <TripCompareClient trips={allTrips} initialSlugs={initialSlugs} />
    </PublicSubpageShell>
  );
}
