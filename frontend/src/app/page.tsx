import { ArrowUpRightIcon, ArrowRightIcon } from "@frontend/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Accordion, AdmissionTimeline, EnquiryForm, SectionHeader, StatRow } from "@frontend/components/foundation";
import { FeeComparisonChart } from "@frontend/components/fee-comparison-chart";
import { AnimatedHero } from "@frontend/components/animated-hero";
import { HomeAnimatedWatermark } from "@frontend/components/home-watermark";
import { CourseScroller, StudySearch } from "@frontend/components/home-interactions";
import { HomeBannerCarousel } from "@frontend/components/home-banner-carousel";
import { BranchesSlider } from "@frontend/components/branches-slider";
import siteData from "@shared/data/site.json";
import { getPublicSiteSettings } from "@backend/db/admin-store";
import { seoMetadata } from "@shared/seo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = seoMetadata("Education Guidance for Your Next Step", "Explore MBBS admission in Tamil Nadu, BDS colleges in Tamil Nadu, engineering colleges in Coimbatore and other course guidance across South India.");

const serviceRows = [
  ["Course Selection", "Compare course options with your interests and plans."],
  ["College Selection", "Shortlist colleges by course and preferred destination."],
  ["Career Guidance", "Talk through study paths and the work they can lead to."],
  ["Admission Assistance", "Get guidance through application and admission steps."],
  ["Documentation Support", "Understand the documents needed for your application."],
  ["Education Loan Guidance", "Learn about education loan options and next steps."],
];

const faqRows = [
  { question: "Which courses can I ask about?", answer: "Future Step can guide enquiries across medical, dental, engineering, nursing, law and other course areas. Ask us about the course you have in mind." },
  { question: "Where can I explore colleges?", answer: "The current destinations are Tamil Nadu, Puducherry and Bengaluru. Specific college options and counts will be added from the approved directory." },
  { question: "When should a student begin an enquiry?", answer: "Students and families can get in touch when they are comparing courses or preparing to apply. Admission dates and requirements depend on the course and institution." },
  { question: "What should I bring to a counselling conversation?", answer: "It helps to know the courses and locations you are considering. You can also share your Class 12 marks and questions about fees or applications." },
  { question: "Can parents join the conversation?", answer: "Yes. Students and parents can send an enquiry together and discuss their questions with a counsellor." },
];

const statesPhoto = [
  { name: "Tamil Nadu", image: "/images/destinations/tamil-nadu.jpg", alt: "Meenakshi Amman Temple, Madurai — Tamil Nadu" },
  { name: "Puducherry", image: "/images/destinations/puducherry.jpg", alt: "Matrimandir, Auroville — Puducherry" },
  { name: "Bengaluru", image: "/images/destinations/bengaluru.jpg", alt: "Vidhana Soudha, Bengaluru — Karnataka" },
];

const institutionLogos = [
  { file: "VIT.png", name: "VIT" },
  { file: "AMRITA.png", name: "Amrita Vishwa Vidyapeetham" },
  { file: "SRM.png", name: "SRM" },
  { file: "PSG.png", name: "PSG" },
  { file: "KARPAGAM.png", name: "Karpagam" },
  { file: "RATHINAM_GROUP.png", name: "Rathinam Group" },
  { file: "ABIRAMI.png", name: "Abirami" },
  { file: "GANAMANI.png", name: "Gnanamani" },
  { file: "HINDUSTAN_COIMBATORE.png", name: "Hindustan Coimbatore" },
  { file: "MUTHAYAMMAL.png", name: "Muthayammal" },
  { file: "PAAVAI.png", name: "Paavai" },
  { file: "DS_COIMBATORE.png", name: "Dhanalakshmi Srinivasan Coimbatore" },
  { file: "MAHENDRA.png", name: "Mahendra" },
  { file: "SATHYABAMA.png", name: "Sathyabama" },
  { file: "EASA.png", name: "EASA" },
  { file: "SAVEETHA.png", name: "Saveetha" },
  { file: "NEHRU.png", name: "Nehru Group" },
  { file: "DS_TRICHY.png", name: "Dhanalakshmi Srinivasan Trichy" },
  { file: "ACHARIYA.png", name: "Achariya" },
  { file: "EAST_POINT.png", name: "East Point" },
];

