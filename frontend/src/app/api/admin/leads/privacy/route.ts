import { z } from "zod";
import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";

const anonymizeSchema = z.object({
  olderThanMonths: z.number().int().min(1).max(120),
});

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = anonymizeSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "olderThanMonths must be between 1 and 120." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - parsed.data.olderThanMonths);
  const cutoffIso = cutoff.toISOString();

  const res = await db
    .prepare(
      "UPDATE leads SET name = 'Anonymised Lead', phone = '[anonymised]', email = '', message = '', updated_at = ? WHERE created_at < ? AND phone != '[anonymised]'",
    )
    .bind(new Date().toISOString(), cutoffIso)
    .run();

  const count = res.meta?.changes ?? 0;
  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "anonymise",
    entity: "lead",
    details: { olderThanMonths: parsed.data.olderThanMonths, count },
    ip: getClientIp(request),
  });

  return Response.json({ ok: true, count });
}
