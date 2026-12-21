import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import {
  getKailashRouteBySlug,
  getOtherKailashRoutes,
} from "@/backend/data/kailash-mansarovar";
import { getSiteSettings } from "@/backend/lib/data";
import PublicSubpageShell from "@/frontend/components/public/PublicSubpageShell";
import KailashRoutePageClient from "@/frontend/components/kailash/KailashRoutePageClient";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ routeSlug: string }>;
}): Promise<Metadata> {
  const { routeSlug } = await params;
  const route = getKailashRouteBySlug(routeSlug);
  if (!route) return { title: "Kailash Route Not Found" };

  return {
    title: `${route.code} — ${route.routeName} (${route.durationLabel}) | Kailash Mansarovar Yatra 2027`,
    description: route.shortDescription,
  };
}

export default async function KailashIndividualRoutePage({
  params,
}: {
  params: Promise<{ routeSlug: string }>;
}) {
  await connection();
  const { routeSlug } = await params;
  const route = getKailashRouteBySlug(routeSlug);
  if (!route) notFound();

  const otherRoutes = getOtherKailashRoutes(route.slug);
  const settings = await getSiteSettings();

  return (
    <PublicSubpageShell>
      <KailashRoutePageClient
        route={route}
        otherRoutes={otherRoutes}
        settings={settings}
      />
    </PublicSubpageShell>
  );
}
