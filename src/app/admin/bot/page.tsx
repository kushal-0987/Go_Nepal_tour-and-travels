import { Suspense } from "react";
import { hasAdminPermission, requireAdmin } from "@/backend/lib/auth/guards";
import { resolveBotApiKey } from "@/backend/lib/trip-import/botKeysStore";
import AdminBotStudioClient from "@/backend/admin/AdminBotStudioClient";

async function AdminBotGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWriteTrips = hasAdminPermission(auth.admin.role, "trips:write");
  const canWriteJournal = hasAdminPermission(auth.admin.role, "journal:write");

  return (
    <AdminBotStudioClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      canWriteTrips={canWriteTrips}
      canWriteJournal={canWriteJournal}
      hasGeminiKey={Boolean(resolveBotApiKey("GEMINI_API_KEY"))}
      hasOpenAiFallback={Boolean(resolveBotApiKey("OPENAI_API_KEY"))}
    />
  );
}

export default function AdminBotPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f6f2] flex items-center justify-center font-mono text-sm text-[#f7841e]">
          Loading KUSHAL&apos;S BOT Studio...
        </div>
      }
    >
      <AdminBotGate />
    </Suspense>
  );
}
