import { ArrowRightIcon } from "@/components/icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumb } from "@/components/foundation";
import { CourseDirectory, type Course } from "@/components/course-directory";
import courses from "@data/courses.json";
import { seoMetadata } from "@/data/seo";

export const metadata: Metadata = seoMetadata("Courses", "Browse MBBS, BDS, engineering, nursing, law and other course areas with education consultants in Salem and South India. Confirm current eligibility and admission details.");

export default function CoursesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return <Suspense fallback={<div className="container foundation-home"><p className="eyebrow">Loading courses</p></div>}><CoursesContent searchParams={searchParams} /></Suspense>;
}

async function CoursesContent({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  return <div className="courses-page">
    <section className="courses-page-intro"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Courses" }]} /><p className="eyebrow">Explore your options</p><h1 className="display">Courses for your<br /><span className="accent-word">next step.</span></h1><p>Compare course areas, programmes and the information to confirm before you apply.</p><form className="course-page-search" action="/courses"><label htmlFor="course-query">Search course</label><input id="course-query" type="search" name="q" defaultValue={q} placeholder="Try MBBS, BDS, Engineering…" /><button className="button button-primary">Search <span aria-hidden="true"><ArrowRightIcon /></span></button></form></div></section>
    <section className="container courses-directory-section"><CourseDirectory courses={courses as Course[]} initialSearch={q} /></section>
  </div>;
}
