import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_CSRF_COOKIE,
  getAdminSession,
  getClientIp,
  recordAuditLog,
  verifyCsrf,
} from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) {
    return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  }
  const session = await getAdminSession();
  const db = await getDb();
  if (session && db) {
    await recordAuditLog(db, {
      adminId: session.id,
      action: "logout",
      entity: "admin",
      entityId: session.id,
      ip: getClientIp(request),
    });
  }
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  cookieStore.delete(ADMIN_CSRF_COOKIE);
  return Response.json({ ok: true });
}
