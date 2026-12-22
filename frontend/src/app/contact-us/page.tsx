import { ArrowRightIcon } from "@frontend/components/icons";
import type { Metadata } from "next";
import { BranchesSlider } from "@frontend/components/branches-slider";
import { Breadcrumb, EnquiryForm } from "@frontend/components/foundation";
import { getPublicSiteSettings } from "@backend/db/admin-store";
import siteData from "@shared/data/site.json";
import { seoMetadata } from "@shared/seo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = seoMetadata("Contact Us", "Contact Future Step Global Edu Services in R.S. Puram, Coimbatore, Tamil Nadu for MBBS, BDS, engineering and other college admissions.");

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();
  const contact = settings.contact ?? siteData.contact;
  const branches = Array.isArray(settings.branches) ? settings.branches : siteData.branches;
  const whatsApp = `https://wa.me/${(contact.whatsapp || siteData.contact.whatsapp).replace(/\D/g, "")}?text=Hi%2C%20I%20would%20like%20to%20know%20about%20admissions`;
  const address = contact.address || siteData.contact.address;
  const phone = contact.phone || siteData.contact.phone;
  const mapQuery = encodeURIComponent(address);

  return <><section className="guide-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} /><p className="eyebrow">Speak with Future Step</p><h1 className="display">Begin your <span className="accent-word">Future Step</span></h1><p className="guide-intro">Reach our Coimbatore counselling office by phone, WhatsApp, or visit us in person for Tamil Nadu college admissions guidance.</p></div></section>
    <section className="guide-section"><div className="container contact-layout"><div><h2 className="display">Contact details</h2><dl className="contact-defs"><div><dt>Office address</dt><dd>{address}</dd></div><div><dt>Phone number</dt><dd><a href={`tel:${phone.replace(/\s+/g, "")}`}>{phone}</a></dd></div><div><dt>WhatsApp</dt><dd><a href={whatsApp} target="_blank" rel="noreferrer">Message about admissions <ArrowRightIcon /></a><small>{contact.whatsapp || siteData.contact.whatsapp}</small></dd></div><div><dt>Website</dt><dd><a href={contact.website || siteData.contact.website} target="_blank" rel="noreferrer">futurestepsedu.in</a></dd></div><div><dt>Social</dt><dd><a href={contact.instagram || siteData.contact.instagram} target="_blank" rel="noreferrer">Instagram · Future Step Global Edu Services</a><br /><a href={contact.facebook || siteData.contact.facebook} target="_blank" rel="noreferrer">Facebook · Future_step_global_edu_service</a></dd></div></dl><BranchesSlider branches={branches} /></div><div><h2 className="display">Send an enquiry</h2><EnquiryForm /></div></div></section>
    <section className="contact-map"><iframe title="Future Step Global Edu Services — Coimbatore Office" src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><div className="container"><p>{address}</p><a className="text-link" href={`https://maps.google.com/?q=${mapQuery}`} target="_blank" rel="noreferrer">Get directions <span aria-hidden="true"><ArrowRightIcon /></span></a></div></section></>;
}
