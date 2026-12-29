import { Suspense } from "react";
import { requireAdmin, hasAdminPermission } from "@/backend/lib/auth/guards";
import { getAdminTaxonomyWithCounts } from "@/backend/lib/admin-taxonomy";
import AdminTaxonomyClient from "@/backend/admin/AdminTaxonomyClient";
import AdminProvinceCardsPanel from "@/backend/admin/AdminProvinceCardsPanel";
import AdminCollectionsPanel from "@/backend/admin/AdminCollectionsPanel";

async function AdminTaxonomyGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const data = await getAdminTaxonomyWithCounts();
  const canWrite = hasAdminPermission(auth.admin.role, "trips:write");

  return (
    <div className="space-y-6">
      <AdminTaxonomyClient
        admin={{
          id: auth.admin.id,
          email: auth.admin.email,
          name: auth.admin.name,
          role: auth.admin.role,
        }}
        permissions={auth.permissions}
        canWrite={canWrite}
        initialCountries={data.countries}
        initialCategories={data.categories}
        initialRegions={data.regions}
      />
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 space-y-6 pb-10">
        <AdminCollectionsPanel />
        <AdminProvinceCardsPanel />
      </div>
    </div>
  );
}

export default function AdminTaxonomyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#0f766e]">
          Loading destination taxonomy...
        </div>
      }
    >
      <AdminTaxonomyGate />
    </Suspense>
  );
}
