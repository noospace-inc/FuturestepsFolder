"use client";

import { ArrowUpRightIcon, ArrowRightIcon, ChevronDownIcon, MinusIcon, PlusIcon, CloseIcon } from "@/components/icons";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type HTMLAttributes } from "react";
import siteData from "@/data/site.json";
import { abroadDestinations } from "@/data/abroad";
import { buildEnquiryWhatsAppUrl } from "@/lib/whatsapp";

const courses = siteData.courses;
const states = siteData.destinations.map((destination) => destination.name);
const studyInIndiaPrograms = [
  { name: "MBBS", href: "/courses/medical", count: 108 },
  { name: "BDS", href: "/courses/dental", count: 30 },
  { name: "Engineering", href: "/courses/engineering", count: 129 },
];
const studySubRegions = ["Tamil Nadu", "Puducherry", "Bengaluru"];
const courseSlugs: Record<string, string> = { "Allied Health Science": "allied-health-science", "Arts & Science": "arts-science", "Hotel Management": "hotel-management" };
const courseHref = (course: string) => `/courses/${courseSlugs[course] ?? course.toLowerCase().replace(/\s+/g, "-")}`;
const stateHref = (state: string) => `/study-in-india/${state === "Bengaluru" ? "karnataka-bengaluru" : state.toLowerCase().replace(/\s+/g, "-")}`;
const phoneHref = siteData.contact.phone ? `tel:${siteData.contact.phone}` : "#contact";
const emailHref = siteData.contact.email ? `mailto:${siteData.contact.email}` : "#contact";
const whatsappHref = siteData.contact.whatsapp ? `https://wa.me/${siteData.contact.whatsapp.replace(/\D/g, "")}` : "#contact";
const instagramHref = siteData.contact.instagram || "#contact";
const facebookHref = siteData.contact.facebook || "#contact";
const xHref = siteData.contact.x || "#contact";
const navItems = ["About Us", "Courses", "Study in India", "Study in Abroad", "Student Services", "Partner With Us", "Contact Us"];
const footerGroups = [
  { title: "About", links: ["Our approach", "Student guidance", "Partner with us"] },
  { title: "Courses", links: courses.slice(0, 5) },
  { title: "Study in India", links: states },
  { title: "Support", links: ["Student services", "Blog", "FAQs", "Privacy Policy", "Terms & Conditions"] },
];

