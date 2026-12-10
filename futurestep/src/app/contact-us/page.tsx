import { ArrowRightIcon } from "@/components/icons";
import type { Metadata } from "next";
import { EnquiryForm } from "@/components/foundation";
import { Breadcrumb } from "@/components/foundation";
import { seoMetadata } from "@/data/seo";

export const metadata: Metadata = seoMetadata("Contact Us", "Contact education consultants in Salem and South India about MBBS, BDS, engineering and other college admissions. Contact information is pending client confirmation.");
const whatsApp = "https://wa.me/910000000000?text=Hi%2C%20I%20would%20like%20to%20know%20about%20admissions";
export default function ContactPage() {
  return <><section className="guide-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} /><p className="eyebrow">Speak with Future Step</p><h1 className="display">Begin your <span className="accent-word">Future Step</span></h1><p className="guide-intro">Share what you are considering. Contact details below are placeholders and need confirmation.</p></div></section>
    <section className="guide-section"><div className="container contact-layout"><div><h2 className="display">Contact details</h2><dl className="contact-defs"><div><dt>Office address</dt><dd>REPLACE — confirm office address</dd></div><div><dt>Phone number</dt><dd><a href="tel:+910000000000">REPLACE — confirm phone number</a></dd></div><div><dt>WhatsApp</dt><dd><a href={whatsApp} target="_blank" rel="noreferrer">Message about admissions <ArrowRightIcon /></a><small>REPLACE — confirm WhatsApp number</small></dd></div><div><dt>Email</dt><dd><a href="mailto:REPLACE@example.com">REPLACE — confirm email address</a></dd></div><div><dt>Working hours</dt><dd>REPLACE — confirm working hours</dd></div></dl></div><div><h2 className="display">Send an enquiry</h2><EnquiryForm /></div></div></section>
    <section className="contact-map"><iframe title="Map placeholder — office location to be confirmed" src="https://maps.google.com/maps?q=0,0&z=2&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><div className="container"><p>Map location is a placeholder.</p><a className="text-link" href="https://maps.google.com/?q=0,0" target="_blank" rel="noreferrer">Get directions <span aria-hidden="true"><ArrowRightIcon /></span></a></div></section></>;
}
