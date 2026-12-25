import type { Metadata } from "next";
import { getDestinationTaxonomy, getPublishedTrips } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import DestinationsCatalogClient from "@/frontend/components/public/DestinationsCatalogClient";

export const metadata: Metadata = {
  title: "All Himalayan Trekking Packages & Regions",
  description:
    "Browse certified Sherpa-guided trekking packages across Everest, Annapurna, Manaslu, Langtang, Upper Mustang, Tibet, and Bhutan.",
};

export default async function DestinationsPage() {
  const [taxonomy, trips] = await Promise.all([
    getDestinationTaxonomy(),
    getPublishedTrips(),
  ]);

  return (
    <PublicSubpageShell>
      <DestinationsCatalogClient
        trips={trips}
        regions={taxonomy.regions}
        categories={taxonomy.categories}
      />
    </PublicSubpageShell>
  );
}
