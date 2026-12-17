import { getPublicSiteSettings } from "@/lib/admin-store";

export async function GET() {
  const settings = await getPublicSiteSettings();
  return Response.json({
    brand: settings.brand,
    logoUrl: settings.logoUrl || "/images/Logo copy.png",
    emblemUrl: settings.emblemUrl || "/images/logo-emblem.png",
    contact: settings.contact,
  });
}
