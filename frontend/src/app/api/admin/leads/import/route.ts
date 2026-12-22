import { z } from "zod";
import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { addEnquiryLead } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";

const importSchema = z.object({
  rows: z.array(z.record(z.string(), z.string())).min(1).max(500),
});

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = importSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "Provide 1–500 CSV rows." }, { status: 400 });
  }

  let imported = 0;
  const errors: string[] = [];

  for (let i = 0; i < parsed.data.rows.length; i += 1) {
    const r = parsed.data.rows[i];
    const name = (r.name || r.Name || "").trim();
    const phone = (r.phone || r.Phone || "").trim();
    if (name.length < 2 || phone.replace(/\D/g, "").length < 7) {
      errors.push(`Row ${i + 1}: missing valid name or phone`);
      continue;
    }
    await addEnquiryLead({
      name,
      phone,
      email: (r.email || r.Email || "").trim(),
      course: (r.course || r.Course || "").trim(),
      college: (r.college || r.College || "").trim(),
      state: (r.state || r.State || "").trim(),
      marks: (r.marks || r.Marks || "").trim(),
      message: (r.message || r.Message || "").trim(),
      sourcePage: "CSV Import",
      consent: true,
    });
    imported += 1;
  }

  const db = await getDb();
  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "import",
    entity: "lead",
    details: { imported, errorCount: errors.length },
    ip: getClientIp(request),
  });

  return Response.json({ ok: true, imported, errors });
}
