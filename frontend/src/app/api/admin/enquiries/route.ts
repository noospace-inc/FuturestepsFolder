import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { addEnquiryLead } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";
import { leadCreateSchema, leadPatchSchema } from "@shared/validation";

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = leadCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid enquiry data." }, { status: 400 });
  }

  const d = parsed.data;
  const entry = await addEnquiryLead({
    name: d.name,
    phone: d.phone,
    email: d.email,
    course: d.course,
    college: d.college,
    city: d.city,
    state: d.state,
    marks: d.marks,
    message: d.message,
    sourcePage: "Admin Manual Entry",
    consent: d.consent,
  });

  const db = await getDb();
  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "create",
    entity: "lead",
    entityId: entry.id,
    ip: getClientIp(request),
  });

  return Response.json({ ok: true, enquiry: entry }, { status: 201 });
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
  const sets: string[] = ["updated_at = ?"];
  const params: unknown[] = [now];

  if (d.status) {
    sets.push("status = ?");
    params.push(d.status);
  }
  if (d.lostReason !== undefined) {
    sets.push("lost_reason = ?");
    params.push(d.lostReason);
  }
  if (d.assignedTo !== undefined) {
    sets.push("assigned_to = ?");
    params.push(d.assignedTo);
  }
  if (d.priority) {
    sets.push("priority = ?");
    params.push(d.priority);
  }
  if (d.tags) {
    sets.push("tags = ?");
    params.push(JSON.stringify(d.tags));
  }

  params.push(d.id);
  await db.prepare(`UPDATE leads SET ${sets.join(", ")} WHERE id = ?`).bind(...params).run();

  if (d.notes && d.notes.trim()) {
    await db
      .prepare("INSERT INTO lead_notes (id, lead_id, admin_id, note, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(`note-${Date.now()}`, d.id, auth.session.id, d.notes.trim(), now)
      .run();
  }

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "update",
    entity: "lead",
    entityId: d.id,
    details: { status: d.status, assignedTo: d.assignedTo, priority: d.priority },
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
    entity: "lead",
    entityId: id,
    ip: getClientIp(request),
  });

  return Response.json({ ok: true });
}
