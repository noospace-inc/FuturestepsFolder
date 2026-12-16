"use client";

import { ArrowUpRightIcon, ArrowRightIcon, MinusIcon, PlusIcon } from "@/components/icons";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { buildEnquiryWhatsAppUrl } from "@/lib/whatsapp";

export function SectionHeader({ number, label, before, accent, after = "" }: { number: string; label: string; before: string; accent: string; after?: string }) {
  return <header className="section-header"><div className="section-kicker"><span className="section-number">{number}</span><span className="eyebrow">{label}</span></div><h2 className="display section-title">{before} <span className="accent-word">{accent}</span>{after ? ` ${after}` : ""}</h2></header>;
}

export function StatRow({ items }: { items: { value: number | string; suffix?: string; label: string }[] }) {
  return <div className="stat-row">{items.map((item) => <div className="stat-item" key={item.label}><p className="stat-value"><CountValue value={item.value} suffix={item.suffix} /></p><p className="stat-label">{item.label}</p></div>)}</div>;
}

export function AdmissionTimeline({ steps, note }: { steps: string[]; note?: string }) {
  return <><ol className="admission-timeline">{steps.map((step, index) => <li key={step}><span className="timeline-node" /><span className="timeline-number">{String(index + 1).padStart(2, "0")}</span><strong>{step}</strong></li>)}</ol>{note && <p className="timeline-note">{note}</p>}</>;
}

function CountValue({ value, suffix = "" }: { value: number | string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof value !== "number") { node.textContent = value; return; }
    let frame = 0;
    const animate = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { node.textContent = `${value}${suffix}`; return; }
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 850, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        node.textContent = `${Math.round(value * eased)}${suffix}`;
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { observer.disconnect(); animate(); } }, { threshold: .25 });
    observer.observe(node);
    return () => { observer?.disconnect(); cancelAnimationFrame(frame); };
  }, [value, suffix]);
  const isPlaceholder = typeof value === "string" && /REPLACE|CONFIRM|PENDING/i.test(value);
  return <span className={isPlaceholder ? "stat-pending" : undefined} ref={ref}>{typeof value === "number" ? `0${suffix}` : value}</span>;
}

export function RuledList({ items }: { items: { title: string; text: string }[] }) {
  return <ol className="ruled-list">{items.map((item, i) => <li key={item.title}><span className="ruled-index">{String(i + 1).padStart(2, "0")}</span><div><h3>{item.title}</h3><p>{item.text}</p></div><span className="ruled-arrow" aria-hidden="true"><ArrowUpRightIcon /></span></li>)}</ol>;
}

export function SplitPanel({ imageLabel, imageAlt, title, children, flip = false }: { imageLabel: string; imageAlt: string; title: string; children: ReactNode; flip?: boolean }) {
  return <section className={`split-panel${flip ? " is-flipped" : ""}`}><div className="split-image" role="img" aria-label={imageAlt}><span>REPLACE: {imageLabel}</span></div><div className="split-copy"><p className="eyebrow">Future Step Global Edu Services</p><h2 className="display">{title}</h2><div>{children}</div></div></section>;
}

export function FullBleedBand({ imageLabel, imageAlt, eyebrow, title, action }: { imageLabel: string; imageAlt: string; eyebrow: string; title: string; action: string }) {
  return <section className="full-bleed-band" role="img" aria-label={imageAlt}><div className="band-placeholder">REPLACE: {imageLabel}</div><div className="band-content"><p className="eyebrow">{eyebrow}</p><h2 className="display">{title}</h2><a href="#contact" className="text-link">{action} <span aria-hidden="true"><ArrowRightIcon /></span></a></div></section>;
}

export function Marquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return <div className="marquee-wrap" aria-label="Partner institutions"><div className="marquee-track">{doubled.map((item, i) => <span className="marquee-item" key={`${item}-${i}`} aria-hidden={i >= items.length}>{item}<i /></span>)}</div></div>;
}

