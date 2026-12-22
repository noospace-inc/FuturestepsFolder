"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@frontend/components/icons";
import { HERO_ANIMATION_CONFIG, initHeroAnimation } from "@frontend/components/hero-animation";
import "./hero.css";

/**
 * ============================================================================
 * Future Step Global Edu Services (FSGES) — Hero Configuration
 * Edit all copy, courses, placeholder counsellors, stats, and timings here.
 * ============================================================================
 */
export const HERO_CONFIG = {
  slideIntervalMs: 4000,
  slides: [
    { eyebrow: "Admissions 2027-28", before: "Your Future Step Starts", accent: "Here", after: "" },
    { eyebrow: "MBBS / BDS / Engineering / Nursing", before: "200+", accent: "colleges", after: "across Tamil Nadu" },
    { eyebrow: "Clear guidance, one step at a time", before: "Free", accent: "counselling", after: "for students & parents" },
    { eyebrow: "Plan your next step with confidence", before: "Education loan", accent: "guidance", after: "" },
  ],
  subtext:
    "Clear admission guidance, college shortlisting, and end-to-end counselling across Tamil Nadu.",
  primaryCta: "Book Free Consultation",
  secondaryCta: "Explore Services",
  guidancePill: "Admission Guidance",

  // Popular Courses card toggles (first 3 animate ON, 4th stays OFF by default)
  courses: [
    { id: "mbbs", label: "MBBS", filterTarget: "Medical", defaultOn: true, color: "#1E6FD9" },
    { id: "bds", label: "BDS", filterTarget: "Dental", defaultOn: true, color: "#0EA5E9" },
    { id: "engineering", label: "Engineering", filterTarget: "Engineering", defaultOn: true, color: "#0B1F4B" },
    { id: "nursing", label: "Nursing", filterTarget: "Nursing", defaultOn: false, color: "#C98B4A" },
  ],

  // Trust highlights card (bottom-left of hero collage)
  trustHighlights: [
    { id: "trusted", label: "100% Trusted" },
    { id: "services", label: "Professional Services" },
    { id: "experience", label: "6+ Years of Experience" },
  ],

  // Placeholder stats — replace with verified figures when ready
  stats: [
    { id: "students", value: 10, suffix: "K+", label: "Students Guided" },
    { id: "colleges", value: 200, suffix: "+", label: "Colleges" },
    { id: "experience", value: 6, suffix: "+", label: "Years Experience" },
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
  const [slideIndex, setSlideIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [activeCourses, setActiveCourses] = useState<Record<string, boolean>>({
    mbbs: false,
    bds: false,
    engineering: false,
    nursing: false,
  });

  useEffect(() => {
    if (hovered || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setSlideIndex((current) => (current + 1) % HERO_CONFIG.slides.length);
    }, HERO_CONFIG.slideIntervalMs);
    return () => window.clearInterval(timer);
  }, [hovered]);

  const slide = HERO_CONFIG.slides[slideIndex];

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
    <section
      ref={heroRef}
      className="fs-hero"
      aria-label="Future Step Global Edu Services hero"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Staircase-style animated background: gradient mesh, drifting circuits, orbit rings, black dots & hexagons */}
      <div className="fs-bg-layer" aria-hidden="true">
        <div className="fs-hero-mesh" />
        <svg className="fs-hero-circuit-bg" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" fill="none">
          <g stroke="#1E6FD9" strokeOpacity="0.09" strokeWidth="1.2" strokeLinecap="round">
            <path d="M0 120H180V220H360V150H540M120 0V120M360 220V380H220V520H80M760 0V140H920V260H1200M640 720V560H820V440H1040V580H1200M460 720V600H620" />
            <circle cx="540" cy="150" r="4" fill="#1E6FD9" fillOpacity="0.16" />
            <circle cx="80" cy="520" r="4" fill="#1E6FD9" fillOpacity="0.16" />
            <circle cx="920" cy="260" r="4" fill="#1E6FD9" fillOpacity="0.16" />
            <circle cx="620" cy="600" r="4" fill="#1E6FD9" fillOpacity="0.16" />
          </g>
        </svg>
        <svg className="fs-hero-orbits-bg" viewBox="0 0 600 470" fill="none">
          <circle
            className="fs-bg-orbit"
            cx="325"
            cy="235"
            r="205"
            stroke="#0B1F4B"
            strokeOpacity="0.09"
            strokeWidth="1.2"
            strokeDasharray="8 8"
          />
          <circle
            className="fs-bg-orbit-inner"
            cx="325"
            cy="235"
            r="160"
            stroke="#4FD8E8"
            strokeOpacity="0.24"
            strokeWidth="1.2"
            strokeDasharray="44 18"
          />
          <g stroke="#1E6FD9" strokeOpacity="0.12" strokeWidth="1.2" strokeLinecap="round">
            <path d="M24 90 H112 V146 H194" />
            <path d="M40 420 H156 V392 H242" />
            <path d="M398 46 H490 V86 H564" />
            <path d="M430 412 H534 V332 H578" />
            <circle cx="194" cy="146" r="3" fill="#1E6FD9" fillOpacity="0.18" />
            <circle cx="242" cy="392" r="3" fill="#1E6FD9" fillOpacity="0.18" />
            <circle cx="564" cy="86" r="3" fill="#1E6FD9" fillOpacity="0.18" />
          </g>
          <g className="fs-bg-particles">
            <circle className="fs-dot fs-dot-1" cx="76" cy="172" r="5" fill="#0A0A0A" />
            <circle className="fs-dot fs-dot-2" cx="236" cy="84" r="3.5" fill="#0A0A0A" />
            <circle className="fs-dot fs-dot-3" cx="562" cy="256" r="5" fill="#0A0A0A" />
            <circle className="fs-dot fs-dot-4" cx="316" cy="414" r="4" fill="#0A0A0A" />
            <polygon className="fs-dot fs-dot-5" points="58,266 66,261 74,266 74,276 66,281 58,276" fill="#0A0A0A" />
            <polygon
              className="fs-dot fs-dot-2"
              points="464,366 472,361 480,366 480,376 472,381 464,376"
              fill="#0A0A0A"
              stroke="#4FD8E8"
              strokeWidth="1.2"
            />
          </g>
        </svg>
      </div>

      <div className="fs-hero-inner">
        <div className="fs-hero-grid">
          {/* LEFT COLUMN (~48%) */}
          <div className="fs-hero-copy">
            <div key={slide.before} className="fs-slide-swap">
              <p className="fs-hero-tag">{slide.eyebrow}</p>
              <h1 className="fs-h1">
                {slide.before} <span className="fs-grad-sweep">{slide.accent}</span>
                {slide.after ? ` ${slide.after}` : ""}
              </h1>
            </div>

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
              <Link href="/#services" className="fs-btn-outline">
                <span>{HERO_CONFIG.secondaryCta}</span>
                <ArrowRightIcon aria-hidden="true" />
              </Link>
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

              {/* 5. Dark Trust Card (overlapping bottom-left of student card) */}
              <div className="fs-parallax-slot fs-counsellors-slot" data-depth={HERO_ANIMATION_CONFIG.parallax.depths.floatingCards}>
                <div className="fs-counsellors-card fs-pop-item fs-hover-card">
                  <Image
                    src="/images/library-placeholder.webp"
                    alt=""
                    fill
                    sizes="250px"
                    className="fs-trust-bg"
                  />
                  <div className="fs-trust-scrim" aria-hidden="true" />
                  <ul className="fs-counsellor-list">
                    {HERO_CONFIG.trustHighlights.map((item) => (
                      <li className="fs-counsellor-row" key={item.id}>
                        <span className="fs-avatar" aria-hidden="true">
                          {item.id === "trusted" && (
                            <svg viewBox="0 0 24 24" fill="none" width="15" height="15">
                              <path d="M12 3 4.5 6.2v5.1c0 4.6 3.2 8.7 7.5 9.7 4.3-1 7.5-5.1 7.5-9.7V6.2L12 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                              <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                          {item.id === "services" && (
                            <svg viewBox="0 0 24 24" fill="none" width="15" height="15">
                              <circle cx="9" cy="8.5" r="3" stroke="currentColor" strokeWidth="1.8" />
                              <path d="M3.5 18.5c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                              <circle cx="16.5" cy="9.5" r="2.2" stroke="currentColor" strokeWidth="1.6" />
                              <path d="M17.5 14.2c1.8.4 3 1.7 3 3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                            </svg>
                          )}
                          {item.id === "experience" && (
                            <svg viewBox="0 0 24 24" fill="none" width="15" height="15">
                              <rect x="4" y="5" width="16" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
                              <path d="M8 3.5V6.5M16 3.5V6.5M4 9.5h16M8.5 13.5h2M13.5 13.5h2M8.5 16.8h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                          )}
                        </span>
                        <span className="fs-person-meta">
                          <strong>{item.label}</strong>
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
