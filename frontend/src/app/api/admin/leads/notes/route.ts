import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";
import { leadNoteSchema } from "@shared/validation";

export async function GET(request: Request) {
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const leadId = searchParams.get("leadId");
  if (!leadId) return Response.json({ error: "leadId is required." }, { status: 400 });

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const rows = await db
    .prepare(
      "SELECT n.*, a.name as admin_name FROM lead_notes n LEFT JOIN admins a ON n.admin_id = a.id WHERE n.lead_id = ? ORDER BY n.created_at DESC",
    )
    .bind(leadId)
    .all<{ id: string; lead_id: string; admin_id: string; admin_name: string | null; note: string; created_at: string }>();

  return Response.json({
    items: (rows.results ?? []).map((r) => ({
      id: r.id,
      leadId: r.lead_id,
      adminId: r.admin_id,
      adminName: r.admin_name || r.admin_id,
      note: r.note,
      createdAt: r.created_at,
    })),
  });
}

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = leadNoteSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid note." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const now = new Date().toISOString();
  const id = `note-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
  await db
    .prepare("INSERT INTO lead_notes (id, lead_id, admin_id, note, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(id, parsed.data.leadId, auth.session.id, parsed.data.note, now)
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "create",
    entity: "lead_note",
    entityId: parsed.data.leadId,
    ip: getClientIp(request),
  });

  return Response.json({ ok: true, id }, { status: 201 });
}
