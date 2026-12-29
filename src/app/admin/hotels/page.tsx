import { Suspense } from "react";
import { requireAdmin, hasAdminPermission } from "@/backend/lib/auth/guards";
import { getAdminHotelDashboardData } from "@/backend/lib/hotels/queries";
import AdminHotelsClient from "@/backend/admin/AdminHotelsClient";

async function AdminHotelsGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const data = await getAdminHotelDashboardData();
  const canWrite = hasAdminPermission(auth.admin.role, "trips:write");

  return (
    <AdminHotelsClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      canWrite={canWrite}
      initialStats={data.stats}
      initialHotels={data.hotels}
      initialProviders={data.providers}
      initialEnquiries={data.enquiries}
      initialMediaItems={data.mediaItems}
    />
  );
}

export default function AdminHotelsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#0f766e]">
          Loading hotels &amp; stays manager...
        </div>
      }
    >
      <AdminHotelsGate />
    </Suspense>
  );
}