function AbroadFlag({ code }: { code: string }) {
  return (
    <span className="mega-abroad-flag" aria-hidden="true">
      {code === "RU" && <svg viewBox="0 0 24 24"><rect width="24" height="8" y="0" fill="#ffffff" /><rect width="24" height="8" y="8" fill="#0039A6" /><rect width="24" height="8" y="16" fill="#D52B1E" /></svg>}
      {code === "GE" && <svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#ffffff" /><rect x="10" width="4" height="24" fill="#FF0000" /><rect y="10" width="24" height="4" fill="#FF0000" /><rect x="4" y="3" width="2" height="4" fill="#FF0000" /><rect x="3" y="4" width="4" height="2" fill="#FF0000" /><rect x="18" y="3" width="2" height="4" fill="#FF0000" /><rect x="17" y="4" width="4" height="2" fill="#FF0000" /><rect x="4" y="17" width="2" height="4" fill="#FF0000" /><rect x="3" y="18" width="4" height="2" fill="#FF0000" /><rect x="18" y="17" width="2" height="4" fill="#FF0000" /><rect x="17" y="18" width="4" height="2" fill="#FF0000" /></svg>}
      {code === "UZ" && <svg viewBox="0 0 24 24"><rect width="24" height="7.5" y="0" fill="#0099B5" /><rect width="24" height="1" y="7.5" fill="#CE1126" /><rect width="24" height="7" y="8.5" fill="#ffffff" /><rect width="24" height="1" y="15.5" fill="#CE1126" /><rect width="24" height="7.5" y="16.5" fill="#1EB53A" /></svg>}
      {code === "KZ" && <svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#00AFCA" /><circle cx="12" cy="12" r="5" fill="#FEC50C" /></svg>}
      {code === "KG" && <svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#E8112D" /><circle cx="12" cy="12" r="5" fill="#FFEF00" /></svg>}
      {code === "TJ" && <svg viewBox="0 0 24 24"><rect width="24" height="7" y="0" fill="#CC0000" /><rect width="24" height="10" y="7" fill="#ffffff" /><rect width="24" height="7" y="17" fill="#006600" /><circle cx="12" cy="12" r="2.2" fill="#F8C300" /></svg>}
      {code === "PH" && <svg viewBox="0 0 24 24"><rect width="24" height="12" y="0" fill="#0038A8" /><rect width="24" height="12" y="12" fill="#CE1126" /><polygon points="0,0 11,12 0,24" fill="#ffffff" /><circle cx="4.2" cy="12" r="2.2" fill="#FCD116" /></svg>}
    </span>
  );
}

function BrandLogo({ priority = false }: { priority?: boolean }) {
  const [logoSrc, setLogoSrc] = useState("/images/Logo copy.png");

  useEffect(() => {
    let active = true;
    fetch("/api/site-settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { logoUrl?: string } | null) => {
        if (active && data?.logoUrl) setLogoSrc(data.logoUrl);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (logoSrc.startsWith("data:")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoSrc} alt="Future Step Global Edu Services" className="brand-logo" />;
  }

  return (
    <Image
      src={logoSrc}
      alt="Future Step Global Edu Services"
      width={2000}
      height={2000}
      sizes="(max-width: 640px) 80px, 140px"
      quality={75}
      priority={priority}
      unoptimized={logoSrc !== "/images/Logo copy.png"}
      className="brand-logo"
    />
  );
}

export function SiteHeader({ onEnquire }: { onEnquire: () => void }) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [activeStudyProgram, setActiveStudyProgram] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<string | null>(null);
  const [mobileStudyProgram, setMobileStudyProgram] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      setCompact((prev) => (prev ? y > 20 : y > 80));
    };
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
          <a href={siteData.contact.website} target="_blank" rel="noreferrer" className="utility-link"><span>Website</span><strong>futurestepsedu.in</strong></a>
        </div>
        <div className="utility-actions"><a href="/contact-us">Request Brochure</a><button onClick={openEnquiry}>Enquire Now <span aria-hidden="true"><ArrowUpRightIcon /></span></button></div>
      </div>
    </div>
    <header className={`site-header${compact ? " is-compact" : ""}`}>
      <div className="container header-inner">
        <Link href="/" className="brand-link" onClick={() => { setActiveMenu(null); setMobileOpen(false); }}><BrandLogo priority /></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/">Home</Link>
          {navItems.map((item) => item === "Courses" || item === "Study in India" || item === "Study in Abroad" ? <button key={item} aria-expanded={activeMenu === item} onMouseEnter={() => setActiveMenu(item)} onFocus={() => setActiveMenu(item)} onClick={() => setActiveMenu(activeMenu === item ? null : item)}>{item}<span className="chevron" aria-hidden="true"><ChevronDownIcon /></span></button> : <Link key={item} href={item === "Contact Us" ? "/contact-us" : item === "About Us" ? "/about-us" : item === "Student Services" ? "/student-services" : item === "Partner With Us" ? "/partner-with-us" : "#"}>{item}</Link>)}
        </nav>
        <button className="button button-primary header-cta" onClick={openEnquiry}>Apply / Enquire Now</button>
        <button className="menu-toggle" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}><span /><span /></button>
      </div>
      {activeMenu && <div className="mega-menu" onMouseLeave={() => setActiveMenu(null)} onKeyDown={(event) => { if (event.key === "Escape") setActiveMenu(null); }}>
        <div className="container mega-inner">
          <div><p className="eyebrow">{activeMenu === "Courses" ? "Find your path" : activeMenu === "Study in Abroad" ? "Top destinations" : "Study destinations"}</p><h2 className="display">{activeMenu === "Courses" ? "Explore courses" : activeMenu === "Study in Abroad" ? "Study in Abroad" : "Study in India"}</h2></div>
          {activeMenu === "Courses" ? <ul className="mega-course-list">{courses.map((course, index) => <li key={course}><span className="mega-index">{String(index + 1).padStart(2, "0")}</span><Link href={courseHref(course)} onClick={() => setActiveMenu(null)}>{course}<span aria-hidden="true"><ArrowUpRightIcon /></span></Link></li>)}</ul> : activeMenu === "Study in Abroad" ? <ul className="mega-abroad-list">{abroadDestinations.map((dest) => <li key={dest.slug}><Link href={`/study-abroad/${dest.slug}`} onClick={() => setActiveMenu(null)}><AbroadFlag code={dest.code} /><span>{dest.name}</span><b aria-hidden="true"><ArrowUpRightIcon /></b></Link></li>)}</ul> : <ul className="mega-state-list">{studyInIndiaPrograms.map((program) => { const isOpen = activeStudyProgram === program.name; return <li key={program.name} className={`mega-state-item${isOpen ? " is-open" : ""}`} onMouseEnter={() => setActiveStudyProgram(program.name)} onMouseLeave={() => setActiveStudyProgram(null)}><button type="button" className="mega-state-main" aria-expanded={isOpen} onClick={() => setActiveStudyProgram(isOpen ? null : program.name)}>{program.name}<b aria-hidden="true"><ChevronDownIcon /></b></button><div className="mega-suboptions">{studySubRegions.map((region) => <Link key={region} href={`${program.href}?state=${encodeURIComponent(region)}`} onClick={() => { setActiveMenu(null); setActiveStudyProgram(null); }}>{region}</Link>)}</div></li>; })}</ul>}
        </div>
      </div>}
      {mobileOpen && <nav className="mobile-menu" aria-label="Mobile navigation">
        <div className="mobile-menu-scroll"><Link className="mobile-home" href="/" onClick={() => setMobileOpen(false)}>Home</Link>
          {navItems.map((item) => {
            if (item === "Courses" || item === "Study in India" || item === "Study in Abroad") {
              return <section className="mobile-nav-group" key={item}><button aria-expanded={mobileSubmenu === item} onClick={() => setMobileSubmenu(mobileSubmenu === item ? null : item)}>{item}<span>{mobileSubmenu === item ? <MinusIcon /> : <PlusIcon />}</span></button>{mobileSubmenu === item && <ul>{item === "Courses" ? courses.map((entry) => <li key={entry}><Link href={courseHref(entry)} onClick={() => setMobileOpen(false)}>{entry}</Link></li>) : item === "Study in Abroad" ? abroadDestinations.map((dest) => <li key={dest.slug}><Link href={`/study-abroad/${dest.slug}`} className="mobile-abroad-link" onClick={() => setMobileOpen(false)}><AbroadFlag code={dest.code} /><span>{dest.name}</span></Link></li>) : studyInIndiaPrograms.map((program) => { const isOpen = mobileStudyProgram === program.name; return <li key={program.name} className="mobile-study-item"><button type="button" className="mobile-study-trigger" aria-expanded={isOpen} onClick={() => setMobileStudyProgram(isOpen ? null : program.name)}><span>{program.name}</span></button>{isOpen && <div className="mobile-suboptions">{studySubRegions.map((region) => <Link key={region} href={`${program.href}?state=${encodeURIComponent(region)}`} onClick={() => { setMobileOpen(false); setMobileStudyProgram(null); }}>{region}</Link>)}</div>}</li>; })}</ul>}</section>;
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
      <div className="footer-brand"><Link href="/" className="footer-logo-plate" aria-label="Future Step Global Edu Services Home"><BrandLogo /></Link><p>{siteData.brand}</p><address>{siteData.contact.address}</address><div className="footer-contact"><a href={phoneHref}>{siteData.contact.phone}</a><a href={siteData.contact.website} target="_blank" rel="noreferrer">futurestepsedu.in</a><a href={whatsappHref} target="_blank" rel="noreferrer">WhatsApp · {siteData.contact.whatsapp} <ArrowUpRightIcon /></a></div><div className="social-links"><a href={instagramHref} target="_blank" rel="noreferrer">Instagram</a><a href={siteData.contact.facebook} target="_blank" rel="noreferrer">Facebook</a></div></div>
      <div className="footer-links">{footerGroups.map((group) => <div key={group.title}><p className="footer-heading">{group.title}</p><ul>{group.links.map((link) => <li key={link}><Link href={group.title === "Courses" ? courseHref(link) : group.title === "Study in India" ? stateHref(link) : link === "FAQs" ? "/faqs" : link === "Blog" ? "/blog" : link === "Privacy Policy" ? "/privacy-policy" : link === "Terms & Conditions" ? "/terms-and-conditions" : link === "Partner with us" ? "/partner-with-us" : link === "Student services" ? "/student-services" : group.title === "About" ? "/about-us" : "/contact-us"}>{link}</Link></li>)}</ul></div>)}</div>
    </div>
    <div className="container footer-bottom"><span>© Future Step Global Edu Services</span><span>Developed by <a href="https://noospace.in/" target="_blank" rel="noreferrer"><strong>Noospace</strong></a></span></div>
  </footer>;
}

export function EnquiryDrawer({
  open,
  onClose,
  onOpen,
  prefillCollege = "",
  prefillCourse = "",
  downloadPdfOnSuccess = false,
}: {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  prefillCollege?: string;
  prefillCourse?: string;
  downloadPdfOnSuccess?: boolean;
}) {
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
    const params = new URLSearchParams(window.location.search);
    const payload = {
      ...Object.fromEntries(new FormData(form).entries()),
      sourcePage: window.location.pathname,
      utmSource: params.get("utm_source") ?? "",
      utmMedium: params.get("utm_medium") ?? "",
      utmCampaign: params.get("utm_campaign") ?? "",
    };
    try {
      const response = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (response.ok) {
        if (downloadPdfOnSuccess) {
          onClose();
          const cleanup = () => document.body.classList.remove("print-college-list");
          document.body.classList.add("print-college-list");
          window.addEventListener("afterprint", cleanup, { once: true });
          window.setTimeout(() => window.print(), 180);
          return;
        }
        window.location.assign(buildEnquiryWhatsAppUrl(payload));
        return;
      }
      setStatus(result.error ?? "Please check the form and try again.");
    } catch { setStatus("We could not send your enquiry. Please try again."); }
  }
  const wa = whatsappHref;
  return <>
    <div className="floating-actions" aria-label="Quick actions">
      <a href={wa} target={siteData.contact.whatsapp ? "_blank" : undefined} rel="noreferrer" className="whatsapp-action" aria-label="WhatsApp" title="WhatsApp">
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" d="M16.01 4C9.39 4 4 9.38 4 16c0 2.13.56 4.21 1.62 6.04L4 28l6.13-1.6A11.96 11.96 0 0 0 16 28h.01C22.62 28 28 22.62 28 16c0-3.2-1.25-6.21-3.51-8.48A11.9 11.9 0 0 0 16.01 4Zm0 21.97h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.64.95.97-3.55-.24-.37A9.88 9.88 0 0 1 6.03 16c0-5.5 4.48-9.98 9.98-9.98 2.67 0 5.17 1.04 7.06 2.93A9.92 9.92 0 0 1 25.98 16c0 5.5-4.48 9.97-9.97 9.97Zm5.47-7.47c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.18-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.05 1.02-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.11 3.23 5.12 4.53.72.31 1.28.5 1.71.63.72.23 1.37.2 1.89.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>
      </a>
      <button type="button" className="enquire-tab" onClick={onOpen} aria-label="Enquire Now" title="Enquire Now">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8A2.5 2.5 0 0 1 17.5 17H9l-4.5 3.5V17H6.5A2.5 2.5 0 0 1 4 14.5v-8Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"/><path d="M8.5 9.5h7M8.5 12.5h4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"/></svg>
      </button>
      <a href={instagramHref} target={siteData.contact.instagram ? "_blank" : undefined} rel="noreferrer" className="instagram-action" aria-label="Instagram" title="Instagram">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.9"/><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.9"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/></svg>
      </a>
      <a href={facebookHref} target={siteData.contact.facebook ? "_blank" : undefined} rel="noreferrer" className="facebook-action" aria-label="Facebook" title="Facebook">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8.1h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3Z"/></svg>
      </a>
      <a href={xHref} target={siteData.contact.x ? "_blank" : undefined} rel="noreferrer" className="x-action" aria-label="X" title="X">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"/></svg>
      </a>
    </div>
    {open && <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <aside ref={drawerRef} className="enquiry-drawer" role="dialog" aria-modal="true" aria-labelledby="enquiry-heading"><div className="drawer-top"><div><p className="eyebrow">{downloadPdfOnSuccess ? "Download college list (PDF)" : "Start a conversation"}</p><h2 id="enquiry-heading" className="display">{downloadPdfOnSuccess ? "Fill course details to download" : "Enquire now"}</h2></div><button className="drawer-close" onClick={onClose} aria-label="Close enquiry form"><CloseIcon /></button></div>
        <form key={`${prefillCourse}-${prefillCollege}-${downloadPdfOnSuccess}`} className="enquiry-form" onSubmit={submit}>
          <div className="form-grid"><Field label="Name" name="name" required autoComplete="name"/><Field label="Phone" name="phone" type="tel" required autoComplete="tel"/><Field label="Email" name="email" type="email" autoComplete="email"/><Field label="Course interested in" name="course" as="select" defaultValue={prefillCourse} options={["MBBS", "BDS", "Engineering", "Nursing", "Law", "Other"]}/><Field label="College interested in" name="college" defaultValue={prefillCollege}/><Field label="Preferred state" name="state" as="select" options={states}/><Field label="Class 12 percentage" name="marks" inputMode="decimal"/><Field label="Message" name="message" as="textarea" className="field-full"/><div className="honeypot" aria-hidden="true"><label htmlFor="website">Leave this field blank</label><input id="website" name="website" tabIndex={-1} autoComplete="off"/></div></div>
          <label className="consent-row"><input type="checkbox" name="consent" required/><span>I agree to be contacted about my education enquiry.</span></label><button className="button button-primary" type="submit">{downloadPdfOnSuccess ? "Submit & Download PDF" : "Send enquiry"} <span aria-hidden="true"><ArrowUpRightIcon /></span></button><p className="form-status" role="status" aria-live="polite">{status}</p>
        </form>
      </aside>
    </div>}
  </>;
}

function Field({ label, name, type = "text", required = false, autoComplete, inputMode, as = "input", options = [], className = "", defaultValue = "" }: { label: string; name: string; type?: string; required?: boolean; autoComplete?: string; inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"]; as?: "input" | "select" | "textarea"; options?: string[]; className?: string; defaultValue?: string }) {
  return <div className={`field ${className}`}><label htmlFor={`enquiry-${name}`}>{label}{required && <span aria-hidden="true"> *</span>}</label>{as === "select" ? <select id={`enquiry-${name}`} name={name} defaultValue={defaultValue}><option value="">Select {label.toLowerCase()}</option>{options.map((option) => <option key={option}>{option}</option>)}</select> : as === "textarea" ? <textarea id={`enquiry-${name}`} name={name} defaultValue={defaultValue} /> : <input id={`enquiry-${name}`} name={name} type={type} required={required} autoComplete={autoComplete} inputMode={inputMode} defaultValue={defaultValue} />}</div>;
}
