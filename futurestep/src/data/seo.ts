import type { Metadata } from "next";

export function seoMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: { type: "website", siteName: "Future Step Global Edu Services", title: `${title} | Future Step Global Edu Services`, description },
    twitter: { card: "summary", title: `${title} | Future Step Global Edu Services`, description },
  };
}
