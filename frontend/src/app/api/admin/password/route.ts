import {
  getClientIp,
  hashPassword,
  recordAuditLog,
  requireAdminSession,
  verifyCsrf,
  verifyPassword,
} from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";
import { changeOwnPasswordSchema } from "@shared/validation";

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const session = await requireAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const raw = await request.json().catch(() => null);
  const parsed = changeOwnPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid password input." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const row = await db
    .prepare("SELECT password_hash FROM admins WHERE id = ?")
    .bind(session.id)
    .first<{ password_hash: string }>();

  if (!row || !(await verifyPassword(parsed.data.currentPassword, row.password_hash))) {
    return Response.json({ error: "Current password is incorrect." }, { status: 400 });
  }

  const nextHash = await hashPassword(parsed.data.newPassword);
  await db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").bind(nextHash, session.id).run();

  await recordAuditLog(db, {
    adminId: session.id,
    action: "change_password",
    entity: "admin_user",
    entityId: session.id,
    ip: getClientIp(request),
  });

  return Response.json({ ok: true });
}
