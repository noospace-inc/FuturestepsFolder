import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@/lib/admin-auth";
import { getDb, getMediaBucket } from "@/lib/cf-env";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export async function GET() {
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const db = await getDb();
  if (!db) return Response.json({ items: [] });

  const rows = await db
    .prepare("SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 200")
    .all<{
      id: string;
      key: string;
      url: string;
      filename: string;
      content_type: string;
      size: number;
      uploaded_by: string;
      created_at: string;
    }>();

  return Response.json({ items: rows.results ?? [] });
}

export async function POST(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const bucket = await getMediaBucket();
  const db = await getDb();
  if (!bucket || !db) {
    return Response.json({ error: "R2 Media bucket or D1 binding is unavailable." }, { status: 503 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Please attach an image file." }, { status: 400 });
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return Response.json({ error: "Only JPG, PNG, and WEBP images are allowed." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "File exceeds 2 MB limit." }, { status: 400 });
  }

  const safeBase = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "image";
  const key = `uploads/${Date.now()}-${crypto.randomUUID().slice(0, 6)}-${safeBase}.${ext}`;
  const url = `/api/media/${key}`;

  const buffer = await file.arrayBuffer();
  await bucket.put(key, buffer, { httpMetadata: { contentType: file.type } });

  const id = `med-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
  const now = new Date().toISOString();
  await db
    .prepare(
      "INSERT INTO media_assets (id, key, url, filename, content_type, size, uploaded_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(id, key, url, file.name, file.type, file.size, auth.session.id, now)
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "upload",
    entity: "media",
    entityId: id,
    details: { key, size: file.size },
    ip: getClientIp(request),
  });

  return Response.json({ ok: true, id, key, url }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin", "content_editor"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "id is required." }, { status: 400 });

  const db = await getDb();
  const bucket = await getMediaBucket();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });

  const row = await db.prepare("SELECT key FROM media_assets WHERE id = ?").bind(id).first<{ key: string }>();
  if (!row) return Response.json({ error: "Media asset not found." }, { status: 404 });

  if (bucket) {
    await bucket.delete(row.key).catch(() => {});
  }
  await db.prepare("DELETE FROM media_assets WHERE id = ?").bind(id).run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "delete",
    entity: "media",
    entityId: id,
    details: { key: row.key },
    ip: getClientIp(request),
  });

  return Response.json({ ok: true });
}
