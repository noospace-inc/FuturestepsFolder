"use client";

import { ArrowRightIcon } from "@frontend/components/icons";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { buildPartnerWhatsAppUrl } from "@shared/whatsapp";

type Post = { slug: string; title: string; category: string; date: string; excerpt: string; body: string };
export function BlogListing({ posts }: { posts: Post[] }) {
  const categories = ["All", ...Array.from(new Set(posts.map((post) => post.category)))];
  const [category, setCategory] = useState("All");
  const shown = posts.filter((post) => category === "All" || post.category === category);
  const [featured, ...rest] = shown;
  return <>
    <div className="tab-list blog-tabs" role="tablist" aria-label="Filter blog posts">{categories.map((item) => <button key={item} role="tab" aria-selected={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
    {featured && <article className="blog-feature"><p className="eyebrow">{featured.category} · {featured.date}</p><h2 className="display"><Link href={`/blog/${featured.slug}`}>{featured.title}</Link></h2><p>{featured.excerpt}</p><Link className="text-link" href={`/blog/${featured.slug}`}>Read article <span aria-hidden="true"><ArrowRightIcon /></span></Link></article>}
    <div className="blog-list">{rest.map((post) => <article key={post.slug}><p className="eyebrow">{post.category} · {post.date}</p><h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.excerpt}</p><Link href={`/blog/${post.slug}`} className="text-link">Read article <span aria-hidden="true"><ArrowRightIcon /></span></Link></article>)}</div>
  </>;
}

export function FAQSearch({ groups }: { groups: { name: string; items: { question: string; answer: string }[] }[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => groups.map((group) => ({ ...group, items: group.items.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(query.toLowerCase())) })).filter((group) => group.items.length), [groups, query]);
  const [open, setOpen] = useState<string | null>(null);
  return <><label className="faq-search-label" htmlFor="faq-search">Search questions</label><input id="faq-search" className="faq-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type a topic or question" />{filtered.length ? filtered.map((group) => <section className="faq-group" key={group.name}><h2 className="display">{group.name}</h2><div className="accordion">{group.items.map((item, index) => { const key = `${group.name}-${index}`; const expanded = open === key; return <section className="accordion-item" key={key}><h3><button aria-expanded={expanded} onClick={() => setOpen(expanded ? null : key)}><span className="accordion-index">{String(index + 1).padStart(2, "0")}</span>{item.question}<span className="accordion-mark" aria-hidden="true">{expanded ? "−" : "+"}</span></button></h3>{expanded && <div className="accordion-answer"><p>{item.answer}</p></div>}</section>; })}</div></section>) : <p>No matching questions. Contact the team for help.</p>}</>;
}

export function PartnerRegistrationForm() {
  const [status, setStatus] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setStatus("Sending registration…"); const form = event.currentTarget; const params = new URLSearchParams(window.location.search); const payload = { ...Object.fromEntries(new FormData(form).entries()), sourcePage: window.location.pathname, utmSource: params.get("utm_source") ?? "", utmMedium: params.get("utm_medium") ?? "", utmCampaign: params.get("utm_campaign") ?? "" };
    try { const response = await fetch("/api/partner-registration", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); const result = await response.json(); if (!response.ok) { setStatus(result.error || "Please check your details and try again."); return; } window.location.assign(buildPartnerWhatsAppUrl(payload)); } catch { setStatus("We could not send your details. Please try again."); }
  }
  return <form className="enquiry-form" onSubmit={submit}><div className="form-grid">
    <div className="field"><label htmlFor="partner-name">Name *</label><input id="partner-name" name="name" required minLength={2} autoComplete="name" /></div>
    <div className="field"><label htmlFor="partner-org">Organisation</label><input id="partner-org" name="organisation" autoComplete="organization" /></div>
    <div className="field"><label htmlFor="partner-type">Partner type *</label><select id="partner-type" name="partnerType" required><option value="">Select type</option>{["Educational Consultants", "College Representatives", "Freelancers", "Referral Partners"].map((x) => <option key={x}>{x}</option>)}</select></div>
    <div className="field"><label htmlFor="partner-city">City *</label><input id="partner-city" name="city" required /></div>
    <div className="field"><label htmlFor="partner-state">State *</label><input id="partner-state" name="state" required /></div>
    <div className="field"><label htmlFor="partner-phone">Phone *</label><input id="partner-phone" name="phone" type="tel" required autoComplete="tel" /></div>
    <div className="field"><label htmlFor="partner-email">Email *</label><input id="partner-email" name="email" type="email" required autoComplete="email" /></div>
    <div className="field"><label htmlFor="partner-experience">Experience (years)</label><input id="partner-experience" name="experience" type="number" min="0" step="1" /></div>
    <div className="field field-full"><label htmlFor="partner-message">Message</label><textarea id="partner-message" name="message" /></div>
    <div className="honeypot" aria-hidden="true"><label htmlFor="partner-website">Leave blank</label><input id="partner-website" name="website" tabIndex={-1} autoComplete="off" /></div>
  </div><button className="button button-primary" type="submit">Register as partner <span aria-hidden="true"><ArrowRightIcon /></span></button><p className="form-status" role="status" aria-live="polite">{status}</p></form>;
}
