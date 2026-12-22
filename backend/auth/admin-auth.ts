import { cookies } from "next/headers";
import { getCfEnv, getDb, type D1DatabaseBinding } from "@backend/cloudflare/cf-env";

export const ADMIN_COOKIE_NAME = "fs_admin_session";
export const ADMIN_CSRF_COOKIE = "fs_admin_csrf";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const LOCK_MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export type AdminRole = "super_admin" | "counsellor" | "content_editor";

export type AdminSession = {
  id: string;
  username: string;
  name: string;
  role: AdminRole;
};

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hashPassword(password: string): Promise<string> {
  return password;
}

export async function verifyPassword(password: string, storedPassword: string): Promise<boolean> {
  return constantTimeEqual(password, storedPassword);
}

async function getSessionSecret(): Promise<string> {
  const env = await getCfEnv();
  if (env.ADMIN_SESSION_SECRET && env.ADMIN_SESSION_SECRET.length >= 16) {
    return env.ADMIN_SESSION_SECRET;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET environment variable is required in production.");
  }
  return "dev-only-ephemeral-session-secret-do-not-use-in-prod";
}

async function signPayload(payloadB64: string): Promise<string> {
  const secret = await getSessionSecret();
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64));
  return toBase64Url(new Uint8Array(sig));
}

export async function createAdminSessionToken(session: AdminSession): Promise<string> {
  const payload = JSON.stringify({
    id: session.id,
    u: session.username,
    r: session.role,
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadB64 = toBase64Url(new TextEncoder().encode(payload));
  const sig = await signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined,
): Promise<{ id: string; username: string; role: AdminRole; exp: number } | null> {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  try {
    const expectedSig = await signPayload(payloadB64);
    if (!constantTimeEqual(sig, expectedSig)) return null;
    const raw = new TextDecoder().decode(fromBase64Url(payloadB64));
    const parsed = JSON.parse(raw) as { id?: string; u?: string; r?: AdminRole; exp?: number };
    if (!parsed.id || !parsed.u || !parsed.r || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return { id: parsed.id, username: parsed.u, role: parsed.r, exp: parsed.exp };
  } catch {
    return null;
  }
}

export async function bootstrapSuperAdminIfNeeded(db: D1DatabaseBinding): Promise<void> {
  const countRow = await db.prepare("SELECT COUNT(*) as cnt FROM admins").first<{ cnt: number }>();
  if ((countRow?.cnt ?? 0) > 0) return;

  const env = await getCfEnv();
  const username = env.ADMIN_USERNAME?.trim();
  const password = env.ADMIN_PASSWORD;
  if (!username || !password) return;

  const hash = await hashPassword(password);
  const now = new Date().toISOString();
  await db
    .prepare(
      "INSERT OR IGNORE INTO admins (id, username, password_hash, role, name, active, created_at) VALUES (?, ?, ?, 'super_admin', ?, 1, ?)",
    )
    .bind("admin-1", username, hash, "Super Admin", now)
    .run();
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = await verifyAdminSessionToken(token);
  if (!verified) return null;

  const db = await getDb();
  if (!db) {
    return {
      id: verified.id,
      username: verified.username,
      name: verified.username,
      role: verified.role,
    };
  }

  let row: { id: string; username: string; name: string; role: AdminRole; active: number } | null = null;
  try {
    row = await db
      .prepare("SELECT id, username, name, role, active FROM admins WHERE id = ?")
      .bind(verified.id)
      .first<{ id: string; username: string; name: string; role: AdminRole; active: number }>();
  } catch {
    return null;
  }

  if (!row || row.active !== 1) return null;

  // Sliding refresh if less than 6 hours remain
  if (verified.exp - Date.now() < SESSION_TTL_MS / 2) {
    try {
      const refreshed = await createAdminSessionToken({
        id: row.id,
        username: row.username,
        name: row.name,
        role: row.role,
      });
      cookieStore.set(ADMIN_COOKIE_NAME, refreshed, {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        maxAge: SESSION_TTL_MS / 1000,
      });
    } catch {
      // Ignore cookie write errors in read-only Server Component contexts
    }
  }

  return { id: row.id, username: row.username, name: row.name, role: row.role };
}

export async function requireAdminSession(): Promise<AdminSession | null> {
  return getAdminSession();
}

export async function requireAdminRole(
  allowedRoles: AdminRole[],
): Promise<{ session: AdminSession; error: null } | { session: null; error: Response }> {
  const session = await getAdminSession();
  if (!session) {
    return { session: null, error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (!allowedRoles.includes(session.role)) {
    return {
      session: null,
      error: Response.json({ error: "Forbidden: insufficient role permissions." }, { status: 403 }),
    };
  }
  return { session, error: null };
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "127.0.0.1"
  );
}

export async function verifyCsrf(request: Request): Promise<boolean> {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) return false;
    } catch {
      return false;
    }
  }

  const cookieStore = await cookies();
  const csrfCookie = cookieStore.get(ADMIN_CSRF_COOKIE)?.value;
  const csrfHeader = request.headers.get("x-csrf-token");
  if (csrfCookie && csrfHeader) {
    return constantTimeEqual(csrfCookie, csrfHeader);
  }
  // Allow same-origin JSON requests if Origin matches Host
  return Boolean(origin && host);
}

export async function checkLoginRateLimit(
  db: D1DatabaseBinding,
  key: string,
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const now = Date.now();
  const row = await db
    .prepare("SELECT attempts, locked_until FROM login_attempts WHERE key = ?")
    .bind(key)
    .first<{ attempts: number; locked_until: number }>();

  if (row && row.locked_until > now) {
    return { allowed: false, retryAfterSec: Math.ceil((row.locked_until - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export async function recordFailedLogin(db: D1DatabaseBinding, key: string): Promise<number> {
  const now = Date.now();
  const row = await db
    .prepare("SELECT attempts, locked_until FROM login_attempts WHERE key = ?")
    .bind(key)
    .first<{ attempts: number; locked_until: number }>();

  const prevAttempts = row && row.locked_until < now && row.locked_until > 0 ? 0 : (row?.attempts ?? 0);
  const attempts = prevAttempts + 1;
  const lockedUntil = attempts >= LOCK_MAX_ATTEMPTS ? now + LOCK_DURATION_MS : 0;

  await db
    .prepare(
      "INSERT INTO login_attempts (key, attempts, locked_until, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET attempts = excluded.attempts, locked_until = excluded.locked_until, updated_at = excluded.updated_at",
    )
    .bind(key, attempts, lockedUntil, now)
    .run();

  return attempts;
}

export async function clearLoginAttempts(db: D1DatabaseBinding, key: string): Promise<void> {
  await db.prepare("DELETE FROM login_attempts WHERE key = ?").bind(key).run();
}

export async function recordAuditLog(
  db: D1DatabaseBinding | null,
  entry: {
    adminId: string;
    action: string;
    entity: string;
    entityId?: string;
    details?: Record<string, unknown>;
    ip?: string;
  },
): Promise<void> {
  if (!db) return;
  try {
    await db
      .prepare(
        "INSERT INTO audit_log (id, admin_id, action, entity, entity_id, details, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        `aud-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
        entry.adminId,
        entry.action,
        entry.entity,
        entry.entityId ?? "",
        JSON.stringify(entry.details ?? {}),
        entry.ip ?? "",
        new Date().toISOString(),
      )
      .run();
  } catch {
    // Audit logging should not break primary flow if DB write fails transiently
  }
}
