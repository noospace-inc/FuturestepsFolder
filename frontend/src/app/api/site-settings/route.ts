import { getPublicSiteSettings } from "@backend/db/admin-store";
import { DEFAULT_HOME_BANNERS } from "@shared/data/banners";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getPublicSiteSettings();
  return Response.json(
    {
      brand: settings.brand,
      logoUrl: settings.logoUrl || "/images/Logo copy.png",
      emblemUrl: settings.emblemUrl || "/images/logo-emblem.png",
      aboutVideoUrl: settings.aboutVideoUrl || "/images/StoryExport.mp4",
      homeBanners: Array.isArray(settings.homeBanners)
        ? settings.homeBanners
        : DEFAULT_HOME_BANNERS,
      branches: settings.branches,
      contact: settings.contact,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
