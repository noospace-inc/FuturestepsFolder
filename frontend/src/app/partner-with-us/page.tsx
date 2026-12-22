import type { Metadata } from "next";
import { Breadcrumb } from "@frontend/components/foundation";
import { PartnerAudiences } from "@frontend/components/partner-with-us";
import { seoMetadata } from "@shared/seo";

export const metadata: Metadata = seoMetadata("Partner With Us", "Collaborate with Future Step Global Edu Services as an educational consultant, college representative, freelancer, or referral partner across Tamil Nadu, Puducherry, and Bengaluru.");

export default function PartnerWithUsPage() {
  return <div className="partner-page">
    <section className="partner-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Partner With Us" }]} /><p className="eyebrow">Education partnerships</p><h1 className="display">Grow with<br /><span className="accent-word">Future Step.</span></h1><p>Collaborate with Future Step Global Edu Services to guide students across 200+ tie-up colleges in Tamil Nadu, Puducherry, and Bengaluru with transparent counselling and admission support.</p><a className="button button-primary" href="#partner-audiences">Explore partner options <span aria-hidden="true">&#8595;</span></a></div></section>
    <div id="partner-audiences"><PartnerAudiences /></div>
  </div>;
}
