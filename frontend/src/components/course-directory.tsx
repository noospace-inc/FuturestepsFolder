"use client";

import { ArrowRightIcon } from "@frontend/components/icons";
import Link from "next/link";
import { useMemo, useState } from "react";

export type Course = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  duration: string;
  eligibility: string;
  entrance: string;
  "sub-programmes": string[];
  collegeProgramme?: string;
};

export function CourseDirectory({ courses, initialSearch = "" }: { courses: Course[]; initialSearch?: string }) {
  const [category, setCategory] = useState("All courses");
  const [searchText, setSearchText] = useState(initialSearch);

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(courses.map((c) => c.category).filter(Boolean)));
    return ["All courses", ...unique];
  }, [courses]);

  const query = searchText.trim().toLowerCase();
  const alias =
    query === "mbbs"
      ? "medical"
      : query === "bds"
        ? "dental"
        : query.includes("cse") || query === "jee"
          ? "engineering"
          : "";

  const filtered = courses.filter(
    (course) =>
      (category === "All courses" || course.category === category) &&
      (!query ||
        `${course.name} ${course.slug} ${course.category} ${course.summary} ${course["sub-programmes"].join(" ")}`
          .toLowerCase()
          .includes(query) ||
        course.slug === alias),
  );

  return (
    <div className="course-directory">
      <aside className="course-filter" aria-label="Filter courses">
        <p className="eyebrow">Filter courses</p>
        <div className="course-directory-filterbar">
          <input
            type="search"
            className="course-filter-input"
            placeholder="Search courses or specialisations..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            aria-label="Search courses"
          />
          <select
            className="course-filter-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by course area"
          >
            {categoryOptions.map((item) => {
              const count =
                item === "All courses"
                  ? courses.length
                  : courses.filter((course) => course.category === item).length;
              return (
                <option key={item} value={item}>
                  {item} ({count})
                </option>
              );
            })}
          </select>
        </div>
      </aside>
      <div className="course-results" aria-live="polite">
        <div className="course-results-heading">
          <span>{query ? `Search: ${searchText}` : category}</span>
          <span>{filtered.length} courses</span>
        </div>
        {filtered.length ? (
          <ol>
            {filtered.map((course) => (
              <li key={course.slug}>
                <span className="course-row-number">
                  {String(courses.indexOf(course) + 1).padStart(2, "0")}
                </span>
                <div className="course-row-main">
                  <p className="eyebrow">{course.category}</p>
                  <h2>
                    <Link href={`/courses/${course.slug}`}>{course.name}</Link>
                  </h2>
                  <p className="course-row-summary">{course.summary}</p>
                  <p className="course-row-programmes">
                    <span>Sub-programmes</span>
                    {course["sub-programmes"].join(" · ")}
                  </p>
                </div>
                <Link className="course-explore" href={`/courses/${course.slug}`}>
                  Explore <span aria-hidden="true"><ArrowRightIcon /></span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="directory-empty">
            No courses match “{searchText}”. Browse the list or enquire for guidance.
          </p>
        )}
      </div>
    </div>
  );
}
