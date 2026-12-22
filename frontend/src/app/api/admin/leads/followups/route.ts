import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";
import { leadFollowupSchema, leadFollowupToggleSchema } from "@shared/validation";

export async function GET(request: Request) {
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const leadId = searchParams.get("leadId");
  const filter = searchParams.get("filter") || "upcoming";

  const where: string[] = [];
  const params: unknown[] = [];

  if (leadId) {
    where.push("f.lead_id = ?");
    params.push(leadId);
  }
  if (auth.session.role === "counsellor") {
    where.push("(f.created_by = ? OR l.assigned_to = ?)");
    params.push(auth.session.id, auth.session.id);
  }
  if (filter === "due") {
    where.push("f.done = 0 AND f.due_at <= ?");
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    params.push(endOfToday.toISOString());
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = await db
    .prepare(
      `SELECT f.*, l.name as lead_name, l.phone as lead_phone FROM lead_followups f LEFT JOIN leads l ON f.lead_id = l.id ${whereSql} ORDER BY f.done ASC, f.due_at ASC LIMIT 100`,
    )
    .bind(...params)
    .all<{
      id: string;
      lead_id: string;
      lead_name: string | null;
      lead_phone: string | null;
      due_at: string;
      done: number;
      note: string;
      created_by: string;
      created_at: string;
    }>();

  return Response.json({
    items: (rows.results ?? []).map((r) => ({
      id: r.id,
      leadId: r.lead_id,
      leadName: r.lead_name || "Lead",
      leadPhone: r.lead_phone || "",
      dueAt: r.due_at,
      done: r.done === 1,
      note: r.note,
      createdBy: r.created_by,
      createdAt: r.created_at,
    })),
  });
}

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = leadFollowupSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid follow-up." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const now = new Date().toISOString();
  const id = `fup-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
  await db
    .prepare("INSERT INTO lead_followups (id, lead_id, due_at, done, note, created_by, created_at) VALUES (?, ?, ?, 0, ?, ?, ?)")
    .bind(id, parsed.data.leadId, parsed.data.dueAt, parsed.data.note, auth.session.id, now)
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "create",
    entity: "lead_followup",
    entityId: parsed.data.leadId,
    details: { dueAt: parsed.data.dueAt },
    ip: getClientIp(request),
  });

  return Response.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = leadFollowupToggleSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: "Invalid follow-up update." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  await db
    .prepare("UPDATE lead_followups SET done = ? WHERE id = ?")
    .bind(parsed.data.done ? 1 : 0, parsed.data.id)
    .run();

  return Response.json({ ok: true });
}