export function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return <div className="accordion">{items.map((item, i) => <section className="accordion-item" key={item.question}><h3><button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}><span className="accordion-index">{String(i + 1).padStart(2, "0")}</span>{item.question}<span className="accordion-mark" aria-hidden="true">{open === i ? <MinusIcon /> : <PlusIcon />}</span></button></h3>{open === i && <div className="accordion-answer"><p>{item.answer}</p></div>}</section>)}</div>;
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://futurestep.example";
  const jsonLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.label, ...(index < items.length - 1 && item.href ? { item: new URL(item.href, siteUrl).toString() } : {}) })) };
  return <><nav aria-label="Breadcrumb" className="breadcrumb"><ol>{items.map((item, i) => <li key={item.label}>{i > 0 && <span aria-hidden="true">/</span>}{item.href && i < items.length - 1 ? <a href={item.href}>{item.label}</a> : <span aria-current={i === items.length - 1 ? "page" : undefined}>{item.label}</span>}</li>)}</ol></nav><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} /></>;
}

export function Tabs({ tabs }: { tabs: { label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  return <div className="tabs"><div className="tab-list" role="tablist">{tabs.map((tab, i) => <button key={tab.label} id={`tab-${i}`} role="tab" aria-selected={active === i} aria-controls={`tabpanel-${i}`} onClick={() => setActive(i)}>{tab.label}</button>)}</div>{tabs.map((tab, i) => active === i && <div id={`tabpanel-${i}`} key={tab.label} role="tabpanel" aria-labelledby={`tab-${i}`}>{tab.content}</div>)}</div>;
}

export function DataTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return <div className="data-table-wrap"><table className="data-table"><thead><tr>{headers.map((header) => <th scope="col" key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td data-label={headers[j]} key={j}>{cell}</td>)}</tr>)}</tbody></table></div>;
}

export function EnquiryForm() {
  const [status, setStatus] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = event.currentTarget; const payload = Object.fromEntries(new FormData(form).entries()); setStatus("Sending…"); try { const response = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); const result = await response.json(); if (response.ok) { window.location.assign(buildEnquiryWhatsAppUrl(payload)); return; } setStatus(result.error ?? "Please review the form and try again."); } catch { setStatus("Unable to send right now. Please try again."); } }
  return <form className="enquiry-form style-enquiry-form" onSubmit={submit}><div className="form-grid"><div className="field"><label htmlFor="style-name">Name *</label><input id="style-name" name="name" required autoComplete="name" /></div><div className="field"><label htmlFor="style-phone">Phone *</label><input id="style-phone" type="tel" name="phone" required autoComplete="tel" /></div><div className="field"><label htmlFor="style-email">Email</label><input id="style-email" type="email" name="email" autoComplete="email" /></div><div className="field"><label htmlFor="style-course">Course interested in</label><select id="style-course" name="course"><option value="">Select a course</option>{["MBBS", "BDS", "Engineering", "Nursing", "Law", "Other"].map((x) => <option key={x}>{x}</option>)}</select></div><div className="field"><label htmlFor="style-state">Preferred state</label><select id="style-state" name="state"><option value="">Select a state</option>{["Tamil Nadu", "Puducherry", "Bengaluru"].map((x) => <option key={x}>{x}</option>)}</select></div><div className="field"><label htmlFor="style-marks">Class 12 percentage</label><input id="style-marks" name="marks" inputMode="decimal" /></div><div className="field field-full"><label htmlFor="style-message">Message</label><textarea id="style-message" name="message" /></div><div className="honeypot"><label htmlFor="style-website">Leave blank</label><input id="style-website" name="website" tabIndex={-1} autoComplete="off" /></div></div><label className="consent-row"><input type="checkbox" name="consent" required /><span>I agree to be contacted about my education enquiry.</span></label><button className="button button-primary" type="submit">Send enquiry <span aria-hidden="true"><ArrowUpRightIcon /></span></button><p role="status" className="form-status">{status}</p></form>;
}
