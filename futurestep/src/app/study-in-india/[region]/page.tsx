import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumb, SectionHeader } from "@/components/foundation";
import { RegionDirectory } from "@/components/region-directory";
import { studyRegions } from "@/data/regions";
import { seoMetadata } from "@/data/seo";

type Props = { params: Promise<{ region: string }> };

export function generateStaticParams() {
  return studyRegions.map((region) => ({ region: region.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region: slug } = await params;
  const region = studyRegions.find((item) => item.slug === slug);
  return region
    ? seoMetadata(`Study in ${region.name}`, `Explore MBBS admission, BDS colleges and engineering options in ${region.name}. Browse the college directory and verify current admission details.`)
    : seoMetadata("Study destination not found", "The requested study destination is unavailable.");
}

export default async function StudyRegionPage({ params }: Props) {
  const { region: slug } = await params;
  const region = studyRegions.find((item) => item.slug === slug);
  if (!region) notFound();

  return <div className="study-region-page">
    <section className="study-region-hero"><div className="study-region-hero-photo"><Image src={region.photo} alt={region.photoAlt} fill sizes="100vw" quality={60} preload /></div><div className="container study-region-hero-inner"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Study in India", href: "/study-in-india" }, { label: region.name }]} /><div className="study-region-hero-copy"><p className="eyebrow">{region.eyebrow}</p><h1 className="display">Study in <span>{region.name}</span></h1><p className="study-region-photo-label">REPLACE: approved photograph for {region.name}</p><a className="button button-primary" href="#college-directory">Explore colleges <span aria-hidden="true">&#8595;</span></a></div></div></section>
    <section className="region-introduction"><div className="container region-introduction-inner"><SectionHeader number="" label="Regional overview" before="Explore your options in" accent={region.name} /><div className="region-intro-lines">{region.intro.map((line) => <p key={line}>{line}</p>)}</div></div></section>
    <section className="region-college-directory"><div className="container"><SectionHeader number="01" label="College directory" before="Find a college for your" accent="course" /><p className="region-directory-note">College names and classifications will be populated from approved source files. Do not rely on unverified admission details.</p><RegionDirectory regionSlug={region.slug} regionName={region.name} /></div></section>
  </div>;
}
