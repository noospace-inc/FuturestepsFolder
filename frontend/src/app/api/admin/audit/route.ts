import { requireAdminRole } from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";

export async function GET() {
  const auth = await requireAdminRole(["super_admin"]);
  if (auth.error) return auth.error;

  const db = await getDb();
  if (!db) return Response.json({ items: [] });

  const rows = await db
    .prepare("SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 150")
    .all<{
      id: string;
      admin_id: string;
      action: string;
      entity: string;
      entity_id: string;
      details: string;
      ip: string;
      created_at: string;
    }>();

  return Response.json({ items: rows.results ?? [] });
}
