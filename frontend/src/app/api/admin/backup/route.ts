import { getClientIp, recordAuditLog, requireAdminRole } from "@backend/auth/admin-auth";
import { getAdminState } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";

export async function GET(request: Request) {
  const auth = await requireAdminRole(["super_admin"]);
  if (auth.error) return auth.error;

  const db = await getDb();
  const state = await getAdminState();
  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "export_backup",
    entity: "system",
    ip: getClientIp(request),
  });

  return Response.json({
    exportedAt: new Date().toISOString(),
    ...state,
  });
}
