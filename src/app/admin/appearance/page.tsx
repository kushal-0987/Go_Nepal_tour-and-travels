import { Suspense } from "react";
import { requireAdmin } from "@/backend/lib/auth/guards";
import {
  DEFAULT_APPEARANCE_CONFIG,
  readAppearanceConfig,
} from "@/backend/lib/appearance-store";
import AdminAppearanceClient from "@/backend/admin/AdminAppearanceClient";

async function AdminAppearanceGate() {
  const auth = await requireAdmin({ permission: "settings:write" });
  const initialConfig = await readAppearanceConfig();
  return (
    <AdminAppearanceClient
      admin={{
        id: auth.admin.id,
        name: auth.admin.name,
        email: auth.admin.email,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialConfig={initialConfig}
      defaultConfig={DEFAULT_APPEARANCE_CONFIG}
    />
  );
}

export default function AdminAppearancePage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading Theme &amp; Navbar Manager...
        </div>
      }
    >
      <AdminAppearanceGate />
    </Suspense>
  );
}
