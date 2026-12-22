import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { mapLeadRow } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";
import { leadPatchSchema } from "@shared/validation";

export async function GET(request: Request) {
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "all";
  const status = searchParams.get("status") || "All";
  const course = searchParams.get("course") || "All";
  const priority = searchParams.get("priority") || "All";
  const counsellor = searchParams.get("counsellor") || "All";
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const sort = searchParams.get("sort") === "created_asc" ? "created_at ASC" : "created_at DESC";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(200, Math.max(10, Number(searchParams.get("pageSize") || 25)));

  const where: string[] = [];
  const params: unknown[] = [];

  if (type === "student" || type === "partner") {
    where.push("type = ?");
    params.push(type);
  }
  if (status !== "All") {
    where.push("status = ?");
    params.push(status);
  }
  if (course !== "All") {
    where.push("LOWER(course) LIKE ?");
    params.push(`%${course.toLowerCase()}%`);
  }
  if (priority !== "All") {
    where.push("priority = ?");
    params.push(priority);
  }
  if (counsellor !== "All") {
    where.push("assigned_to = ?");
    params.push(counsellor);
  }
  if (from) {
    where.push("created_at >= ?");
    params.push(from);
  }
  if (to) {
    where.push("created_at <= ?");
    params.push(`${to}T23:59:59.999Z`);
  }
  if (q) {
    where.push("(LOWER(name) LIKE ? OR LOWER(phone) LIKE ? OR LOWER(email) LIKE ? OR LOWER(college) LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const countRow = await db
    .prepare(`SELECT COUNT(*) as total FROM leads ${whereSql}`)
    .bind(...params)
    .first<{ total: number }>();

  const rows = await db
    .prepare(`SELECT * FROM leads ${whereSql} ORDER BY ${sort} LIMIT ? OFFSET ?`)
    .bind(...params, pageSize, (page - 1) * pageSize)
    .all<Parameters<typeof mapLeadRow>[0]>();

  const dupRows = await db
    .prepare(
      "SELECT phone, COUNT(*) as cnt FROM leads WHERE phone != '[anonymised]' GROUP BY phone HAVING cnt > 1 LIMIT 20",
    )
    .all<{ phone: string; cnt: number }>();

  const counsellors = await db
    .prepare("SELECT id, username, name, role FROM admins WHERE active = 1 AND role IN ('super_admin', 'counsellor')")
    .all<{ id: string; username: string; name: string; role: string }>();

  return Response.json({
    total: countRow?.total ?? 0,
    page,
    pageSize,
    items: (rows.results ?? []).map(mapLeadRow),
    duplicates: dupRows.results ?? [],
    counsellors: counsellors.results ?? [],
  });
}

export async function PATCH(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "counsellor"]);
  if (auth.error) return auth.error;

  const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!raw) return Response.json({ error: "Invalid JSON" }, { status: 400 });

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  // Merge duplicate phone leads action
  if (raw.action === "merge" && typeof raw.phone === "string") {
    const rows = await db
      .prepare("SELECT * FROM leads WHERE phone = ? ORDER BY created_at ASC")
      .bind(raw.phone)
      .all<Parameters<typeof mapLeadRow>[0]>();
    const list = rows.results ?? [];
    if (list.length < 2) return Response.json({ error: "No duplicates found for this phone." }, { status: 400 });

    const primary = list[0];
    const now = new Date().toISOString();
    for (let i = 1; i < list.length; i += 1) {
      const dup = list[i];
      await db.prepare("UPDATE lead_notes SET lead_id = ? WHERE lead_id = ?").bind(primary.id, dup.id).run();
      await db.prepare("UPDATE lead_followups SET lead_id = ? WHERE lead_id = ?").bind(primary.id, dup.id).run();
      if (dup.message) {
        await db
          .prepare("INSERT INTO lead_notes (id, lead_id, admin_id, note, created_at) VALUES (?, ?, ?, ?, ?)")
          .bind(`note-m-${Date.now()}-${i}`, primary.id, auth.session.id, `[Merged duplicate] ${dup.message}`, now)
          .run();
      }
      await db.prepare("DELETE FROM leads WHERE id = ?").bind(dup.id).run();
    }
    await recordAuditLog(db, {
      adminId: auth.session.id,
      action: "merge",
      entity: "lead",
      entityId: primary.id,
      details: { phone: raw.phone, mergedCount: list.length - 1 },
      ip: getClientIp(request),
    });
    return Response.json({ ok: true, primaryId: primary.id });
  }

  const parsed = leadPatchSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid lead update." }, { status: 400 });
  }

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

  if (d.status) {
    await db
      .prepare("INSERT INTO lead_notes (id, lead_id, admin_id, note, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(
        `note-${Date.now()}-${crypto.randomUUID().slice(0, 5)}`,
        d.id,
        auth.session.id,
        `Status changed to ${d.status}${d.lostReason ? ` (${d.lostReason})` : ""}`,
        now,
      )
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
