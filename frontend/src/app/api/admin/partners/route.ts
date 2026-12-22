import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { addPartnerLead } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";
import { leadCreateSchema, leadPatchSchema } from "@shared/validation";

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = leadCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid partner data." }, { status: 400 });
  }

  const d = parsed.data;
  const partner = await addPartnerLead({
    name: d.name,
    organisation: d.organisation,
    partnerType: d.partnerType || "Educational Consultants",
    city: d.city || "Coimbatore",
    state: d.state || "Tamil Nadu",
    phone: d.phone,
    email: d.email || "partner@example.com",
    experience: d.experience,
    message: d.message,
    sourcePage: "Admin Manual Entry",
  });

  const db = await getDb();
  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "create",
    entity: "partner",
    entityId: partner.id,
    ip: getClientIp(request),
  });

  return Response.json({ ok: true, partner }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = leadPatchSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid update." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const d = parsed.data;
  const now = new Date().toISOString();
  if (d.status) {
    await db.prepare("UPDATE leads SET status = ?, updated_at = ? WHERE id = ?").bind(d.status, now, d.id).run();
  }
  if (d.notes && d.notes.trim()) {
    await db
      .prepare("INSERT INTO lead_notes (id, lead_id, admin_id, note, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(`note-${Date.now()}`, d.id, auth.session.id, d.notes.trim(), now)
      .run();
  }

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "update",
    entity: "partner",
    entityId: d.id,
    details: { status: d.status },
    ip: getClientIp(request),
  });

  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "id is required." }, { status: 400 });

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  await db.prepare("DELETE FROM leads WHERE id = ?").bind(id).run();
  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "delete",
    entity: "partner",
    entityId: id,
    ip: getClientIp(request),
  });

  return Response.json({ ok: true });
}
