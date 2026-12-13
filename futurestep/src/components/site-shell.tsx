"use client";

import { ArrowUpRightIcon, ArrowRightIcon, ChevronDownIcon, MinusIcon, PlusIcon, CloseIcon } from "@/components/icons";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type HTMLAttributes } from "react";
import siteData from "@/data/site.json";

const courses = siteData.courses;
const states = siteData.destinations.map((destination) => destination.name);
const courseSlugs: Record<string, string> = { "Allied Health Science": "allied-health-science", "Arts & Science": "arts-science", "Hotel Management": "hotel-management" };
const courseHref = (course: string) => `/courses/${courseSlugs[course] ?? course.toLowerCase().replace(/\s+/g, "-")}`;
const stateHref = (state: string) => `/study-in-india/${state === "Bengaluru" ? "karnataka-bengaluru" : state.toLowerCase().replace(/\s+/g, "-")}`;
const phoneHref = siteData.contact.phone ? `tel:${siteData.contact.phone}` : "#contact";
const emailHref = siteData.contact.email ? `mailto:${siteData.contact.email}` : "#contact";
const whatsappHref = siteData.contact.whatsapp ? `https://wa.me/${siteData.contact.whatsapp.replace(/\D/g, "")}` : "#contact";
const instagramHref = siteData.contact.instagram || "#contact";
const navItems = ["About Us", "Courses", "Study in India", "Student Services", "Partner With Us", "Contact Us"];
const footerGroups = [
  { title: "About", links: ["Our approach", "Student guidance", "Partner with us"] },
  { title: "Courses", links: courses.slice(0, 5) },
  { title: "Study in India", links: states },
  { title: "Support", links: ["Student services", "Blog", "FAQs", "Privacy Policy", "Terms & Conditions"] },
];

function BrandLogo({ priority = false }: { priority?: boolean }) {
  return (
    <Image
      src="/images/Logo copy.png"
      alt="Future Step Global Edu Services"
      width={2000}
      height={2000}
      sizes="(max-width: 640px) 80px, 140px"
      quality={75}
      priority={priority}
      className="brand-logo"
    />
  );
}

