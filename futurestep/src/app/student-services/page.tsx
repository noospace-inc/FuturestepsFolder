import { ArrowUpRightIcon, CheckIcon } from "@/components/icons";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/foundation";
import { EMICalculator } from "@/components/emi-calculator";
import { seoMetadata } from "@/data/seo";

export const metadata: Metadata = seoMetadata("Student Services", "Explore course selection, college selection, career guidance, admission assistance, documentation and education loan guidance. Confirm service details with Future Step.");

const services = [
  {
    title: "Course Selection",
    description: "Talk through courses that match your interests and plans. The final options should be checked against current eligibility and institution details. [CONFIRM WITH CLIENT]",
    what: ["Discuss areas of interest [CONFIRM WITH CLIENT]", "Review course pathways [CONFIRM WITH CLIENT]", "List questions to verify with institutions"],
    alt: "REPLACE: student discussing course options with a counsellor",
  },
  {
    title: "College Selection",
    description: "Compare college options using course, location and admission information. College details and availability must be verified from current official sources. [CONFIRM WITH CLIENT]",
    what: ["Compare approved college information [CONFIRM WITH CLIENT]", "Review location preferences", "Prepare a shortlist for discussion"],
    alt: "REPLACE: students visiting a college library",
  },
  {
    title: "Career Guidance",
    description: "Use a counselling conversation to discuss interests, subjects and possible study directions. Any career information should be checked with qualified sources. [CONFIRM WITH CLIENT]",
    what: ["Talk through study interests [CONFIRM WITH CLIENT]", "Identify questions about possible pathways", "Plan topics for further research"],
    alt: "REPLACE: students discussing their future study choices",
  },
  {
    title: "Admission Assistance",
    description: "Get help understanding application steps for the course and college you are considering. Requirements and dates vary, so confirm them with the relevant admission body. [CONFIRM WITH CLIENT]",
    what: ["Review application steps [CONFIRM WITH CLIENT]", "Track questions and key dates", "Check official instructions before submission"],
    alt: "REPLACE: student preparing college application documents",
  },
  {
    title: "Documentation Support",
    description: "Prepare a document checklist for the selected course and admission route. The list below is a starting point only and must be verified for each application. [VERIFY with client]",
    what: ["Identify likely document categories [VERIFY with client]", "Check document names against official instructions", "Keep copies organised for review"],
    alt: "REPLACE: organised student application documents",
  },
  {
    title: "Education Loan Guidance",
    description: "Explore questions to ask lenders when considering an education loan. Loan availability, terms and eligibility depend on the lender and applicant. [CONFIRM WITH CLIENT]",
    what: ["List costs to discuss with a lender [CONFIRM WITH CLIENT]", "Compare lender terms directly", "Estimate a monthly payment with the indicative calculator"],
    alt: "REPLACE: student and family reviewing education finance information",
  },
];

const documentChecklist = [
  "Class 10 marksheet [VERIFY with client]",
  "Class 12 marksheet [VERIFY with client]",
  "NEET, JEE or TNEA scorecards, where applicable [VERIFY with client]",
  "Community and nativity certificates, where applicable [VERIFY with client]",
  "Identity document [VERIFY with client]",
  "Passport-sized photographs [VERIFY with client]",
  "Other course, institution or counselling documents [VERIFY with client]",
];

export default function StudentServicesPage() {
  return <div className="student-services-page">
    <section className="services-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Student Services" }]} /><p className="eyebrow">Support for students and families</p><h1 className="display">Guidance for each<br /><span className="accent-word">next step.</span></h1><p>Explore the services available for students considering courses and colleges.</p></div></section>
    <div className="service-editorial-rows">{services.map((service, index) => <section className={`service-editorial-row${index % 2 ? " is-reversed" : ""}`} id={`service-${index + 1}`} key={service.title}><div className="service-editorial-image"><Image src={index % 2 ? "/images/library-placeholder.webp" : "/images/campus-placeholder.webp"} alt={service.alt} fill sizes="(max-width: 640px) 100vw, 50vw" quality={60} loading="lazy" /><span>REPLACE: approved student services photograph</span></div><div className="service-editorial-copy"><div className="service-heading-row"><span className="service-number">{String(index + 1).padStart(2, "0")}</span><p className="eyebrow">Student service</p></div><h2 className="display">{service.title}</h2><p className="service-editorial-description">{service.description}</p><div className="what-you-get"><p className="eyebrow">What you get</p><ul>{service.what.map((item) => <li key={item}>{item}</li>)}</ul></div>{index === 4 && <div className="document-checklist"><h3>Document checklist</h3><p>Starting checklist only. Confirm requirements for the specific course, institution and counselling route. [VERIFY with client]</p><ul>{documentChecklist.map((item) => <li key={item}><span aria-hidden="true"><CheckIcon /></span>{item}</li>)}</ul></div>}{index === 5 && <EMICalculator />}<Link className="button button-primary service-cta" href="/#enquiry">{index === 5 ? "Ask about loan guidance" : `Enquire about ${service.title}`} <span aria-hidden="true"><ArrowUpRightIcon /></span></Link></div></section>)}</div>
  </div>;
}
