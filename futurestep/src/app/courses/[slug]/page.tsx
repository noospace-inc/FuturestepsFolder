import { ArrowRightIcon } from "@/components/icons";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Accordion, AdmissionTimeline, Breadcrumb, EnquiryForm, SectionHeader } from "@/components/foundation";
import { CourseCollegeFilter, type CourseCollegeItem } from "@/components/course-college-filter";
import type { Course } from "@/components/course-directory";
import courses from "@data/courses.json";
import collegeDirectory from "@data/colleges.json";
import { seoMetadata } from "@/data/seo";

type Props = { params: Promise<{ slug: string }> };
type CollegeBucket = { programme: string; sourceStatus: string; colleges: CourseCollegeItem[] };
const allCourses = courses as Course[];
const collegeBuckets = collegeDirectory as Record<string, CollegeBucket>;

export function generateStaticParams() {
  return allCourses.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = allCourses.find((item) => item.slug === slug);
  return course
    ? seoMetadata(`${course.name} Courses`, `${course.summary} Explore course and college guidance. Confirm current admissions requirements before applying.`)
    : seoMetadata("Course not found", "The requested course page is unavailable.");
}

const admissionSteps = ["Enquiry", "Counselling", "Course & college shortlist", "Application & documents", "Admission & joining"];
const courseFaq = [
  { question: "What are the entry requirements?", answer: "Entry requirements vary by programme and institution. Typically Class 12 completion with required core subjects and applicable entrance scores (such as NEET UG, TNEA, KCET, COMEDK, or CLAT) are needed." },
  { question: "Which entrance exam or counselling route applies?", answer: "Medical and Dental admissions use NEET UG through TN Medical Selection, CENTAC, KEA, or MCC. Engineering admissions in Tamil Nadu use TNEA merit or university entrance exams." },
  { question: "How can I compare college options?", answer: "Click any college below to view its campus overview, particulars table, and counselling body, or enquire with Future Step for personalised shortlisting." },
];

export default function CourseDetailPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="course-detail-page study-region-page">
          <div className="container">
            <p className="eyebrow">Loading course colleges...</p>
          </div>
        </div>
      }
    >
      <CourseDetailContent params={params} />
    </Suspense>
  );
}

async function CourseDetailContent({ params }: Props) {
  const { slug } = await params;
  const course = allCourses.find((item) => item.slug === slug);
  if (!course) notFound();

  const collegeBucket = collegeBuckets[slug];
  const counsellingBody =
    slug === "medical" || slug === "dental"
      ? "TN Medical Selection / CENTAC / KEA / MCC Counselling"
      : slug === "engineering"
        ? "TNEA (Anna University) / KEA / COMEDK / University Counselling"
        : "State & University Merit / Entrance Counselling";

  const isHealthcare = ["medical", "dental", "nursing", "allied-health-science", "pharmacy", "veterinary"].includes(slug);
  const heroPhoto = isHealthcare ? "/images/campus-medical.jpg" : "/images/campus-engineering.jpg";

  return <div className="course-detail-page study-region-page">
    <section className="study-region-hero">
      <div className="study-region-hero-photo"><Image src={heroPhoto} alt={`${course.name} campus`} fill sizes="100vw" quality={60} preload /></div>
      <div className="container study-region-hero-inner">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Courses", href: "/courses" }, { label: course.name }]} />
        <div className="study-region-hero-copy">
          <p className="eyebrow">Course guide · {course.category}</p>
          <h1 className="display">{course.name} <span>Admissions</span></h1>
          <p className="study-region-photo-label">{course.summary}</p>
          <a className="button button-primary" href="#colleges">Explore colleges <span aria-hidden="true">&#8595;</span></a>
        </div>
      </div>
    </section>

    <section className="region-college-directory" id="colleges"><div className="container"><SectionHeader number="01" label="College directory" before="Find a college for your" accent="course" />{collegeBucket && collegeBucket.colleges.length ? <CourseCollegeFilter colleges={collegeBucket.colleges} heading={slug === "engineering" ? "Engineering college lists" : `${collegeBucket.programme} college list`} defaultCounselling={counsellingBody} /> : <div className="college-data-pending"><p>Colleges list coming soon - enquire now.</p><Link className="text-link" href="#enquiry">Enquire now <span aria-hidden="true"><ArrowRightIcon /></span></Link></div>}</div></section>

    <section className="course-admission-section"><div className="container"><SectionHeader number="02" label="Admission process" before="A clear sequence of" accent="next steps" /><AdmissionTimeline steps={admissionSteps} note="Admission steps and timelines vary by course, counselling body, and academic year." /></div></section>

    <section className="course-faq-section section-warm"><div className="container course-faq-layout"><SectionHeader number="03" label="Course FAQs" before="Questions to" accent="consider" /><Accordion items={courseFaq} /></div></section>

    <section className="course-enquiry-section" id="enquiry"><div className="container course-enquiry-grid"><div><SectionHeader number="04" label="Enquiry" before="Take your" accent="next step" /><p>Share the course you are considering and ask about current college options, cut-offs, and fee structures.</p><p>Our counsellors help students and parents plan every step from application to admission reporting.</p></div><div className="course-enquiry-panel"><p className="eyebrow">Enquire about {course.name}</p><EnquiryForm /></div></div></section>
  </div>;
}
