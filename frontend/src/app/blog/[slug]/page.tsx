import { ArrowRightIcon } from "@frontend/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import posts from "@data/blog-posts.json";
import { getPublicBlogPosts } from "@backend/db/admin-store";
import { Breadcrumb } from "@frontend/components/foundation";
import { seoMetadata } from "@shared/seo";

export const dynamic = "force-dynamic";
export function generateStaticParams() { return posts.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const post = posts.find((item) => item.slug === slug); return post ? seoMetadata(post.title, post.excerpt) : seoMetadata("Article not found", "The requested article is unavailable."); }
export default function BlogArticle({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="container guide-hero"><p className="eyebrow">Loading article...</p></div>}>
      <BlogArticleContent params={params} />
    </Suspense>
  );
}
async function BlogArticleContent({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const livePosts = await getPublicBlogPosts(); const post = livePosts.find((item) => item.slug === slug); if (!post) notFound(); const related = livePosts.filter((item) => item.slug !== post.slug).slice(0, 3); return <><section className="guide-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.title }]} /><p className="eyebrow">{post.category} · {post.date}</p><h1 className="display article-title">{post.title}</h1></div></section><article className="article-body"><p>{post.body}</p><p>Admission schedules, seat matrices, and fee norms are updated each academic year by the respective counselling authorities. Contact Future Step Global Edu Services for current guidance.</p></article><aside className="article-related container"><h2 className="display">Related guides</h2><ul className="ruled-list">{related.map((item) => <li key={item.slug}><span className="ruled-index">{item.category}</span><div><h3><Link href={`/blog/${item.slug}`}>{item.title}</Link></h3><p>{item.excerpt}</p></div><span aria-hidden="true"><ArrowRightIcon /></span></li>)}</ul></aside><a className="article-sticky-cta" href="/contact-us">Enquire about admissions <span aria-hidden="true"><ArrowRightIcon /></span></a></>; }