const logoRows = [
  { items: [...institutionLogos.slice(7), ...institutionLogos.slice(0, 7)], variant: "sm", direction: "ltr" },
  { items: institutionLogos, variant: "lg", direction: "rtl" },
  { items: [...institutionLogos.slice(14), ...institutionLogos.slice(0, 14)], variant: "sm", direction: "ltr" },
] as const;

export default async function HomePage() {
  const siteSettings = await getPublicSiteSettings();
  const aboutVideoUrl = siteSettings.aboutVideoUrl || "/images/StoryExport.mp4";
  return <>
    <HomeAnimatedWatermark />
    <AnimatedHero />
    <StudySearch />
    <HomeBannerCarousel slides={siteSettings.homeBanners} />

    <section className="partner-marquee home-section" aria-label="Tie-up colleges">
      <div className="container">
        <p className="eyebrow">Tie-up colleges</p>
        <h2 className="display">A network built on <span className="accent-word">good guidance.</span></h2>
      </div>
      <div className="partner-logos-stack">
        {logoRows.map((row, rowIndex) => (
          <div className={`partner-logo-row is-${row.variant}`} key={rowIndex}>
            <div className={`partner-logo-track is-${row.direction}`}>
              {[...row.items, ...row.items].map((logo, itemIndex) => (
                <div className="partner-logo-item" key={`${rowIndex}-${logo.file}-${itemIndex}`} aria-hidden={itemIndex >= row.items.length || undefined}>
                  <Image
                    src={`/institution_logos/${logo.file}`}
                    alt={itemIndex < row.items.length ? logo.name : ""}
                    width={row.variant === "lg" ? 240 : 150}
                    height={row.variant === "lg" ? 96 : 52}
                    unoptimized
                    loading="eager"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>

    <section className="home-about home-section" id="about">
      <div className="container about-grid">
        <div className="about-copy"><SectionHeader number="01" label="About us" before="Guidance for" accent="what comes next" /><p>Choosing a course and college raises big questions for students and families. Future Step Global Edu Services offers practical guidance through course choices, college options and admission steps across Tamil Nadu, Puducherry and Bengaluru.</p><a className="text-link" href="#contact">Know more about us <span aria-hidden="true"><ArrowRightIcon /></span></a></div>
        <div className="about-photo"><video src={aboutVideoUrl} autoPlay loop muted playsInline preload="metadata" aria-label="Future Step Global Edu Services" /></div>
        <div className="about-stats"><StatRow items={[{ value: "10K+", label: "Students guided" }, { value: "200+", label: "Tie-up colleges" }]} /></div>
      </div>
    </section>

    <section className="home-services home-section section-warm" id="services">
      <div className="container"><SectionHeader number="02" label="Our services" before="Support at each" accent="step" /><div className="service-list">{serviceRows.map(([title, text], index) => <a className="service-row" href="#enquiry" key={title}><span className="service-number">{String(index + 1).padStart(2, "0")}</span><strong>{title}</strong><span className="service-description">{text}</span><span className="service-arrow" aria-hidden="true"><ArrowUpRightIcon /></span></a>)}</div></div>
    </section>

    <section className="home-courses home-section" id="courses">
      <div className="container"><SectionHeader number="03" label="Courses we offer" before="Find a path that" accent="fits you" /><p className="section-intro">Explore course areas and ask us about options in your preferred destination.</p></div>
      <div className="container"><CourseScroller /></div>
      <div className="container course-footer"><Link className="text-link" href="/courses">View all courses <span aria-hidden="true"><ArrowRightIcon /></span></Link><span>Scroll to explore <span aria-hidden="true"><ArrowRightIcon /></span></span></div>
    </section>

    <section className="home-fees home-section section-warm" id="fees">
      <div className="container fees-layout"><div className="fees-heading"><SectionHeader number="04" label="Fees structure" before="Understand the" accent="costs" /><p>Tuition and other costs vary by course, institution and admission category. Confirm current fees directly before making a decision.</p><a href="#enquiry" className="button button-primary">Get a personalised fee estimate <span aria-hidden="true"><ArrowUpRightIcon /></span></a></div><div><FeeComparisonChart /><p className="fee-note">Indicative annual tuition ranges across Tamil Nadu institutions (TN Medical Selection, TNEA, TNDALU &amp; MCC). Exact fees vary by college, accreditation, and admission year.</p></div></div>
    </section>

    <section className="why-band home-section" id="why-us"><div className="container"><SectionHeader number="05" label="Why choose us" before="Clear guidance. A" accent="considered next step." /><div className="why-list">{[
      "Course options explained in plain language",
      "Support for students and parents together",
      "College options across three study destinations",
      "Help with applications and documentation",
      "A place to ask questions about education loans",
    ].map((point, index) => <div className="why-point" key={point}><span>{String(index + 1).padStart(2, "0")}</span><p>{point}</p></div>)}</div></div></section>

    <section className="admission-section home-section" id="admissions"><div className="container"><SectionHeader number="06" label="Admission highlights" before="From enquiry to" accent="joining" /><AdmissionTimeline steps={["Enquiry", "Counselling", "Course & college shortlist", "Application & documents", "Admission & joining"]} note="Steps and timelines can vary by course and institution. Confirm current requirements before applying." /></div></section>

    <section className="study-destinations" id="destinations" aria-label="Study in India destinations">{statesPhoto.map((place, index) => {
      const data = siteData.destinations.find((destination) => destination.name === place.name);
      const count = data?.collegeCount;
      return <article className={`destination-panel${index % 2 ? " destination-reverse" : ""}`} key={place.name}>
        <div className="destination-photo"><Image src={place.image} alt={place.alt} fill sizes="(max-width: 640px) 100vw, 50vw" quality={75} loading="lazy" /></div>
        <div className="destination-copy"><p className="eyebrow">Study in India · 0{index + 1}</p><h2 className="display">{place.name}</h2><p className="destination-count">{count === null || count === undefined ? "College count: REPLACE from approved data" : `${count} colleges`}</p><a className="text-link" href="#enquiry">Explore colleges <span aria-hidden="true"><ArrowRightIcon /></span></a></div>
      </article>;
    })}</section>

    <section className="home-journal home-section section-warm" id="journal"><div className="container journal-grid"><div className="faq-column" id="faq"><SectionHeader number="" label="FAQs" before="Questions from" accent="families" /><Accordion items={faqRows} /><a className="text-link" href="/faqs">Browse all FAQs <span aria-hidden="true"><ArrowRightIcon /></span></a></div></div></section>

    <section className="home-contact home-section" id="enquiry"><div className="container contact-grid"><div className="contact-copy"><SectionHeader number="08" label="Contact / Enquiry" before="Begin your" accent="Future Step" /><p>Tell us what you are considering. A counsellor can help you understand what to explore next.</p><div className="contact-details"><a href={`tel:${siteData.contact.phone.replace(/\s+/g, "")}`}><span>Phone</span>{siteData.contact.phone}</a><a href={`https://wa.me/${siteData.contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><span>WhatsApp</span>{siteData.contact.whatsapp}</a><a href={siteData.contact.website} target="_blank" rel="noreferrer"><span>Website</span>futurestepsedu.in</a><a href="/contact-us"><span>Office Address</span>{siteData.contact.address}</a></div><BranchesSlider branches={siteSettings.branches ?? siteData.branches} /></div><div className="contact-form-panel"><p className="eyebrow">Send an enquiry</p><EnquiryForm /></div></div></section>
  </>;
}
