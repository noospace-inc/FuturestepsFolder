import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_CSRF_COOKIE,
  bootstrapSuperAdminIfNeeded,
  checkLoginRateLimit,
  clearLoginAttempts,
  createAdminSessionToken,
  getClientIp,
  recordAuditLog,
  recordFailedLogin,
  verifyPassword,
  type AdminRole,
} from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";
import { loginSchema } from "@shared/validation";

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid credentials format." }, { status: 400 });
  }

  const { username, password } = parsed.data;
  const ip = getClientIp(request);
  const db = await getDb();

  if (!db) {
    return Response.json({ error: "Database binding (DB) is unavailable." }, { status: 503 });
  }

  await bootstrapSuperAdminIfNeeded(db);

  const rateKey = `login:${ip}:${username.toLowerCase()}`;
  const rate = await checkLoginRateLimit(db, rateKey);
  if (!rate.allowed) {
    await recordAuditLog(db, {
      adminId: username,
      action: "login_locked",
      entity: "admin",
      details: { retryAfterSec: rate.retryAfterSec },
      ip,
    });
    return Response.json(
      { error: `Too many failed login attempts. Try again in ${Math.ceil(rate.retryAfterSec / 60)} minute(s).` },
      { status: 429 },
    );
  }

  const adminRow = await db
    .prepare("SELECT id, username, password_hash, role, name, active FROM admins WHERE username = ?")
    .bind(username)
    .first<{
      id: string;
      username: string;
      password_hash: string;
      role: AdminRole;
      name: string;
      active: number;
    }>();

  const valid = adminRow && adminRow.active === 1 ? await verifyPassword(password, adminRow.password_hash) : false;

  if (!valid || !adminRow) {
    const attempts = await recordFailedLogin(db, rateKey);
    await recordAuditLog(db, {
      adminId: username,
      action: "login_failed",
      entity: "admin",
      details: { attempts },
      ip,
    });
    return Response.json({ error: "Invalid username or password." }, { status: 401 });
  }

  await clearLoginAttempts(db, rateKey);
  await db
    .prepare("UPDATE admins SET last_login_at = ? WHERE id = ?")
    .bind(new Date().toISOString(), adminRow.id)
    .run();

  const session = {
    id: adminRow.id,
    username: adminRow.username,
    name: adminRow.name,
    role: adminRow.role,
  };
  const token = await createAdminSessionToken(session);
  const csrfToken = crypto.randomUUID().replace(/-/g, "");
  const isProd = process.env.NODE_ENV === "production";

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    secure: isProd,
    maxAge: 12 * 60 * 60,
  });
  cookieStore.set(ADMIN_CSRF_COOKIE, csrfToken, {
    httpOnly: false,
    sameSite: "strict",
    path: "/",
    secure: isProd,
    maxAge: 12 * 60 * 60,
  });

  await recordAuditLog(db, {
    adminId: adminRow.id,
    action: "login",
    entity: "admin",
    entityId: adminRow.id,
    ip,
  });

  return Response.json({ ok: true, username: adminRow.username, role: adminRow.role, name: adminRow.name });
}
