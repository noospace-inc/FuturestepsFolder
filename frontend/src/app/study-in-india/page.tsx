import { ArrowRightIcon } from "@frontend/components/icons";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb, RuledList } from "@frontend/components/foundation";
import { southIndiaReasons, studyRegions } from "@shared/data/regions";
import { seoMetadata } from "@shared/seo";

export const metadata: Metadata = seoMetadata("Study in India", "Explore MBBS admission in Tamil Nadu, BDS colleges and engineering colleges in Coimbatore, Puducherry and Bengaluru. Confirm current college information before applying.");

export default function StudyInIndiaPage() {
  return <div className="study-india-overview">
    <section className="study-india-intro"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Study in India" }]} /><p className="eyebrow">Find your study destination</p><h1 className="display">Study in <span className="accent-word">South India.</span></h1><p>Explore college information for Tamil Nadu, Puducherry and Bengaluru. Verify current course and admission details with the relevant institutions.</p></div></section>
    <section aria-label="Study destinations">{studyRegions.map((region, index) => <article className={`study-region-panel${index % 2 ? " is-reversed" : ""}`} key={region.slug}><div className="study-region-photo"><Image src={region.photo} alt={region.photoAlt} fill sizes="(max-width: 640px) 100vw, 50vw" quality={60} loading="lazy" /><span>{region.name} Campus Directory</span></div><div className="study-region-copy"><p className="eyebrow">{region.eyebrow}</p><h2 className="display">{region.name}</h2><p>Explore MBBS, BDS, and Engineering colleges, counselling routes, and admission guidance in {region.name}.</p><Link className="text-link" href={`/study-in-india/${region.slug}`}>Explore {region.name} <span aria-hidden="true"><ArrowRightIcon /></span></Link></div></article>)}</section>
    <section className="south-india-reasons section-warm"><div className="container"><div><p className="eyebrow">Study destination overview</p><h2 className="display">Why study in<br /><span className="accent-word">South India?</span></h2></div><RuledList items={southIndiaReasons} /></div></section>
  </div>;
}
