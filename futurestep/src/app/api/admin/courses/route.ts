import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@/lib/admin-auth";
import { ensureSeeded, revalidatePublicPages } from "@/lib/admin-store";
import { getDb } from "@/lib/cf-env";
import { coursePatchSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = coursePatchSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid course data." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  const d = parsed.data;
  const existing = await db
    .prepare("SELECT * FROM courses WHERE slug = ?")
    .bind(d.slug)
    .first<{
      slug: string;
      name: string;
      category: string;
      duration: string;
      eligibility: string;
      entrance: string;
      summary: string;
      subprogrammes: string;
    }>();
  if (!existing) return Response.json({ error: "Course not found." }, { status: 404 });

  await db
    .prepare(
      "UPDATE courses SET name = ?, category = ?, duration = ?, eligibility = ?, entrance = ?, summary = ?, subprogrammes = ? WHERE slug = ?",
    )
    .bind(
      d.name ?? existing.name,
      d.category ?? existing.category,
      d.duration ?? existing.duration,
      d.eligibility ?? existing.eligibility,
      d.entrance ?? existing.entrance,
      d.summary ?? existing.summary,
      d["sub-programmes"] ? JSON.stringify(d["sub-programmes"]) : existing.subprogrammes,
      d.slug,
    )
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "update",
    entity: "course",
    entityId: d.slug,
    details: { name: d.name ?? existing.name },
    ip: getClientIp(request),
  });
  revalidatePublicPages();

  return Response.json({ ok: true });
}
