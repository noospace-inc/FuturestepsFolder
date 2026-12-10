import { ArrowUpRightIcon } from "@/components/icons";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb, SectionHeader, StatRow } from "@/components/foundation";
import { AboutGallery } from "@/components/about-gallery";
import { seoMetadata } from "@/data/seo";

export const metadata: Metadata = seoMetadata("About Us", "Learn about Future Step Global Edu Services and its student guidance approach. Company, team and achievement details marked for client confirmation.");

const team = [
  {}, {}, {}, {}, {}, {}, {}, {},
];

const milestones = [
  { year: "[YEAR - CONFIRM WITH CLIENT]", detail: "[ACHIEVEMENT - CONFIRM WITH CLIENT]" },
  { year: "[YEAR - CONFIRM WITH CLIENT]", detail: "[ACHIEVEMENT - CONFIRM WITH CLIENT]" },
  { year: "[YEAR - CONFIRM WITH CLIENT]", detail: "[ACHIEVEMENT - CONFIRM WITH CLIENT]" },
  { year: "[YEAR - CONFIRM WITH CLIENT]", detail: "[ACHIEVEMENT - CONFIRM WITH CLIENT]" },
];

export default function AboutUsPage() {
  return <div className="about-page">
    <section className="about-hero">
      <div className="about-hero-photo"><Image src="/images/campus-placeholder.webp" alt="Representative placeholder: students at a college campus" fill sizes="100vw" quality={60} priority /></div>
      <div className="about-hero-inner container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About Us" }]} /><div className="about-hero-copy"><p className="eyebrow">Future Step Global Edu Services</p><h1 className="display">Guiding students to the right college, the <span>right way</span></h1><p className="about-photo-label">REPLACE: students exploring a college campus</p></div></div>
    </section>

    <section className="about-profile about-section" id="company-profile"><div className="container about-profile-grid"><div className="about-profile-copy"><SectionHeader number="01" label="Company Profile" before="A clearer way to" accent="choose your next step" /><p>Future Step Global Edu Services is an education consultancy for students considering MBBS, BDS, engineering and other admission routes. <strong>[CONFIRM WITH CLIENT]</strong></p><p>The profile, counselling process and services on this page should be reviewed by the Future Step team before publication. <strong>[CONFIRM WITH CLIENT]</strong></p><blockquote className="about-pullquote">“A considered choice begins with the right questions.” <span>[CONFIRM WITH CLIENT]</span></blockquote></div><div className="about-profile-photo"><Image src="/images/library-placeholder.webp" alt="Representative placeholder: students in a campus learning space" fill sizes="(max-width: 900px) 100vw, 42vw" quality={60} loading="lazy" /><span>REPLACE: students in a campus learning space</span></div></div></section>

    <section className="about-purpose about-section section-warm" id="vision-mission"><div className="container"><SectionHeader number="02" label="Our Vision & Mission" before="What guides" accent="our work" /><div className="purpose-grid"><article className="purpose-block"><span className="purpose-outline" aria-hidden="true">Vision</span><h3>Our Vision</h3><p>To help students and families make informed choices about courses and colleges. <strong>[CONFIRM WITH CLIENT]</strong></p></article><article className="purpose-block"><span className="purpose-outline" aria-hidden="true">Mission</span><h3>Our Mission</h3><p>To offer clear, student-focused guidance through course selection and admission steps. <strong>[CONFIRM WITH CLIENT]</strong></p></article></div></div></section>

    <section className="about-team about-section" id="team"><div className="container"><SectionHeader number="03" label="Our Team" before="Meet the people behind" accent="Future Step" /><p className="about-section-intro">Team names, roles and biographies are placeholders. Replace them with approved details. <strong>[CONFIRM WITH CLIENT]</strong></p><div className="team-grid">{team.map((_, index) => <article className="team-member" key={index}><div className="team-portrait"><span>REPLACE</span></div><h3>[NAME - CONFIRM WITH CLIENT]</h3><p className="team-role">[ROLE - CONFIRM WITH CLIENT]</p><p className="team-bio">[ONE-LINE BIO - CONFIRM WITH CLIENT]</p></article>)}</div></div></section>

    <section className="about-achievements about-section section-warm" id="achievements"><div className="container"><SectionHeader number="04" label="Our Achievements" before="Milestones and" accent="recognition" /><p className="about-section-intro">Add verified milestones, awards and supporting dates here. <strong>[CONFIRM WITH CLIENT]</strong></p><div className="achievement-timeline">{milestones.map((item, index) => <div className="achievement-row" key={index}><span>{item.year}</span><strong>{item.detail}</strong><i aria-hidden="true" /></div>)}</div><div className="achievement-stats"><p className="eyebrow">Organisation figures</p><StatRow items={[{ value: "[COUNT - CONFIRM]", label: "Students guided" }, { value: "[COUNT - CONFIRM]", label: "Partner colleges" }, { value: "[YEARS - CONFIRM]", label: "Years of service" }]} /></div><div className="about-gallery-heading"><h3>Certificates &amp; awards</h3><p>Gallery slots are placeholders until approved artwork and details are supplied. [CONFIRM WITH CLIENT]</p></div><AboutGallery /></div></section>

    <section className="about-cta"><div className="container about-cta-inner"><div><p className="eyebrow">Start a conversation</p><h2 className="display">Talk to a counsellor.</h2><p>Share your course or college questions and take the next step.</p></div><Link href="/#enquiry" className="button button-primary">Talk to a counsellor <span aria-hidden="true"><ArrowUpRightIcon /></span></Link></div></section>
  </div>;
}
