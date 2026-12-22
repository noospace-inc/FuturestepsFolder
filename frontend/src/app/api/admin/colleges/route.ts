import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { ensureSeeded, mapCollegeRow, revalidatePublicPages, slugify } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";
import { collegeUpsertSchema } from "@shared/validation";

export async function GET(request: Request) {
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  const { searchParams } = new URL(request.url);
  const bucketKey = searchParams.get("bucketKey") || "";
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const sector = searchParams.get("sector") || "All";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(10, Number(searchParams.get("pageSize") || 25)));

  const where: string[] = [];
  const params: unknown[] = [];

  if (bucketKey && bucketKey !== "all") {
    where.push("course_slug = ?");
    params.push(bucketKey);
  }
  if (sector === "Government") {
    where.push("(LOWER(sector) LIKE '%government%' OR LOWER(sector) LIKE '%central%' OR LOWER(sector) LIKE '%aided%')");
  } else if (sector === "Deemed") {
    where.push("LOWER(sector) LIKE '%deemed%'");
  } else if (sector === "Private") {
    where.push("LOWER(sector) NOT LIKE '%government%' AND LOWER(sector) NOT LIKE '%central%' AND LOWER(sector) NOT LIKE '%aided%' AND LOWER(sector) NOT LIKE '%deemed%'");
  }
  if (q) {
    const cleanNum = q.replace(/^#/, "");
    if (/^\d+$/.test(cleanNum)) {
      where.push("(rowid = ? OR LOWER(name) LIKE ? OR LOWER(city) LIKE ? OR LOWER(state) LIKE ? OR LOWER(subprogrammes) LIKE ?)");
      const like = `%${q}%`;
      params.push(Number(cleanNum), like, like, like, like);
    } else {
      where.push("(LOWER(name) LIKE ? OR LOWER(city) LIKE ? OR LOWER(state) LIKE ? OR LOWER(subprogrammes) LIKE ?)");
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const countRow = await db
    .prepare(`SELECT COUNT(*) as total FROM colleges ${whereSql}`)
    .bind(...params)
    .first<{ total: number }>();

  const rows = await db
    .prepare(`SELECT rowid AS numericId, * FROM colleges ${whereSql} ORDER BY updated_at DESC, name ASC LIMIT ? OFFSET ?`)
    .bind(...params, pageSize, (page - 1) * pageSize)
    .all<Parameters<typeof mapCollegeRow>[0] & { numericId: number }>();

  return Response.json({
    total: countRow?.total ?? 0,
    page,
    pageSize,
    items: (rows.results ?? []).map((r) => ({ ...mapCollegeRow(r), bucketKey: r.course_slug, numericId: r.numericId })),
  });
}

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = collegeUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid college data." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  const d = parsed.data;
  const dup = await db
    .prepare("SELECT id FROM colleges WHERE course_slug = ? AND LOWER(name) = LOWER(?)")
    .bind(d.bucketKey, d.name)
    .first<{ id: string }>();
  if (dup) {
    return Response.json({ error: "A college with this name already exists in this course." }, { status: 409 });
  }

  const id = `${d.bucketKey}-${slugify(d.name)}-${Date.now().toString().slice(-4)}`;
  const now = new Date().toISOString();
  const details = {
    category: d.category || d.bucketKey,
    counselling: d.counselling || "Merit & Counselling",
    info: [],
    note: d.note || "",
    feePdfUrl: d.feePdfUrl || "",
  };

  await db
    .prepare(
      "INSERT INTO colleges (id, course_slug, name, sector, state, city, fees, logo, photo, details, subprogrammes, active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(
      id,
      d.bucketKey,
      d.name,
      d.type,
      d.state,
      d.city,
      d.fees,
      d.logo,
      d.photo || "/images/campus-placeholder.webp",
      JSON.stringify(details),
      JSON.stringify(d.programmes),
      d.active ? 1 : 0,
      now,
    )
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "create",
    entity: "college",
    entityId: id,
    details: { name: d.name, course: d.bucketKey },
    ip: getClientIp(request),
  });
  revalidatePublicPages();

  return Response.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = collegeUpsertSchema.partial().extend({ id: collegeUpsertSchema.shape.id.unwrap() }).safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid college update." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  const d = parsed.data;
  const existing = await db
    .prepare("SELECT * FROM colleges WHERE id = ?")
    .bind(d.id)
    .first<Parameters<typeof mapCollegeRow>[0]>();
  if (!existing) return Response.json({ error: "College not found." }, { status: 404 });

  const currentDetails = JSON.parse(existing.details || "{}") as Record<string, unknown>;
  const nextDetails = {
    ...currentDetails,
    category: d.category !== undefined ? d.category : currentDetails.category,
    counselling: d.counselling !== undefined ? d.counselling : currentDetails.counselling,
    note: d.note !== undefined ? d.note : currentDetails.note,
    feePdfUrl: d.feePdfUrl !== undefined ? d.feePdfUrl : currentDetails.feePdfUrl,
  };

  await db
    .prepare(
      "UPDATE colleges SET name = ?, city = ?, state = ?, sector = ?, fees = ?, logo = ?, photo = ?, details = ?, subprogrammes = ?, active = ?, updated_at = ? WHERE id = ?",
    )
    .bind(
      d.name ?? existing.name,
      d.city ?? existing.city,
      d.state ?? existing.state,
      d.type ?? existing.sector,
      d.fees ?? existing.fees,
      d.logo ?? existing.logo,
      d.photo ?? existing.photo,
      JSON.stringify(nextDetails),
      d.programmes ? JSON.stringify(d.programmes) : existing.subprogrammes,
      d.active !== undefined ? (d.active ? 1 : 0) : existing.active,
      new Date().toISOString(),
      d.id,
    )
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "update",
    entity: "college",
    entityId: d.id,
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

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "id is required." }, { status: 400 });

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  await db.prepare("DELETE FROM colleges WHERE id = ?").bind(id).run();
  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "delete",
    entity: "college",
    entityId: id,
    ip: getClientIp(request),
  });
  revalidatePublicPages();

  return Response.json({ ok: true });
}
