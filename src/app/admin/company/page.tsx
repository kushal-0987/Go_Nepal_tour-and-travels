import { Suspense } from "react";
import { requireAdmin } from "@/backend/lib/auth/guards";
import { getSiteSettingsDirect } from "@/backend/lib/data";
import AdminCompanyClient from "@/backend/admin/AdminCompanyClient";

async function AdminCompanyGate() {
  const auth = await requireAdmin({ permission: "seo:write" });
  const settings = await getSiteSettingsDirect();

  return (
    <AdminCompanyClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialSettings={settings}
    />
  );
}

export default function AdminCompanyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#0f766e]">
          Loading Company &amp; Social Settings...
        </div>
      }
    >
      <AdminCompanyGate />
    </Suspense>
  );
}
