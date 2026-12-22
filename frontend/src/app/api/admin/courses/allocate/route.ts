import { z } from "zod";
import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { ensureSeeded, revalidatePublicPages } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";

const allocateSchema = z.object({
  courseSlug: z.string().trim().min(1),
  collegeIds: z.array(z.string().trim().min(1)).max(1000),
});

async function ensureAllocationTable(db: NonNullable<Awaited<ReturnType<typeof getDb>>>) {
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS college_courses (college_id TEXT NOT NULL, course_slug TEXT NOT NULL, PRIMARY KEY (college_id, course_slug))",
    )
    .run();
}

export async function GET(request: Request) {
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const courseSlug = url.searchParams.get("courseSlug") || "";
  if (!courseSlug) {
    return Response.json({ error: "courseSlug is required." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ allocatedIds: [], primaryIds: [], colleges: [] });
  await ensureSeeded(db);
  await ensureAllocationTable(db);

  const [primaryRes, extraRes, allRes] = await Promise.all([
    db.prepare("SELECT id FROM colleges WHERE course_slug = ?").bind(courseSlug).all<{ id: string }>(),
    db.prepare("SELECT college_id FROM college_courses WHERE course_slug = ?").bind(courseSlug).all<{ college_id: string }>(),
    db.prepare("SELECT id, name, city, state, sector, course_slug FROM colleges ORDER BY name ASC").all<{
      id: string;
      name: string;
      city: string;
      state: string;
      sector: string;
      course_slug: string;
    }>(),
  ]);

  const primaryIds = (primaryRes.results ?? []).map((r) => r.id);
  const extraIds = (extraRes.results ?? []).map((r) => r.college_id);
  const allocatedIds = Array.from(new Set([...primaryIds, ...extraIds]));

  return Response.json({
    primaryIds,
    allocatedIds,
    colleges: allRes.results ?? [],
  });
}

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = allocateSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid allocation payload." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);
  await ensureAllocationTable(db);

  const { courseSlug, collegeIds } = parsed.data;
  const primaryRes = await db.prepare("SELECT id FROM colleges WHERE course_slug = ?").bind(courseSlug).all<{ id: string }>();
  const primarySet = new Set((primaryRes.results ?? []).map((r) => r.id));

  await db.prepare("DELETE FROM college_courses WHERE course_slug = ?").bind(courseSlug).run();

  const extraToInsert = collegeIds.filter((id) => !primarySet.has(id));
  if (extraToInsert.length > 0) {
    const stmts = extraToInsert.map((collegeId) =>
      db
        .prepare("INSERT OR IGNORE INTO college_courses (college_id, course_slug) VALUES (?, ?)")
        .bind(collegeId, courseSlug),
    );
    await db.batch(stmts);
  }

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "allocate",
    entity: "course_colleges",
    entityId: courseSlug,
    details: { count: extraToInsert.length },
    ip: getClientIp(request),
  });
  revalidatePublicPages();

  return Response.json({ ok: true, count: extraToInsert.length });
}
