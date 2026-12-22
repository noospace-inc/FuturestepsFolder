import type { ReactNode } from "react";
import { Breadcrumb } from "@frontend/components/foundation";
export function LegalDocument({ title, children }: { title: string; children: ReactNode }) {
  return <><section className="guide-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: title }]} /><p className="eyebrow">Legal &amp; Policy</p><h1 className="display">{title}</h1></div></section><section className="guide-section"><div className="container legal-layout"><nav className="legal-toc" aria-label="On this page"><p className="eyebrow">On this page</p><ol>{["Overview", "Information and use", "Contact"].map((item, index) => <li key={item}><a href={`#legal-${index + 1}`}>{item}</a></li>)}</ol></nav><article className="legal-copy">{children}</article></div></section></>;
}
