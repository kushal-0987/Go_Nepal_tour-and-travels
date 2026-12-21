import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import {
  getRelatedVehicles,
  getVehicleBySlug,
} from "@/backend/data/vehicles";
import { getSiteSettings } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import VehicleDetailClient from "@/frontend/components/vehicles/VehicleDetailClient";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ vehicleSlug: string }>;
}): Promise<Metadata> {
  const { vehicleSlug } = await params;
  const vehicle = getVehicleBySlug(vehicleSlug);
  if (!vehicle) return { title: "Vehicle Not Found" };
  return {
    title: `${vehicle.name} Rental in Nepal | Go Nepal Expedition`,
    description: vehicle.tagline,
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ vehicleSlug: string }>;
}) {
  await connection();
  const { vehicleSlug } = await params;
  const vehicle = getVehicleBySlug(vehicleSlug);
  if (!vehicle) notFound();

  const related = getRelatedVehicles(vehicle.slug);
  const settings = await getSiteSettings();

  return (
    <PublicSubpageShell>
      <VehicleDetailClient
        vehicle={vehicle}
        related={related}
        settings={settings}
      />
    </PublicSubpageShell>
  );
}
