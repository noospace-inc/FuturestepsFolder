import { ArrowRightIcon } from "@frontend/components/icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumb } from "@frontend/components/foundation";
import { CourseDirectory, type Course } from "@frontend/components/course-directory";
import { getPublicCourses } from "@backend/db/admin-store";
import { seoMetadata } from "@shared/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = seoMetadata("Courses", "Browse MBBS, BDS, engineering, nursing, law and other course areas with Future Step Global Edu Services in R.S. Puram, Coimbatore, Tamil Nadu.");

export default function CoursesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return <Suspense fallback={<div className="container foundation-home"><p className="eyebrow">Loading courses</p></div>}><CoursesContent searchParams={searchParams} /></Suspense>;
}

async function CoursesContent({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const courses = await getPublicCourses();
  return <div className="courses-page">
    <section className="courses-page-intro"><div className="container"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Courses" }]} /><p className="eyebrow">Explore your options</p><h1 className="display">Courses for your<br /><span className="accent-word">next step.</span></h1><p>Compare course areas, programmes and the information to confirm before you apply.</p><form className="course-page-search" action="/courses"><label htmlFor="course-query">Search course</label><input id="course-query" type="search" name="q" defaultValue={q} placeholder="Try MBBS, BDS, Engineering…" /><button className="button button-primary">Search <span aria-hidden="true"><ArrowRightIcon /></span></button></form></div></section>
    <section className="container courses-directory-section"><CourseDirectory courses={courses as Course[]} initialSearch={q} /></section>
  </div>;
}
