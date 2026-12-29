import { connection } from "next/server";
import type { Metadata } from "next";
import { getComparableTrips } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import TripCompareClient from "@/frontend/components/public/TripCompareClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Compare Tours & Treks | Go Nepal",
  description:
    "Compare popular tours, pilgrimages, wildlife safaris, and Himalayan trekking routes side-by-side across duration, altitude, daily cost, pacing, and best seasons.",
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