export function SiteHeader({ onEnquire }: { onEnquire: () => void }) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const update = () => setCompact(window.scrollY > 24);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", mobileOpen);
    return () => document.body.classList.remove("menu-open");
  }, [mobileOpen]);

  const openEnquiry = () => { setMobileOpen(false); onEnquire(); };
  return <>
    <div className="utility-bar">
      <div className="container utility-inner">
        <div className="utility-contact">
          <a href={phoneHref} className="utility-link"><span>Call</span><strong>{siteData.contact.phone || "Phone details pending"}</strong></a>
          <a href={whatsappHref} className="utility-link"><span>WhatsApp</span><strong>{siteData.contact.whatsapp ? "Message us" : "Details pending"}</strong></a>
          <a href={emailHref} className="utility-link"><span>Email</span><strong>{siteData.contact.email || "Email details pending"}</strong></a>
        </div>
        <div className="utility-actions"><a href="/contact-us">Request Brochure</a><button onClick={openEnquiry}>Enquire Now <span aria-hidden="true"><ArrowUpRightIcon /></span></button></div>
      </div>
    </div>
    <header className={`site-header${compact ? " is-compact" : ""}`}>
      <div className="container header-inner">
        <Link href="/" className="brand-link"><BrandLogo priority /></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/">Home</Link>
          {navItems.map((item) => item === "Courses" || item === "Study in India" ? <button key={item} aria-expanded={activeMenu === item} onMouseEnter={() => setActiveMenu(item)} onFocus={() => setActiveMenu(item)} onClick={() => setActiveMenu(activeMenu === item ? null : item)}>{item}<span className="chevron" aria-hidden="true"><ChevronDownIcon /></span></button> : <Link key={item} href={item === "Contact Us" ? "/contact-us" : item === "About Us" ? "/about-us" : item === "Student Services" ? "/student-services" : item === "Partner With Us" ? "/partner-with-us" : "#"}>{item}</Link>)}
        </nav>
        <button className="button button-primary header-cta" onClick={openEnquiry}>Apply / Enquire Now</button>
        <button className="menu-toggle" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}><span /><span /></button>
      </div>
      {activeMenu && <div className="mega-menu" onMouseLeave={() => setActiveMenu(null)} onKeyDown={(event) => { if (event.key === "Escape") setActiveMenu(null); }}>
        <div className="container mega-inner">
          <div><p className="eyebrow">{activeMenu === "Courses" ? "Find your path" : "Study destinations"}</p><h2 className="display">{activeMenu === "Courses" ? "Explore courses" : "Study in India"}</h2></div>
          {activeMenu === "Courses" ? <ul className="mega-course-list">{courses.map((course, index) => <li key={course}><span className="mega-index">{String(index + 1).padStart(2, "0")}</span><Link href={courseHref(course)}>{course}<span aria-hidden="true"><ArrowUpRightIcon /></span></Link></li>)}</ul> : <ul className="mega-state-list">{states.map((state) => <li key={state}><Link href={stateHref(state)}>{state}<span>College directory pending</span><b aria-hidden="true"><ArrowUpRightIcon /></b></Link></li>)}</ul>}
        </div>
      </div>}
      {mobileOpen && <nav className="mobile-menu" aria-label="Mobile navigation">
        <div className="mobile-menu-scroll"><Link className="mobile-home" href="/" onClick={() => setMobileOpen(false)}>Home</Link>
          {navItems.map((item) => {
            if (item === "Courses" || item === "Study in India") {
              return <section className="mobile-nav-group" key={item}><button aria-expanded={mobileSubmenu === item} onClick={() => setMobileSubmenu(mobileSubmenu === item ? null : item)}>{item}<span>{mobileSubmenu === item ? <MinusIcon /> : <PlusIcon />}</span></button>{mobileSubmenu === item && <ul>{(item === "Courses" ? courses : states).map((entry) => <li key={entry}><Link href={item === "Courses" ? courseHref(entry) : stateHref(entry)} onClick={() => setMobileOpen(false)}>{entry}{item === "Study in India" && <small>College directory pending</small>}</Link></li>)}</ul>}</section>;
            }
            return <Link className="mobile-link" key={item} href={item === "Contact Us" ? "/contact-us" : item === "About Us" ? "/about-us" : item === "Student Services" ? "/student-services" : item === "Partner With Us" ? "/partner-with-us" : "#"} onClick={() => setMobileOpen(false)}>{item}<span aria-hidden="true"><ArrowUpRightIcon /></span></Link>;
          })}
        </div><button onClick={openEnquiry} className="button button-primary mobile-enquire">Apply / Enquire Now</button>
      </nav>}
    </header>
  </>;
}

export function SiteFooter() {
  return <footer className="site-footer" id="contact">
    <div className="footer-copper-line" />
    <div className="container footer-main">
      <div className="footer-brand"><div className="footer-logo-plate"><BrandLogo /></div><p>{siteData.brand}</p><address>Address details pending<br />Tamil Nadu · Puducherry · Bengaluru</address><div className="footer-contact"><a href={phoneHref}>{siteData.contact.phone || "Phone details pending"}</a><a href={emailHref}>{siteData.contact.email || "Email details pending"}</a><a href={whatsappHref}>WhatsApp {siteData.contact.whatsapp ? <ArrowUpRightIcon /> : "· details pending"}</a></div><div className="social-links"><span>Instagram — REPLACE profile link</span><span>LinkedIn — REPLACE profile link</span></div></div>
      <div className="footer-links">{footerGroups.map((group) => <div key={group.title}><p className="footer-heading">{group.title}</p><ul>{group.links.map((link) => <li key={link}><Link href={group.title === "Courses" ? courseHref(link) : group.title === "Study in India" ? stateHref(link) : link === "FAQs" ? "/faqs" : link === "Blog" ? "/blog" : link === "Privacy Policy" ? "/privacy-policy" : link === "Terms & Conditions" ? "/terms-and-conditions" : link === "Partner with us" ? "/partner-with-us" : link === "Student services" ? "/student-services" : group.title === "About" ? "/about-us" : "/contact-us"}>{link}</Link></li>)}</ul></div>)}</div>
    </div>
    <div className="container footer-bottom"><span>© Future Step Global Edu Services</span><span>Guidance for your next step.</span></div>
  </footer>;
}

