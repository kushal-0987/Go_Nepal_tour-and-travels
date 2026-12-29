import {
  getDestinationTaxonomy,
  getPublishedJournalPosts,
  getPublishedTrips,
  getSiteSettings,
} from "@/backend/lib/data";
import { getProvincesDiscoveryPayload } from "@/backend/lib/provinces";
import { getPopularDiscoveryData } from "@/backend/lib/popular";
import { getNavCollections } from "@/backend/lib/collections";
import { getHotelNavData } from "@/backend/lib/hotels/queries";
import GoNepalHomeClient from "@/frontend/components/public/GoNepalHomeClient";

export default async function HomePage() {
  const [taxonomy, trips, journalPosts, settings, provinces, popular, collections, hotelNav] =
    await Promise.all([
      getDestinationTaxonomy(),
      getPublishedTrips(),
      getPublishedJournalPosts(),
      getSiteSettings(),
      getProvincesDiscoveryPayload(),
      getPopularDiscoveryData(),
      getNavCollections(),
      getHotelNavData(),
    ]);

  return (
    <GoNepalHomeClient
      dbTrips={trips}
      regions={taxonomy.regions}
      journalPosts={journalPosts}
      settings={settings}
      provinces={provinces}
      popular={popular}
      collections={collections}
      hotelNav={hotelNav}
    />
  );
}
