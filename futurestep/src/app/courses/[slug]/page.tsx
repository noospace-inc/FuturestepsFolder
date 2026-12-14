import { ArrowUpRightIcon, ArrowRightIcon } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Accordion, AdmissionTimeline, Breadcrumb, EnquiryForm, SectionHeader } from "@/components/foundation";
import type { Course } from "@/components/course-directory";
import courses from "@data/courses.json";
import collegeDirectory from "@data/colleges.json";
import { seoMetadata } from "@/data/seo";

type Props = { params: Promise<{ slug: string }> };
type CollegeRecord = { id?: string; name: string; city?: string; state?: string; programmes?: string[]; note?: string; photo?: string };
type CollegeBucket = { programme: string; sourceStatus: string; colleges: CollegeRecord[] };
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

export default async function CourseDetailPage({ params }: Props) {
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

  return <div className="course-detail-page">
    <section className="course-detail-hero"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Courses", href: "/courses" }, { label: course.name }]} /><div className="course-detail-hero-copy"><p className="eyebrow">Course guide · {course.category}</p><h1 className="display">{course.name}</h1><p>{course.summary}</p><Link className="button button-primary" href="#enquiry">Enquire about {course.name} <span aria-hidden="true"><ArrowUpRightIcon /></span></Link></div></div></section>

    <section className="course-overview-section"><div className="container course-overview-grid"><div className="course-overview-copy"><SectionHeader number="01" label="Course overview" before="Start with the" accent="essentials" /><p>{course.summary}</p><p>Review programme duration, eligibility criteria, entrance pathways, and partner college options before submitting your counselling choices.</p><div className="subprogramme-block"><p className="eyebrow">Sub-programmes</p><ul>{course["sub-programmes"].map((programme) => <li key={programme}>{programme}</li>)}</ul></div></div><div className="course-glance"><p className="eyebrow">At a glance</p><dl><div><dt>Duration</dt><dd>{course.duration}</dd></div><div><dt>Eligibility</dt><dd>{course.eligibility}</dd></div><div><dt>Entrance exam</dt><dd>{course.entrance}</dd></div><div><dt>Counselling body</dt><dd>{counsellingBody}</dd></div></dl></div></div></section>

    <section className="course-colleges-section section-warm" id="colleges"><div className="container"><SectionHeader number="02" label="Where you can study" before="Explore college" accent="options" />{collegeBucket ? <div className="programme-colleges"><p className="programme-colleges-heading">{slug === "engineering" ? "Engineering college lists" : `${collegeBucket.programme} college list`}</p>{collegeBucket.colleges.length ? <ol className="course-college-list">{collegeBucket.colleges.map((college, index) => <li key={`${college.id ?? college.name}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><div>{college.id ? <Link href={`/colleges/${college.id}`} className="course-college-link"><h3>{college.name}</h3><p>{[college.city, college.state].filter(Boolean).join(", ") || "Location: [VERIFY]"}</p></Link> : <><h3>{college.name}</h3><p>{[college.city, college.state].filter(Boolean).join(", ") || "Location: [VERIFY]"}</p></>}{college.programmes?.length ? <small>{college.programmes.join(" · ")}</small> : null}{college.note && <small>{college.note}</small>}</div></li>)}</ol> : <div className="college-data-pending"><p>{collegeBucket.programme} college data has not been supplied yet. REPLACE with the approved college data file. [VERIFY]</p><Link className="text-link" href="#enquiry">Enquire about {collegeBucket.programme} colleges <span aria-hidden="true"><ArrowRightIcon /></span></Link></div>}</div> : <div className="college-data-pending"><p>Colleges list coming soon - enquire now.</p><Link className="text-link" href="#enquiry">Enquire now <span aria-hidden="true"><ArrowRightIcon /></span></Link></div>}</div></section>

    <section className="course-admission-section"><div className="container"><SectionHeader number="03" label="Admission process" before="A clear sequence of" accent="next steps" /><AdmissionTimeline steps={admissionSteps} note="Admission steps and timelines vary by course, counselling body, and academic year." /></div></section>

    <section className="course-faq-section section-warm"><div className="container course-faq-layout"><SectionHeader number="04" label="Course FAQs" before="Questions to" accent="consider" /><Accordion items={courseFaq} /></div></section>

    <section className="course-enquiry-section" id="enquiry"><div className="container course-enquiry-grid"><div><SectionHeader number="05" label="Enquiry" before="Take your" accent="next step" /><p>Share the course you are considering and ask about current college options, cut-offs, and fee structures.</p><p>Our counsellors help students and parents plan every step from application to admission reporting.</p></div><div className="course-enquiry-panel"><p className="eyebrow">Enquire about {course.name}</p><EnquiryForm /></div></div></section>
  </div>;
}
