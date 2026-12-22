import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";
import { bulkLeadSchema } from "@shared/validation";

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = bulkLeadSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid bulk request." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const { ids, action, status, assignedTo } = parsed.data;
  const now = new Date().toISOString();
  const placeholders = ids.map(() => "?").join(",");

  if (action === "delete") {
    await db.prepare(`DELETE FROM leads WHERE id IN (${placeholders})`).bind(...ids).run();
  } else if (action === "status" && status) {
    await db
      .prepare(`UPDATE leads SET status = ?, updated_at = ? WHERE id IN (${placeholders})`)
      .bind(status, now, ...ids)
      .run();
  } else if (action === "assign") {
    await db
      .prepare(`UPDATE leads SET assigned_to = ?, updated_at = ? WHERE id IN (${placeholders})`)
      .bind(assignedTo ?? "", now, ...ids)
      .run();
  }

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: `bulk_${action}`,
    entity: "lead",
    details: { count: ids.length, status, assignedTo },
    ip: getClientIp(request),
  });

  return Response.json({ ok: true, count: ids.length });
}
