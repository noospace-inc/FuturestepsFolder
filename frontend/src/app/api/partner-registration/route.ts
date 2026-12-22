import { z } from "zod";
import { addPartnerLead } from "@backend/db/admin-store";

const partnerTypes = ["Educational Consultants", "College Representatives", "Freelancers", "Referral Partners"] as const;

const partnerSchema = z.object({
  website: z.string().optional(),
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  organisation: z.string().trim().max(160).optional(),
  partnerType: z.enum(partnerTypes),
  city: z.string().trim().min(1, "Please enter your city.").max(100),
  state: z.string().trim().min(1, "Please enter your state.").max(100),
  phone: z.string().trim().max(24),
  email: z.string().trim().email("Please enter a valid email address."),
  experience: z.string().trim().max(10).optional(),
  message: z.string().trim().max(2000).optional(),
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
    return Response.json({ ok: true }, { status: 202 });
  }

  const parsed = partnerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Please check your registration details." }, { status: 400 });
  }

  const d = parsed.data;
  const digits = d.phone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return Response.json({ error: "Please enter a valid phone number." }, { status: 400 });
  }
  if (d.experience && (!Number.isInteger(Number(d.experience)) || Number(d.experience) < 0)) {
    return Response.json({ error: "Experience must be a whole number of years, or left blank." }, { status: 400 });
  }

  const partner = await addPartnerLead({
    name: d.name,
    organisation: d.organisation ?? "",
    partnerType: d.partnerType,
    city: d.city,
    state: d.state,
    phone: d.phone,
    email: d.email,
    experience: d.experience ?? "",
    message: d.message ?? "",
    sourcePage: d.sourcePage || request.headers.get("referer") || "",
    utmSource: d.utmSource ?? "",
    utmMedium: d.utmMedium ?? "",
    utmCampaign: d.utmCampaign ?? "",
  });

  return Response.json({ ok: true, id: partner.id, message: "Your partner registration has been recorded." }, { status: 202 });
}
