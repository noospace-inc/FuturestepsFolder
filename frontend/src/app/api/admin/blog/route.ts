import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { ensureSeeded, revalidatePublicPages, slugify } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";
import { blogUpsertSchema } from "@shared/validation";

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = blogUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid blog post." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  const d = parsed.data;
  const slug = d.slug ? slugify(d.slug) : slugify(d.title);
  const dup = await db.prepare("SELECT id FROM blog_posts WHERE slug = ?").bind(slug).first();
  if (dup) return Response.json({ error: "A post with this slug already exists." }, { status: 409 });

  const now = new Date().toISOString();
  const id = `post-${slug}-${Date.now().toString().slice(-4)}`;
  const publishedAt = d.publishedAt || d.date || now.slice(0, 10);

  await db
    .prepare(
      "INSERT INTO blog_posts (id, slug, title, category, excerpt, body, cover_image, status, published_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(id, slug, d.title, d.category, d.excerpt, d.body, d.coverImage, d.status, publishedAt, now)
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "create",
    entity: "blog_post",
    entityId: slug,
    details: { title: d.title, status: d.status },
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
  const parsed = blogUpsertSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.slug) {
    return Response.json({ error: "Post slug and valid fields are required." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  const d = parsed.data;
  const existing = await db.prepare("SELECT * FROM blog_posts WHERE slug = ?").bind(d.slug).first();
  if (!existing) return Response.json({ error: "Blog post not found." }, { status: 404 });

  const now = new Date().toISOString();
  await db
    .prepare(
      "UPDATE blog_posts SET title = ?, category = ?, excerpt = ?, body = ?, cover_image = ?, status = ?, published_at = ?, updated_at = ? WHERE slug = ?",
    )
    .bind(
      d.title,
      d.category,
      d.excerpt,
      d.body,
      d.coverImage,
      d.status,
      d.publishedAt || d.date || now.slice(0, 10),
      now,
      d.slug,
    )
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "update",
    entity: "blog_post",
    entityId: d.slug,
    details: { title: d.title, status: d.status },
    ip: getClientIp(request),
  });
  revalidatePublicPages();

  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  if (!slug) return Response.json({ error: "Post slug is required." }, { status: 400 });

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  await db.prepare("DELETE FROM blog_posts WHERE slug = ?").bind(slug).run();
  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "delete",
    entity: "blog_post",
    entityId: slug,
    ip: getClientIp(request),
  });
  revalidatePublicPages();

  return Response.json({ ok: true });
}
