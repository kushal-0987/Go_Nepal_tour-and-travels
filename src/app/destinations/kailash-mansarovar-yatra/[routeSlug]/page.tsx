import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import {
  getKailashRouteBySlug,
  getOtherKailashRoutes,
} from "@/backend/data/kailash-mansarovar";
import { getSiteSettings } from "@/backend/lib/data";
import { prisma } from "@/backend/lib/prisma";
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

  // Merge any admin-uploaded itinerary day photos from PostgreSQL
  let hydratedRoute = route;
  try {
    const dbTrip = await prisma.trip.findUnique({
      where: { slug: route.slug },
      include: {
        itinerary: {
          orderBy: { dayOrder: "asc" },
          select: { dayOrder: true, image: true },
        },
      },
    });
    if (dbTrip && dbTrip.itinerary.length > 0) {
      const imageByIdx = new Map<number, string>();
      dbTrip.itinerary.forEach((d, idx) => {
        if (d.image && d.image.trim()) {
          imageByIdx.set(idx, d.image.trim());
        }
      });
      hydratedRoute = {
        ...route,
        itinerary: route.itinerary.map((day, idx) => ({
          ...day,
          image: imageByIdx.get(idx) ?? day.image ?? null,
        })),
      };
    }
  } catch {
    // Keep static Kailash route data cleanly if DB lookup fails
  }

  return (
    <PublicSubpageShell>
      <KailashRoutePageClient
        route={hydratedRoute}
        otherRoutes={otherRoutes}
        settings={settings}
      />
    </PublicSubpageShell>
  );
}
