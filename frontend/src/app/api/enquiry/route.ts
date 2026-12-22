import { z } from "zod";
import { getClientIp } from "@backend/auth/admin-auth";
import { addEnquiryLead } from "@backend/db/admin-store";
import { getDb } from "@backend/cloudflare/cf-env";

const intakeSchema = z.object({
  website: z.string().optional(),
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  phone: z.string().trim().max(24),
  email: z.string().trim().email("Please enter a valid email address.").or(z.literal("")).optional(),
  course: z.string().trim().max(120).optional(),
  college: z.string().trim().max(200).optional(),
  state: z.string().trim().max(100).optional(),
  marks: z.string().trim().max(20).optional(),
  message: z.string().trim().max(2000).optional(),
  consent: z.union([z.literal("on"), z.literal(true)]),
  sourcePage: z.string().trim().max(300).optional(),
  utmSource: z.string().trim().max(100).optional(),
  utmMedium: z.string().trim().max(100).optional(),
  utmCampaign: z.string().trim().max(100).optional(),
});

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.website === "string" && body.website.trim()) {
    return Response.json({ ok: true });
  }

  // Per-IP rate limit (15 requests / 10 minutes)
  const db = await getDb();
  const ip = getClientIp(request);
  if (db) {
    const key = `intake:${ip}`;
    const now = Date.now();
    const row = await db
      .prepare("SELECT attempts, locked_until, updated_at FROM login_attempts WHERE key = ?")
      .bind(key)
      .first<{ attempts: number; locked_until: number; updated_at: number }>();

    if (row && row.locked_until > now) {
      return Response.json({ error: "Too many submissions. Please try again shortly." }, { status: 429 });
    }
    const withinWindow = row && now - row.updated_at < 10 * 60 * 1000;
    const attempts = withinWindow ? row.attempts + 1 : 1;
    const lockedUntil = attempts > 15 ? now + 10 * 60 * 1000 : 0;
    await db
      .prepare(
        "INSERT INTO login_attempts (key, attempts, locked_until, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET attempts = excluded.attempts, locked_until = excluded.locked_until, updated_at = excluded.updated_at",
      )
      .bind(key, attempts, lockedUntil, now)
      .run();
  }

  const parsed = intakeSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Please check your enquiry details." }, { status: 400 });
  }

  const d = parsed.data;
  const digits = d.phone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return Response.json({ error: "Please enter a valid phone number." }, { status: 400 });
  }
  if (d.marks && (!Number.isFinite(Number(d.marks)) || Number(d.marks) < 0 || Number(d.marks) > 100)) {
    return Response.json({ error: "Class 12 percentage must be between 0 and 100." }, { status: 400 });
  }

  const enquiry = await addEnquiryLead({
    name: d.name,
    phone: d.phone,
    email: d.email ?? "",
    course: d.course ?? "",
    college: d.college ?? "",
    state: d.state ?? "",
    marks: d.marks ?? "",
    message: d.message ?? "",
    sourcePage: d.sourcePage || request.headers.get("referer") || "",
    utmSource: d.utmSource ?? "",
    utmMedium: d.utmMedium ?? "",
    utmCampaign: d.utmCampaign ?? "",
    consent: true,
  });

  return Response.json({ ok: true, id: enquiry.id, message: "Your enquiry has been recorded." }, { status: 202 });
}