export function EnquiryDrawer({ open, onClose, onOpen, prefillCollege = "" }: { open: boolean; onClose: () => void; onOpen: () => void; prefillCollege?: string }) {
  const [status, setStatus] = useState("");
  const drawerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("button, input, select, textarea")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { onClose(); return; }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const items = [...drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      if (!items.length) return;
      const first = items[0]; const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", onKeyDown); previousFocus?.focus(); };
  }, [open, onClose]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setStatus("Sending your enquiry…");
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (response.ok) { window.location.assign("/thank-you/enquiry"); return; }
      setStatus(result.error ?? "Please check the form and try again.");
    } catch { setStatus("We could not send your enquiry. Please try again."); }
  }
  const wa = whatsappHref;
  return <>
    <div className="floating-actions"><a href={wa} target={siteData.contact.whatsapp ? "_blank" : undefined} rel="noreferrer" className="whatsapp-action">WhatsApp <span aria-hidden="true"><ArrowUpRightIcon /></span></a><a href={instagramHref} target={siteData.contact.instagram ? "_blank" : undefined} rel="noreferrer" className="instagram-action">Instagram <span aria-hidden="true"><ArrowUpRightIcon /></span></a><button className="enquire-tab" onClick={onOpen}>Enquire Now <span aria-hidden="true"><ArrowUpRightIcon /></span></button></div>
    <div className="mobile-action-bar"><a href={phoneHref} aria-label="Call Future Step" aria-disabled={!siteData.contact.phone}>Call</a><a href={wa} target={siteData.contact.whatsapp ? "_blank" : undefined} rel="noreferrer">WhatsApp</a><button onClick={onOpen}>Enquire Now</button></div>
    {open && <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <aside ref={drawerRef} className="enquiry-drawer" role="dialog" aria-modal="true" aria-labelledby="enquiry-heading"><div className="drawer-top"><div><p className="eyebrow">Start a conversation</p><h2 id="enquiry-heading" className="display">Enquire now</h2></div><button className="drawer-close" onClick={onClose} aria-label="Close enquiry form"><CloseIcon /></button></div>
        <form className="enquiry-form" onSubmit={submit}>
          <div className="form-grid"><Field label="Name" name="name" required autoComplete="name"/><Field label="Phone" name="phone" type="tel" required autoComplete="tel"/><Field label="Email" name="email" type="email" autoComplete="email"/><Field label="Course interested in" name="course" as="select" options={["MBBS", "BDS", "Engineering", "Nursing", "Law", "Other"]}/><Field label="College interested in" name="college" defaultValue={prefillCollege}/><Field label="Preferred state" name="state" as="select" options={states}/><Field label="Class 12 percentage" name="marks" inputMode="decimal"/><Field label="Message" name="message" as="textarea" className="field-full"/><div className="honeypot" aria-hidden="true"><label htmlFor="website">Leave this field blank</label><input id="website" name="website" tabIndex={-1} autoComplete="off"/></div></div>
          <label className="consent-row"><input type="checkbox" name="consent" required/><span>I agree to be contacted about my education enquiry.</span></label><button className="button button-primary" type="submit">Send enquiry <span aria-hidden="true"><ArrowUpRightIcon /></span></button><p className="form-status" role="status" aria-live="polite">{status}</p>
        </form>
      </aside>
    </div>}
  </>;
}

function Field({ label, name, type = "text", required = false, autoComplete, inputMode, as = "input", options = [], className = "", defaultValue = "" }: { label: string; name: string; type?: string; required?: boolean; autoComplete?: string; inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"]; as?: "input" | "select" | "textarea"; options?: string[]; className?: string; defaultValue?: string }) {
  return <div className={`field ${className}`}><label htmlFor={`enquiry-${name}`}>{label}{required && <span aria-hidden="true"> *</span>}</label>{as === "select" ? <select id={`enquiry-${name}`} name={name} defaultValue=""><option value="">Select {label.toLowerCase()}</option>{options.map((option) => <option key={option}>{option}</option>)}</select> : as === "textarea" ? <textarea id={`enquiry-${name}`} name={name} defaultValue={defaultValue} /> : <input id={`enquiry-${name}`} name={name} type={type} required={required} autoComplete={autoComplete} inputMode={inputMode} defaultValue={defaultValue} />}</div>;
}
