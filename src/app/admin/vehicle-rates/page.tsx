import { Suspense } from "react";
import { requireAdmin } from "@/backend/lib/auth/guards";
import { serializeAdminRatePayload } from "@/app/api/admin/vehicle-rates/route";
import AdminVehicleRatesClient from "@/backend/admin/AdminVehicleRatesClient";

async function AdminVehicleRatesGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWrite = auth.permissions.includes("trips:write");
  const initialData = await serializeAdminRatePayload();

  return (
    <AdminVehicleRatesClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialData={initialData}
      canWrite={canWrite}
    />
  );
}

export default function AdminVehicleRatesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#0f766e]">
          Loading Vehicle Route &amp; Fare Manager...
        </div>
      }
    >
      <AdminVehicleRatesGate />
    </Suspense>
  );
}
