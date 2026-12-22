import type { Metadata } from "next";
import { DM_Sans, Noto_Sans_Tamil, Space_Grotesk } from "next/font/google";
import { SiteFrame } from "@frontend/components/site-frame";
import Preloader from "@frontend/components/preloader/Preloader";
import "./globals.css";
import "./site.css";

const displayFont = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const bodyFont = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const tamilFont = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-noto-tamil", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Future Step Global Edu Services", template: "%s | Future Step Global Edu Services" },
  description: "Education admission guidance for students and parents exploring MBBS, BDS, Engineering and other courses in Tamil Nadu, Puducherry and Bengaluru.",
  icons: { icon: "/images/logo-emblem.png", shortcut: "/images/logo-emblem.png", apple: "/images/logo-emblem.png" },
  openGraph: { type: "website", siteName: "Future Step Global Edu Services", title: "Future Step Global Edu Services", description: "Education admission guidance in Tamil Nadu, Puducherry and Bengaluru." },
  twitter: { card: "summary_large_image", title: "Future Step Global Edu Services", description: "Education admission guidance in South India." },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const organization = { "@context": "https://schema.org", "@type": "EducationalOrganization", name: "Future Step Global Edu Services", description: "Education admission guidance for students exploring colleges in Tamil Nadu, Puducherry and Bengaluru.", areaServed: ["Tamil Nadu", "Puducherry", "Bengaluru"], knowsAbout: ["MBBS admissions", "BDS admissions", "Engineering admissions", "College selection", "Career guidance"] };
  return <html lang="en"><body className={`${displayFont.variable} ${bodyFont.variable} ${tamilFont.variable}`}><Preloader /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} /><SiteFrame>{children}</SiteFrame></body></html>;
}
