"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { HERO_ANIMATION_CONFIG, initHeroAnimation } from "@/components/hero-animation";
import "./hero.css";

/**
 * ============================================================================
 * Future Step Global Edu Services (FSGES) — Hero Configuration
 * Edit all copy, courses, placeholder counsellors, stats, and timings here.
 * ============================================================================
 */
export const HERO_CONFIG = {
  headline: {
    line1Prefix: "Your ",
    line1Highlight: "Tamil Nadu",
    line2: "College Journey",
    line3: "Starts Here",
  },
  subtext:
    "Clear admission guidance, college shortlisting, and end-to-end counselling for students and families across Tamil Nadu.",
  primaryCta: "Book Free Consultation",
  guidancePill: "Admission Guidance",

  // Popular Courses card toggles (first 3 animate ON, 4th stays OFF by default)
  courses: [
    { id: "mbbs", label: "MBBS", filterTarget: "Medical", defaultOn: true, color: "#1E6FD9" },
    { id: "bds", label: "BDS", filterTarget: "Dental", defaultOn: true, color: "#0EA5E9" },
    { id: "engineering", label: "Engineering", filterTarget: "Engineering", defaultOn: true, color: "#0B1F4B" },
    { id: "nursing", label: "Nursing", filterTarget: "Nursing", defaultOn: false, color: "#C98B4A" },
  ],

  // Placeholder counsellors — replace with real team members when ready
  counsellors: [
    { id: "c1", initials: "AK", name: "Aravind Kumar", role: "Medical & BDS Advisor" },
    { id: "c2", initials: "PS", name: "Priya Sundaram", role: "Engineering Counsellor" },
    { id: "c3", initials: "VR", name: "Vikram Rajan", role: "Admissions Specialist" },
  ],

  // Placeholder stats — replace with verified figures when ready
  stats: [
    { id: "students", value: 1000, suffix: "+", label: "Students Guided" },
    { id: "colleges", value: 200, suffix: "+", label: "Colleges" },
  ],

  // Animation timings
  timings: {
    lineStagger: 0.12,
    cardPopStagger: 0.15,
    toggleStepSec: 0.32,
    counsellorStagger: 0.14,
    countUpSec: 1.4,
    parallaxMaxPx: 18,
  },
};

