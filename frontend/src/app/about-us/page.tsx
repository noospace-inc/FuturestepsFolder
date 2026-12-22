import { ArrowUpRightIcon } from "@frontend/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader, StatRow } from "@frontend/components/foundation";
import { AboutSteppingStage } from "@frontend/components/about-stepping-hero/about-stepping-hero";
// import { AboutGallery } from "@frontend/components/about-gallery";
import { seoMetadata } from "@shared/seo";

export const metadata: Metadata = seoMetadata("About Us", "Future Step Global Edu Services — Higher Education Guidance and College Admission Services in R.S. Puram, Coimbatore, Tamil Nadu.");

/* const team = [
  {}, {}, {}, {}, {}, {}, {}, {},
]; */

const milestones = [
  { year: "2019", detail: "Founded Future Step Global Edu Services to provide transparent MBBS, BDS, and Engineering admission guidance in Tamil Nadu." },
  { year: "2021", detail: "Expanded direct institutional partnerships to 100+ accredited medical, dental, nursing, and engineering colleges." },
  { year: "2023", detail: "Crossed 5,000+ students guided through NEET, TNEA, and merit-based counselling rounds." },
  { year: "2025", detail: "Surpassed 10,000+ students guided across 200+ tie-up colleges with end-to-end support through college completion." },
];

export default function AboutUsPage() {
  return <div className="about-page">
    <section className="about-profile about-section" id="company-profile"><div className="container about-profile-grid"><div className="about-profile-copy"><SectionHeader number="01" label="Company Profile" before="A clearer way to" accent="choose your next step" /><p>Future Step Global Edu Services provides Higher Education Guidance and College Admission Services from our office at 16 (Old No. 114), First Floor, Veeku Building, Devanga High School Road, R.S. Puram, Coimbatore, Tamil Nadu - 641002.</p><p>Guided by our 2027 commitment to students and families, we support course selection, college shortlisting, and admission steps across Tamil Nadu.</p><blockquote className="about-pullquote"><span className="about-slogan-gold">Together We Grow, Together We Succeed.</span><span className="about-slogan-navy">Right Guidance for a Bright Future.</span></blockquote></div><AboutSteppingStage /></div></section>

    <section className="about-purpose about-section section-warm" id="vision-mission"><div className="container"><SectionHeader number="02" label="Our Vision & Mission" before="What guides" accent="our work" /><div className="purpose-grid"><article className="purpose-block"><span className="purpose-outline" aria-hidden="true">Vision</span><h3>Our Vision</h3><p>Right Guidance for a Bright Future — helping students and families make clear, confident higher education choices.</p></article><article className="purpose-block"><span className="purpose-outline" aria-hidden="true">Mission</span><h3>Our Mission</h3><p>Together We Grow, Together We Succeed — delivering dedicated higher education guidance and college admission services.</p></article></div></div></section>

    {/* <section className="about-team about-section" id="team"><div className="container"><SectionHeader number="03" label="Our Team" before="Meet the people behind" accent="Future Step" /><p className="about-section-intro">Team names, roles and biographies are placeholders. Replace them with approved details. <strong>[CONFIRM WITH CLIENT]</strong></p><div className="team-grid">{team.map((_, index) => <article className="team-member" key={index}><div className="team-portrait"><span>REPLACE</span></div><h3>[NAME - CONFIRM WITH CLIENT]</h3><p className="team-role">[ROLE - CONFIRM WITH CLIENT]</p><p className="team-bio">[ONE-LINE BIO - CONFIRM WITH CLIENT]</p></article>)}</div></div></section> */}

    <section className="about-achievements about-section section-warm" id="achievements"><div className="container"><SectionHeader number="03" label="Our Achievements" before="Milestones and" accent="recognition" /><p className="about-section-intro">Key milestones from our journey supporting students and families across Tamil Nadu.</p><div className="achievement-timeline">{milestones.map((item, index) => <div className="achievement-row" key={index}><span>{item.year}</span><strong>{item.detail}</strong><i aria-hidden="true" /></div>)}</div><div className="achievement-stats"><p className="eyebrow">Our experience &amp; achievements</p><StatRow items={[{ value: "10,000+", label: "Students Guided" }, { value: "5,000+", label: "Admissions" }, { value: "200+", label: "Educational Institutions" }, { value: "6+", label: "Years of Experience" }]} /></div>{/* <div className="about-gallery-heading"><h3>Certificates &amp; awards</h3><p>Gallery slots are placeholders until approved artwork and details are supplied. [CONFIRM WITH CLIENT]</p></div><AboutGallery /> */}</div></section>

    <section className="about-cta"><div className="container about-cta-inner"><div><p className="eyebrow">Start a conversation</p><h2 className="display">Talk to a counsellor.</h2><p>Share your course or college questions and take the next step.</p></div><Link href="/#enquiry" className="button button-primary">Talk to a counsellor <span aria-hidden="true"><ArrowUpRightIcon /></span></Link></div></section>
  </div>;
}
