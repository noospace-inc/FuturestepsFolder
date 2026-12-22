import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { ensureSeeded, revalidatePublicPages, slugify } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";
import { courseCreateSchema, coursePatchSchema } from "@shared/validation";

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = courseCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid course data." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  const d = parsed.data;
  const slug = slugify(d.slug?.trim() || d.name);
  if (!slug) {
    return Response.json({ error: "Valid course slug or name is required." }, { status: 400 });
  }

  const dup = await db.prepare("SELECT slug FROM courses WHERE slug = ?").bind(slug).first<{ slug: string }>();
  if (dup) {
    return Response.json({ error: "A course with this slug already exists." }, { status: 409 });
  }

  const summary =
    d.summary.trim() ||
    `Explore ${d.name} admissions, eligibility, counselling routes, and top colleges across South India.`;

  await db
    .prepare(
      "INSERT INTO courses (slug, name, category, duration, eligibility, entrance, summary, subprogrammes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(
      slug,
      d.name,
      d.category,
      d.duration,
      d.eligibility,
      d.entrance,
      summary,
      JSON.stringify(d["sub-programmes"]),
    )
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "create",
    entity: "course",
    entityId: slug,
    details: { name: d.name },
    ip: getClientIp(request),
  });
  revalidatePublicPages();

  return Response.json({ ok: true, slug }, { status: 201 });
}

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

export async function DELETE(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const slug = url.searchParams.get("slug") || "";
  if (!slug) return Response.json({ error: "Course slug is required." }, { status: 400 });

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  await db.prepare("DELETE FROM courses WHERE slug = ?").bind(slug).run();
  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "delete",
    entity: "course",
    entityId: slug,
    ip: getClientIp(request),
  });
  revalidatePublicPages();

  return Response.json({ ok: true });
}
