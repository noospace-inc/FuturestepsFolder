import { ArrowUpRightIcon, CheckIcon } from "@frontend/components/icons";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@frontend/components/foundation";
import { EMICalculator } from "@frontend/components/emi-calculator";
import { seoMetadata } from "@shared/seo";

export const metadata: Metadata = seoMetadata("Student Services", "Explore course selection, college selection, career guidance, admission assistance, documentation and education loan guidance. Confirm service details with Future Step.");

const services = [
  {
    title: "Course Selection",
    description: "Talk through courses that match your interests, Class 12 stream, and career plans, and verify current eligibility and institution details.",
    what: ["Discuss areas of interest", "Review course pathways", "List questions to verify with institutions"],
    image: "/images/services/course-selection.jpg",
    alt: "Indian Class 12 student and parent discussing course options with an education counsellor",
  },
  {
    title: "College Selection",
    description: "Compare college options using course, location, category, and admission information across 200+ tie-up institutions.",
    what: ["Compare verified college information", "Review location preferences", "Prepare a shortlist for discussion"],
    image: "/images/services/college-selection.jpg",
    alt: "Indian students comparing college campus options on a tablet in a sunlit campus courtyard",
  },
  {
    title: "Career Guidance",
    description: "Use a counselling conversation to discuss interests, subjects, and long-term study directions across medical, engineering, and allied fields.",
    what: ["Talk through study interests", "Identify questions about possible pathways", "Plan topics for further research"],
    image: "/images/services/career-guidance.jpg",
    alt: "Career counsellor guiding an Indian student on medical and engineering pathways",
  },
  {
    title: "Admission Assistance",
    description: "Get step-by-step help understanding application timelines, counselling rounds, and reporting requirements for your selected course and college.",
    what: ["Review application steps", "Track questions and key dates", "Check official instructions before submission"],
    image: "/images/services/admission-assistance.jpg",
    alt: "Student completing an online college admission application with an advisor",
  },
  {
    title: "Documentation Support",
    description: "Prepare a clear document checklist for your selected course and admission route so everything is ready for counselling and college reporting.",
    what: ["Identify required document categories", "Check document names against official instructions", "Keep copies organised for review"],
    image: "/images/services/documentation-support.jpg",
    alt: "Organised college admission folders, transcripts, and checklist on a desk",
  },
  {
    title: "Education Loan Guidance",
    description: "Explore education loan options, required fee letters, and questions to ask banks or lenders. Loan approval, rates, and terms are decided by the lender.",
    what: ["List costs to discuss with a lender", "Compare lender terms directly", "Estimate a monthly payment with the indicative calculator"],
    image: "/images/services/education-loan-guidance.jpg",
    alt: "Indian student and parents reviewing an education loan fee estimate with an advisor",
  },
];

const documentChecklist = [
  "Class 10 marksheet",
  "Class 12 marksheet",
  "NEET, JEE or TNEA scorecards, where applicable",
  "Community and nativity certificates, where applicable",
  "Identity document (Aadhaar / Passport)",
  "Passport-sized photographs",
  "Other course, institution or counselling documents",
];

export default function StudentServicesPage() {
  return <div className="student-services-page">
    <section className="services-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Student Services" }]} /><p className="eyebrow">Support for students and families</p><h1 className="display">Guidance for each<br /><span className="accent-word">next step.</span></h1><p>Explore the services available for students considering courses and colleges.</p></div></section>
    <div className="service-editorial-rows">{services.map((service, index) => <section className={`service-editorial-row${index % 2 ? " is-reversed" : ""}`} id={`service-${index + 1}`} key={service.title}><div className="service-editorial-image"><Image src={service.image} alt={service.alt} fill sizes="(max-width: 640px) 100vw, 50vw" quality={75} loading="lazy" /></div><div className="service-editorial-copy"><div className="service-heading-row"><span className="service-number">{String(index + 1).padStart(2, "0")}</span><p className="eyebrow">Student service</p></div><h2 className="display">{service.title}</h2><p className="service-editorial-description">{service.description}</p><div className="what-you-get"><p className="eyebrow">What you get</p><ul>{service.what.map((item) => <li key={item}>{item}</li>)}</ul></div>{index === 4 && <div className="document-checklist"><h3>Document checklist</h3><p>Standard checklist for Tamil Nadu &amp; South India admissions; confirm specific requirements for your counselling route.</p><ul>{documentChecklist.map((item) => <li key={item}><span aria-hidden="true"><CheckIcon /></span>{item}</li>)}</ul></div>}{index === 5 && <EMICalculator />}<Link className="button button-primary service-cta" href="/#enquiry">{index === 5 ? "Ask about loan guidance" : `Enquire about ${service.title}`} <span aria-hidden="true"><ArrowUpRightIcon /></span></Link></div></section>)}</div>
  </div>;
}
