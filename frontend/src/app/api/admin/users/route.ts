import {
  getClientIp,
  hashPassword,
  recordAuditLog,
  requireAdminRole,
  verifyCsrf,
} from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";
import { adminUserCreateSchema, adminUserPatchSchema } from "@shared/validation";

export async function GET() {
  const auth = await requireAdminRole(["super_admin"]);
  if (auth.error) return auth.error;

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const rows = await db
    .prepare("SELECT id, username, role, name, active, created_at, last_login_at FROM admins ORDER BY created_at ASC")
    .all<{
      id: string;
      username: string;
      role: string;
      name: string;
      active: number;
      created_at: string;
      last_login_at: string | null;
    }>();

  return Response.json({
    items: (rows.results ?? []).map((u) => ({
      ...u,
      active: u.active === 1,
    })),
  });
}

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = adminUserCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid user data." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const d = parsed.data;
  const dup = await db.prepare("SELECT id FROM admins WHERE username = ?").bind(d.username).first();
  if (dup) return Response.json({ error: "Username already exists." }, { status: 409 });

  const id = `adm-${Date.now()}-${crypto.randomUUID().slice(0, 5)}`;
  const hash = await hashPassword(d.password);
  const now = new Date().toISOString();

  await db
    .prepare("INSERT INTO admins (id, username, password_hash, role, name, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)")
    .bind(id, d.username, hash, d.role, d.name, now)
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "create",
    entity: "admin_user",
    entityId: id,
    details: { username: d.username, role: d.role },
    ip: getClientIp(request),
  });

  return Response.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = adminUserPatchSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid user update." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const d = parsed.data;
  const sets: string[] = [];
  const params: unknown[] = [];

  if (d.role) {
    sets.push("role = ?");
    params.push(d.role);
  }
  if (d.active !== undefined) {
    if (d.id === auth.session.id && !d.active) {
      return Response.json({ error: "You cannot deactivate your own account." }, { status: 400 });
    }
    sets.push("active = ?");
    params.push(d.active ? 1 : 0);
  }
  if (d.name) {
    sets.push("name = ?");
    params.push(d.name);
  }
  if (d.newPassword) {
    sets.push("password_hash = ?");
    params.push(await hashPassword(d.newPassword));
  }

  if (!sets.length) return Response.json({ ok: true });
  params.push(d.id);
  await db.prepare(`UPDATE admins SET ${sets.join(", ")} WHERE id = ?`).bind(...params).run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "update",
    entity: "admin_user",
    entityId: d.id,
    details: { role: d.role, active: d.active, passwordReset: Boolean(d.newPassword) },
    ip: getClientIp(request),
  });

  return Response.json({ ok: true });
}
