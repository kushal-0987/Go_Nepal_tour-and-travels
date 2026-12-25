import { Suspense } from "react";
import prisma from "@/backend/lib/prisma";
import { hasAdminPermission, requireAdmin } from "@/backend/lib/auth/guards";
import AdminTripsClient from "@/backend/admin/AdminTripsClient";

async function AdminTripsGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWrite = hasAdminPermission(auth.admin.role, "trips:write");

  const [trips, countries, categories, regions, provinces] = await Promise.all([
    prisma.trip.findMany({
      orderBy: [
        { isFeatured: "desc" },
        { featuredOrder: "asc" },
        { createdAt: "desc" },
      ],
      select: {
        id: true,
        slug: true,
        name: true,
        country: true,
        categories: true,
        region: true,
        area: true,
        image: true,
        days: true,
        durationNights: true,
        maxAltitude: true,
        difficulty: true,
        price: true,
        priceConfirmed: true,
        groupMax: true,
        isPublished: true,
        isFeatured: true,
        isTopTrek: true,
        featuredOrder: true,
        workflowStage: true,
        sourceStatus: true,
        catalogueCode: true,
        packageType: true,
        primaryProvince: {
          select: { slug: true, shortLabel: true, officialName: true },
        },
        provinces: {
          orderBy: { sortOrder: "asc" },
          select: {
            relationType: true,
            province: { select: { slug: true, shortLabel: true } },
          },
        },
        updatedAt: true,
        _count: {
          select: {
            itinerary: true,
            departures: true,
            bookings: true,
            faqs: true,
            reviews: true,
            routeStops: true,
          },
        },
      },
    }),
    prisma.destinationCountry.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, slug: true, name: true, isActive: true },
    }),
    prisma.tripCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        groupByRegion: true,
        isActive: true,
      },
    }),
    prisma.destinationRegion.findMany({
      orderBy: [{ countrySlug: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        countrySlug: true,
        isActive: true,
      },
    }),
    prisma.province.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, shortLabel: true, officialName: true },
    }),
  ]);

  return (
    <AdminTripsClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      canWrite={canWrite}
      initialTrips={trips.map((t) => ({
        ...t,
        isTopTrek: Boolean(t.isTopTrek),
        updatedAt: t.updatedAt.toISOString(),
      }))}
      countries={countries}
      categories={categories}
      regions={regions}
      provinces={provinces}
    />
  );
}

export default function AdminTripsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#0f766e]">
          Loading trips catalog...
        </div>
      }
    >
      <AdminTripsGate />
    </Suspense>
  );
}
