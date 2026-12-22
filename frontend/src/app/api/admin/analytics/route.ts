import { requireAdminSession } from "@backend/auth/admin-auth";
import { ensureSeeded } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";

export async function GET(request: Request) {
  const session = await requireAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";

  const where: string[] = [];
  const params: unknown[] = [];
  if (from) {
    where.push("created_at >= ?");
    params.push(from);
  }
  if (to) {
    where.push("created_at <= ?");
    params.push(`${to}T23:59:59.999Z`);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const weekStart = new Date(now.getTime() - 7 * 86400_000).toISOString();
  const monthStart = new Date(now.getTime() - 30 * 86400_000).toISOString();

  const [
    todayRow,
    weekRow,
    monthRow,
    totalRow,
    enrolledRow,
    overdueFollowupsRow,
    activeCollegesRow,
    byDayRes,
    byCourseRes,
    bySourceRes,
    byStatusRes,
    counsellorRes,
  ] = await Promise.all([
    db.prepare("SELECT COUNT(*) as c FROM leads WHERE created_at >= ?").bind(todayStart).first<{ c: number }>(),
    db.prepare("SELECT COUNT(*) as c FROM leads WHERE created_at >= ?").bind(weekStart).first<{ c: number }>(),
    db.prepare("SELECT COUNT(*) as c FROM leads WHERE created_at >= ?").bind(monthStart).first<{ c: number }>(),
    db.prepare(`SELECT COUNT(*) as c FROM leads ${whereSql}`).bind(...params).first<{ c: number }>(),
    db
      .prepare(`SELECT COUNT(*) as c FROM leads ${whereSql ? `${whereSql} AND` : "WHERE"} status = 'Enrolled'`)
      .bind(...params)
      .first<{ c: number }>(),
    db
      .prepare("SELECT COUNT(*) as c FROM lead_followups WHERE done = 0 AND due_at <= ?")
      .bind(now.toISOString())
      .first<{ c: number }>(),
    db.prepare("SELECT COUNT(*) as c FROM colleges WHERE active = 1").first<{ c: number }>(),
    db
      .prepare(
        `SELECT substr(created_at, 1, 10) as day, COUNT(*) as count FROM leads WHERE created_at >= ? GROUP BY day ORDER BY day ASC`,
      )
      .bind(from || monthStart)
      .all<{ day: string; count: number }>(),
    db
      .prepare(
        `SELECT CASE WHEN course = '' THEN 'Unspecified' ELSE course END as label, COUNT(*) as count FROM leads ${whereSql} GROUP BY label ORDER BY count DESC LIMIT 10`,
      )
      .bind(...params)
      .all<{ label: string; count: number }>(),
    db
      .prepare(
        `SELECT CASE WHEN source_page = '' THEN 'Direct / Unknown' ELSE source_page END as label, COUNT(*) as count FROM leads ${whereSql} GROUP BY label ORDER BY count DESC LIMIT 8`,
      )
      .bind(...params)
      .all<{ label: string; count: number }>(),
    db
      .prepare(`SELECT status, COUNT(*) as count FROM leads ${whereSql} GROUP BY status`)
      .bind(...params)
      .all<{ status: string; count: number }>(),
    db
      .prepare(
        `SELECT a.id, a.name, COUNT(l.id) as total, SUM(CASE WHEN l.status = 'Enrolled' THEN 1 ELSE 0 END) as enrolled FROM admins a LEFT JOIN leads l ON a.id = l.assigned_to WHERE a.role IN ('super_admin', 'counsellor') AND a.active = 1 GROUP BY a.id, a.name`,
      )
      .all<{ id: string; name: string; total: number; enrolled: number }>(),
  ]);

  const totalLeads = totalRow?.c ?? 0;
  const enrolledLeads = enrolledRow?.c ?? 0;

  return Response.json({
    kpis: {
      newToday: todayRow?.c ?? 0,
      newWeek: weekRow?.c ?? 0,
      newMonth: monthRow?.c ?? 0,
      totalLeads,
      enrolledLeads,
      conversionRate: totalLeads > 0 ? Math.round((enrolledLeads / totalLeads) * 1000) / 10 : 0,
      overdueFollowups: overdueFollowupsRow?.c ?? 0,
      activeColleges: activeCollegesRow?.c ?? 0,
    },
    leadsPerDay: byDayRes.results ?? [],
    leadsByCourse: byCourseRes.results ?? [],
    leadsBySource: bySourceRes.results ?? [],
    statusFunnel: byStatusRes.results ?? [],
    counsellorPerformance: counsellorRes.results ?? [],
  });
}
