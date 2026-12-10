"use client";

import { ArrowRightIcon } from "@/components/icons";
import Link from "next/link";
import { useState } from "react";

export type Course = {
  slug: string; name: string; category: string; summary: string; duration: string;
  eligibility: string; entrance: string; "sub-programmes": string[]; collegeProgramme?: string;
};

const categoryOptions = ["All courses", "Health & medical", "Engineering & technology", "Business & society", "Land & hospitality"];

export function CourseDirectory({ courses, initialSearch = "" }: { courses: Course[]; initialSearch?: string }) {
  const [category, setCategory] = useState("All courses");
  const query = initialSearch.trim().toLowerCase();
  const alias = query === "mbbs" ? "medical" : query === "bds" ? "dental" : query.includes("cse") || query === "jee" ? "engineering" : "";
  const filtered = courses.filter((course) => (category === "All courses" || course.category === category) && (!query || `${course.name} ${course.slug} ${course.summary} ${course["sub-programmes"].join(" ")}`.toLowerCase().includes(query) || course.slug === alias));
  return <div className="course-directory">
    <aside className="course-filter" aria-label="Filter courses by area"><p className="eyebrow">Browse by area</p><ul>{categoryOptions.map((item) => {
      const count = item === "All courses" ? courses.length : courses.filter((course) => course.category === item).length;
      return <li key={item}><button aria-pressed={category === item} onClick={() => setCategory(item)}><span>{item}</span><span>{count}</span></button></li>;
    })}</ul></aside>
    <div className="course-results" aria-live="polite"><div className="course-results-heading"><span>{query ? `Search: ${initialSearch}` : category}</span><span>{filtered.length} courses</span></div>{filtered.length ? <ol>{filtered.map((course) => <li key={course.slug}><span className="course-row-number">{String(courses.indexOf(course) + 1).padStart(2, "0")}</span><div className="course-row-main"><p className="eyebrow">{course.category}</p><h2><Link href={`/courses/${course.slug}`}>{course.name}</Link></h2><p className="course-row-summary">{course.summary}</p><p className="course-row-programmes"><span>Sub-programmes</span>{course["sub-programmes"].join(" · ")}</p></div><Link className="course-explore" href={`/courses/${course.slug}`}>Explore <span aria-hidden="true"><ArrowRightIcon /></span></Link></li>)}</ol> : <p className="directory-empty">No courses match “{initialSearch}”. Browse the list or enquire for guidance.</p>}</div>
  </div>;
}
