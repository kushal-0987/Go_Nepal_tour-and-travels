import { connection } from "next/server";
import type { Metadata } from "next";
import { getSiteSettings } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import VehicleRentalCatalogClient from "@/frontend/components/vehicles/VehicleRentalCatalogClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Vehicle Rental in Nepal | 4WD Jeeps, SUVs, Hiace & Coaches — Go Nepal Expedition",
  description:
    "Explore Nepal with comfortable and reliable chauffeur-driven transportation. Rent 4WD Scorpio Jeeps, Land Cruiser Prados, Sedans, Hiace vans, Coaster minibuses, and Tourist Buses.",
};

export default async function VehicleRentalPage() {
  await connection();
  const settings = await getSiteSettings();

  return (
    <PublicSubpageShell>
      <VehicleRentalCatalogClient settings={settings} />
    </PublicSubpageShell>
  );
}
