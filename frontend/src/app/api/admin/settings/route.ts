import { getClientIp, recordAuditLog, requireAdminRole, verifyCsrf } from "@backend/auth/admin-auth";
import { ensureSeeded, getPublicSiteSettings, revalidatePublicPages } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";
import { settingsPatchSchema } from "@shared/validation";

export async function PATCH(request: Request) {
  if (!(await verifyCsrf(request))) return Response.json({ error: "CSRF validation failed." }, { status: 403 });
  const auth = await requireAdminRole(["super_admin"]);
  if (auth.error) return auth.error;

  const raw = await request.json().catch(() => null);
  const parsed = settingsPatchSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid settings." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return Response.json({ error: "DB unavailable" }, { status: 503 });
  await ensureSeeded(db);

  const current = await getPublicSiteSettings();
  const d = parsed.data;
  const next = {
    ...current,
    brand: d.brand ?? current.brand,
    logoUrl: d.logoUrl !== undefined ? d.logoUrl || "/images/Logo copy.png" : current.logoUrl,
    emblemUrl: d.emblemUrl !== undefined ? d.emblemUrl || "/images/logo-emblem.png" : current.emblemUrl,
    aboutVideoUrl: d.aboutVideoUrl !== undefined ? d.aboutVideoUrl || "/images/StoryExport.mp4" : current.aboutVideoUrl || "/images/StoryExport.mp4",
    abroadCommonFeePdfUrl:
      d.abroadCommonFeePdfUrl !== undefined
        ? d.abroadCommonFeePdfUrl
        : current.abroadCommonFeePdfUrl ?? "",
    courseFeePdfs:
      d.courseFeePdfs !== undefined
        ? { ...(current.courseFeePdfs ?? {}), ...d.courseFeePdfs }
        : current.courseFeePdfs ?? {},
    homeBanners:
      d.homeBanners !== undefined ? d.homeBanners : current.homeBanners ?? undefined,
    branches:
      d.branches !== undefined ? d.branches : current.branches ?? undefined,
    contact: {
      ...current.contact,
      ...(d.contact ?? {}),
    },
  };

  await db
    .prepare(
      "INSERT INTO site_settings (key, value) VALUES ('site_config', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .bind(JSON.stringify(next))
    .run();

  await recordAuditLog(db, {
    adminId: auth.session.id,
    action: "update",
    entity: "site_settings",
    entityId: "site_config",
    ip: getClientIp(request),
  });
  revalidatePublicPages();

  return Response.json({ ok: true, settings: next });
}
