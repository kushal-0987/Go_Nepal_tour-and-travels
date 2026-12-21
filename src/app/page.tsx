import {
  getDestinationTaxonomy,
  getPublishedJournalPosts,
  getPublishedTrips,
  getSiteSettings,
} from "@/backend/lib/data";
import GoNepalHomeClient from "@/frontend/components/public/GoNepalHomeClient";

export default async function HomePage() {
  const [taxonomy, trips, journalPosts, settings] = await Promise.all([
    getDestinationTaxonomy(),
    getPublishedTrips(),
    getPublishedJournalPosts(),
    getSiteSettings(),
  ]);

  return (
    <GoNepalHomeClient
      dbTrips={trips}
      regions={taxonomy.regions}
      journalPosts={journalPosts}
      settings={settings}
    />
  );
}