function CourseBadgeIcon({ id, color }: { id: string; color: string }) {
  return (
    <span className="fs-course-icon" style={{ backgroundColor: `${color}18`, color }} aria-hidden="true">
      {id === "mbbs" && (
        <svg viewBox="0 0 16 16" fill="none">
          <path d="M8 3.2v9.6M3.2 8h9.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
      {id === "bds" && (
        <svg viewBox="0 0 16 16" fill="none">
          <path d="M8 2.5 13 4.6v3.7c0 2.9-2.1 5-5 5.7-2.9-.7-5-2.8-5-5.7V4.6L8 2.5Z" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      )}
      {id === "engineering" && (
        <svg viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 2.2v1.6M8 12.2v1.6M2.2 8h1.6M12.2 8h1.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
      {id === "nursing" && (
        <svg viewBox="0 0 16 16" fill="none">
          <path
            d="M8 13.2s-4.5-2.8-4.5-6A2.6 2.6 0 0 1 8 5.4a2.6 2.6 0 0 1 4.5 1.8c0 3.2-4.5 6-4.5 6Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      )}
    </span>
  );
}

export function AnimatedHero() {
  const heroRef = useRef<HTMLElement>(null);
  const [activeCourses, setActiveCourses] = useState<Record<string, boolean>>({
    mbbs: false,
    bds: false,
    engineering: false,
    nursing: false,
  });

  useEffect(() => {
    const root = heroRef.current;
    if (!root || typeof window === "undefined") return;

    return initHeroAnimation(root, {
      courseIds: HERO_CONFIG.courses.map((c) => c.id),
      defaultOnCourseIds: HERO_CONFIG.courses.filter((c) => c.defaultOn).map((c) => c.id),
      setCourseState: (courseId, on) => {
        setActiveCourses((prev) => ({ ...prev, [courseId]: on }));
      },
      setAllDefaultCourses: () => {
        setActiveCourses({ mbbs: true, bds: true, engineering: true, nursing: false });
      },
    });
  }, []);

  const openConsultation = () => {
    window.dispatchEvent(new CustomEvent("futurestep-open-enquiry", { detail: { collegeName: "" } }));
  };

  const handleToggleCourse = (courseId: string, filterTarget: string) => {
    const nextOn = !activeCourses[courseId];
    setActiveCourses((prev) => ({ ...prev, [courseId]: nextOn }));
    if (nextOn) {
      window.dispatchEvent(
        new CustomEvent("futurestep-course-search", {
          detail: { course: filterTarget, state: "Tamil Nadu", level: "" },
        }),
      );
      const coursesSection = document.getElementById("courses");
      if (coursesSection) {
        const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth";
        coursesSection.scrollIntoView({ behavior, block: "start" });
      }
    }
  };

  return (
    <section ref={heroRef} className="fs-hero" aria-label="Future Step Global Edu Services hero">
      {/* Pale-blue background rectangles (top-left & bottom-right) + drifting dots */}
      <div className="fs-bg-layer" aria-hidden="true">
        <div className="fs-bg-block fs-bg-block-tl" />
        <div className="fs-bg-block fs-bg-block-br" />
        <svg className="fs-bg-dots" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" fill="none">
          <circle className="fs-dot fs-dot-1" cx="120" cy="610" r="5" fill="#4FD8E8" fillOpacity="0.45" />
          <circle className="fs-dot fs-dot-2" cx="670" cy="110" r="4" fill="#1E6FD9" fillOpacity="0.28" />
          <circle className="fs-dot fs-dot-3" cx="1310" cy="630" r="5" fill="#1E6FD9" fillOpacity="0.22" />
          <circle className="fs-dot fs-dot-4" cx="560" cy="660" r="3.5" fill="#4FD8E8" fillOpacity="0.5" />
          <circle className="fs-dot fs-dot-5" cx="1340" cy="140" r="4" fill="#C98B4A" fillOpacity="0.35" />
        </svg>
      </div>

      <div className="fs-hero-inner">
        <div className="fs-hero-grid">
          {/* LEFT COLUMN (~48%) */}
          <div className="fs-hero-copy">
            <h1 className="fs-h1">
              <span className="fs-line-mask">
                <span className="fs-line-inner">
                  {HERO_CONFIG.headline.line1Prefix}
                  <span className="fs-grad-sweep">{HERO_CONFIG.headline.line1Highlight}</span>
                </span>
              </span>
              <span className="fs-line-mask">
                <span className="fs-line-inner">
                  <span className="fs-grad-sweep">{HERO_CONFIG.headline.line2}</span>
                </span>
              </span>
              <span className="fs-line-mask fs-line-underlined">
                <span className="fs-line-inner">
                  {HERO_CONFIG.headline.line3}
                  <svg className="fs-underline-svg" viewBox="0 0 280 18" fill="none" aria-hidden="true">
                    <path
                      className="fs-underline-path"
                      d="M4 12 C86 3, 194 3, 274 11"
                      stroke="#1E6FD9"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  {/* Small blue cursor/pointer mark near end of headline */}
                  <svg className="fs-cursor-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M5 3.5 19.5 11l-6.4 1.8-2.3 6.2L5 3.5Z"
                      fill="#1E6FD9"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </span>
            </h1>

            <p className="fs-sub">{HERO_CONFIG.subtext}</p>

            <div className="fs-actions">
              <button type="button" className="fs-btn-navy" onClick={openConsultation}>
                <span>{HERO_CONFIG.primaryCta}</span>
                <span className="fs-btn-arrow" aria-hidden="true">
                  <svg viewBox="0 0 18 18" fill="none" width="16" height="16">
                    <path
                      d="M5 13 13 5M7 5h6v6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN (~52%): Layered Composition + Far-Right Stats */}
          <div className="fs-visual-col">
            <div className="fs-collage">
              {/* 1. Campus Photo Card (top, behind everything, hidden <768px) */}
              <div className="fs-parallax-slot fs-campus-slot" data-depth={HERO_ANIMATION_CONFIG.parallax.depths.campus}>
                <div className="fs-campus-card fs-hover-card">
                  <Image
                    src="/assets/campus.jpg"
                    alt="College campus in Tamil Nadu"
                    width={460}
                    height={300}
                    sizes="250px"
                    priority
                    loading="eager"
                    className="fs-campus-img"
                  />
                </div>
              </div>

              {/* 2. Large Navy-Blue Rounded Card with Cyan Wave Lines */}
              <div className="fs-parallax-slot fs-navy-slot" data-depth={HERO_ANIMATION_CONFIG.parallax.depths.navy}>
                <div className="fs-navy-card">
                  <svg className="fs-card-waves" viewBox="0 0 420 140" fill="none" aria-hidden="true">
                    <path
                      className="fs-wave-path"
                      d="M-20 96 C90 48, 210 124, 330 72 C372 54, 405 64, 440 52"
                      stroke="#4FD8E8"
                      strokeWidth="2.6"
                      strokeOpacity="0.88"
                    />
                    <path
                      className="fs-wave-path"
                      d="M-20 118 C110 72, 230 138, 345 92 C382 78, 412 84, 440 76"
                      stroke="#4FD8E8"
                      strokeWidth="1.8"
                      strokeOpacity="0.48"
                    />
                  </svg>
                </div>
              </div>

              {/* 3. Transparent PNG Student Cut-Out standing on the Navy Card */}
              <div className="fs-parallax-slot fs-student-slot" data-depth={HERO_ANIMATION_CONFIG.parallax.depths.student}>
                <div className="fs-student-cutout">
                  <Image
                    src="/assets/student.png"
                    alt="Tamil Nadu college student preparing for admissions"
                    width={420}
                    height={500}
                    sizes="(max-width: 767px) 82vw, (max-width: 1024px) 44vw, 340px"
                    priority
                    loading="eager"
                    className="fs-student-png"
                  />
                </div>
              </div>

              {/* 4. White Card "Popular Courses" (overlapping top-left of campus, hidden <768px) */}
              <div className="fs-parallax-slot fs-courses-slot" data-depth={HERO_ANIMATION_CONFIG.parallax.depths.floatingCards}>
                <div className="fs-courses-card fs-pop-item fs-hover-card">
                  <p className="fs-card-title">Popular Courses</p>
                  <ul className="fs-course-toggles">
                    {HERO_CONFIG.courses.map((course) => {
                      const isOn = activeCourses[course.id];
                      return (
                        <li key={course.id}>
                          <span className="fs-course-label">
                            <CourseBadgeIcon id={course.id} color={course.color} />
                            <span>{course.label}</span>
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isOn}
                            aria-label={`Filter ${course.label} courses`}
                            className={`fs-toggle${isOn ? " is-on" : ""}`}
                            onClick={() => handleToggleCourse(course.id, course.filterTarget)}
                          >
                            <span className="fs-toggle-knob" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* 5. White Card "Our Counsellors" (overlapping bottom-left of student card) */}
              <div className="fs-parallax-slot fs-counsellors-slot" data-depth={HERO_ANIMATION_CONFIG.parallax.depths.floatingCards}>
                <div className="fs-counsellors-card fs-pop-item fs-hover-card">
                  <p className="fs-card-title">Our Counsellors</p>
                  <ul className="fs-counsellor-list">
                    {HERO_CONFIG.counsellors.map((person) => (
                      <li className="fs-counsellor-row" key={person.id}>
                        <span className="fs-avatar" aria-hidden="true">
                          {person.initials}
                        </span>
                        <span className="fs-person-meta">
                          <strong>{person.name}</strong>
                          <small>{person.role}</small>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 6. Blue Pill "Admission Guidance" (right edge, overlapping student card) */}
              <div className="fs-parallax-slot fs-pill-slot" data-depth={HERO_ANIMATION_CONFIG.parallax.depths.pill}>
                <div className="fs-guidance-pill fs-pop-item">
                  <svg className="fs-cap-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 4L2 9l10 5 10-5-10-5Z"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M6 11.5V16c0 1.8 2.7 3.2 6 3.2s6-1.4 6-3.2v-4.5M22 10v5"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>{HERO_CONFIG.guidancePill}</span>
                </div>
              </div>
            </div>

            {/* 7. Stats Stacked at Far Right */}
            <div className="fs-stats-col" aria-label="Future Step highlights">
              {HERO_CONFIG.stats.map((stat) => (
                <div className="fs-stat-block" key={stat.id}>
                  <span
                    className="fs-stat-num"
                    data-stat-target={stat.value}
                    data-stat-suffix={stat.suffix}
                  >
                    0{stat.suffix}
                  </span>
                  <span className="fs-stat-lbl">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
