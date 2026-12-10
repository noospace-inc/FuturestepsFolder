import type { Metadata } from "next";
import posts from "@data/blog-posts.json";
import { Breadcrumb } from "@/components/foundation";
import { BlogListing } from "@/components/remaining-pages";
import { seoMetadata } from "@/data/seo";
export const metadata: Metadata = seoMetadata("Admissions Blog", "Draft guidance on MBBS admission in Tamil Nadu, engineering colleges in Coimbatore, BDS and college admissions. All articles require review.");
export default function BlogPage() { return <><section className="guide-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Blog" }]} /><p className="eyebrow">Notes for students and parents</p><h1 className="display">Admissions <span className="accent-word">journal</span></h1><p className="guide-intro">Every article below is a draft placeholder. Admissions details must be checked against current official notices before publication.</p></div></section><section className="guide-section"><div className="container"><BlogListing posts={posts} /></div></section></>; }
