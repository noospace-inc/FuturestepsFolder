import type { Metadata } from "next";
import { getPublicBlogPosts } from "@backend/db/admin-store";
import { Breadcrumb } from "@frontend/components/foundation";
import { BlogListing } from "@frontend/components/remaining-pages";
import { seoMetadata } from "@shared/seo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = seoMetadata("Admissions Blog", "Guidance on MBBS admission in Tamil Nadu, engineering colleges in Coimbatore, BDS, counselling steps, and education loans.");

export default async function BlogPage() {
  const posts = await getPublicBlogPosts();
  return <><section className="guide-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Blog" }]} /><p className="eyebrow">Notes for students and parents</p><h1 className="display">Admissions <span className="accent-word">journal</span></h1><p className="guide-intro">Practical guides on Tamil Nadu medical, dental, and engineering counselling, documents, and education finance.</p></div></section><section className="guide-section"><div className="container"><BlogListing posts={posts} /></div></section></>;
}
