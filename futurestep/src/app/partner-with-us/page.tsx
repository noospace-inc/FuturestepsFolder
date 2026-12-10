import type { Metadata } from "next";
import { Breadcrumb } from "@/components/foundation";
import { PartnerAudiences } from "@/components/partner-with-us";
import { seoMetadata } from "@/data/seo";

export const metadata: Metadata = seoMetadata("Partner With Us", "Register interest as an educational consultant, college representative, freelancer or referral partner. Partner terms require client confirmation.");

export default function PartnerWithUsPage() {
  return <div className="partner-page">
    <section className="partner-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Partner With Us" }]} /><p className="eyebrow">Education partnerships</p><h1 className="display">Grow with<br /><span className="accent-word">Future Step.</span></h1><p>Share your interest in working with Future Step. Partnership scope, processes and benefits require client confirmation. [CONFIRM WITH CLIENT]</p><a className="button button-primary" href="#partner-audiences">Explore partner options <span aria-hidden="true">&#8595;</span></a></div></section>
    <div id="partner-audiences"><PartnerAudiences /></div>
  </div>;
}
