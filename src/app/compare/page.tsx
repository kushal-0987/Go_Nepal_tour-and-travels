import { connection } from "next/server";
import type { Metadata } from "next";
import { getComparableTrips } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import TripCompareClient from "@/frontend/components/public/TripCompareClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Compare Nepal Treks & Expeditions | Go Nepal Expedition",
  description:
    "Compare up to 4 Himalayan trekking routes, expeditions, and tours side-by-side across price, daily cost, altitude, acclimatization pace, and seasons.",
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
