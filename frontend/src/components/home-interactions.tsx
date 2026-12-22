"use client";

import { ArrowUpRightIcon, ArrowRightIcon, ArrowLeftIcon, ChevronDownIcon, CheckIcon, SearchIcon } from "@frontend/components/icons";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import siteData from "@shared/data/site.json";
import collegesDirectory from "@data/colleges.json";

type SearchCollegeEntry = {
  id: string;
  name: string;
  city: string;
  state: string;
  programme: string;
  programmes: string[];
};

const searchableColleges: SearchCollegeEntry[] = Object.values(
  collegesDirectory as Record<
    string,
    {
      programme?: string;
      colleges?: { id?: string; name: string; city?: string; state?: string; programmes?: string[] }[];
    }
  >,
).flatMap((bucket) =>
  (bucket.colleges ?? [])
    .filter((c) => Boolean(c.id))
    .map((c) => ({
      id: c.id!,
      name: c.name,
      city: c.city ?? "Tamil Nadu",
      state: c.state ?? "Tamil Nadu",
      programme: bucket.programme ?? "Admissions",
      programmes: c.programmes ?? [],
    })),
);

const heroSlides = [
  { before: "Your Future Step Starts", accent: "Here", after: "", eyebrow: "Admissions 2027-28", next: "Explore your course options", image: "/images/campus-placeholder.webp", alt: "Representative photo placeholder: students walking across a university campus", replace: "REPLACE: students on a college campus" },
  { before: "200+", accent: "colleges", after: "across South India", eyebrow: "MBBS / BDS / Engineering / Nursing", next: "Free counselling for students & parents", image: "/images/library-placeholder.webp", alt: "Representative photo placeholder: students working together", replace: "REPLACE: students exploring college options" },
  { before: "Free", accent: "counselling", after: "for students & parents", eyebrow: "Clear guidance, one step at a time", next: "Education loan guidance", image: "/images/campus-placeholder.webp", alt: "Representative photo placeholder: students sharing a conversation outdoors", replace: "REPLACE: student and parent counselling" },
  { before: "Education loan", accent: "guidance", after: "", eyebrow: "Plan your next step with confidence", next: "Your Future Step Starts Here", image: "/images/library-placeholder.webp", alt: "Representative photo placeholder: healthcare students in a clinical learning environment", replace: "REPLACE: students planning their education" },
];

const popular = [
  "MBBS",
  "BDS",
  "B.E. CSE",
  "Nursing",
  "Pharmacy",
  "Law",
  "MBA",
  "Allied Health",
  "Agriculture",
  "Architecture",
  "Aviation",
  "Marine",
  "Hotel Management",
];
const popularAreas = [
  { name: "Tamil Nadu", href: "/study-in-india/tamil-nadu" },
  { name: "Puducherry", href: "/study-in-india/puducherry" },
  { name: "Bengaluru", href: "/study-in-india/karnataka-bengaluru" },
  { name: "Chennai", href: "/study-in-india/tamil-nadu" },
  { name: "Coimbatore", href: "/study-in-india/tamil-nadu" },
  { name: "Salem", href: "/study-in-india/tamil-nadu" },
  { name: "Trichy", href: "/study-in-india/tamil-nadu" },
  { name: "Mysuru", href: "/study-in-india/karnataka-bengaluru" },
];
const courseAlias: Record<string, string> = { MBBS: "Medical", BDS: "Dental", "B.E. CSE": "Engineering", MBA: "Management" };

export function HomeHero() {
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    if (hovered || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setCurrent((value) => (value + 1) % heroSlides.length), 3500);
    return () => window.clearInterval(timer);
  }, [hovered]);
  const slide = heroSlides[current];
  const move = (offset: number) => setCurrent((value) => (value + offset + heroSlides.length) % heroSlides.length);
  return <section className="home-hero" aria-label="Future Step highlights" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
    <div className="hero-photos" aria-hidden="true">{heroSlides.map((item, i) => <div className={`hero-photo${i === current ? " is-active" : ""}`} key={item.before}><Image src={item.image} alt="" fill sizes="100vw" quality={60} preload={i === 0} fetchPriority={i === 0 ? "high" : undefined} /></div>)}</div>
    <svg className="hero-circuit" viewBox="0 0 360 700" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1"><path d="M0 78H72V154H184V228H318M0 214H42V274H132V347H264V422H360M0 428H76V480H185V552H300M0 604H108V633H255M72 154V89H179V36H292M132 347H61V398H0M184 228V174H249V112H360" /><path d="M312 218h8v8h-8zM258 343h8v8h-8zM294 548h8v8h-8zM284 32h8v8h-8zM176 150h8v8h-8z" /></g></svg>
    <div className="container hero-content">
      <div className="hero-copy" key={slide.before}><p className="hero-eyebrow">{slide.eyebrow}</p><h1 className="display">{slide.before} <span>{slide.accent}</span>{slide.after && ` ${slide.after}`}</h1><p className="hero-caption">Education guidance for students and families across Tamil Nadu, Puducherry and Bengaluru.</p><div className="hero-ctas"><a href="#enquiry" className="button button-primary">Talk to a counsellor <span aria-hidden="true"><ArrowUpRightIcon /></span></a><a href="#courses" className="hero-secondary">Explore courses <span aria-hidden="true"><ArrowRightIcon /></span></a></div></div>
      <div className="hero-bottom"><span className="hero-replace" role="img" aria-label={slide.alt}>{slide.replace}</span><div className="hero-next"><span>Up next</span><strong>{slide.next}</strong></div><div className="hero-controls"><span className="hero-counter"><b>{String(current + 1).padStart(2, "0")}</b> / 04</span><button aria-label="Previous slide" onClick={() => move(-1)}><ArrowLeftIcon /></button><button aria-label="Next slide" onClick={() => move(1)}><ArrowRightIcon /></button></div></div>
    </div>
  </section>;
}

const levelOptions = [
  { value: "", label: "All levels" },
  { value: "Undergraduate", label: "Undergraduate" },
  { value: "Postgraduate", label: "Postgraduate" },
  { value: "Diploma", label: "Diploma" },
];

const stateOptions = [
  { value: "", label: "Any destination" },
  ...siteData.destinations.map((item) => ({ value: item.name, label: item.name })),
];

export function StudySearch() {
  const [course, setCourse] = useState("");
  const [level, setLevel] = useState("");
  const [state, setState] = useState("");
  const [openMenu, setOpenMenu] = useState<"level" | "state" | null>(null);
  const [showCollegeResults, setShowCollegeResults] = useState(false);
  const levelRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<HTMLDivElement>(null);
  const searchShellRef = useRef<HTMLDivElement>(null);

  const matchedColleges = useMemo(() => {
    const q = course.trim().toLowerCase();
    if (q.length < 2 && !state) return [];
    return searchableColleges
      .filter((c) => {
        if (state) {
          const st = state.toLowerCase();
          const cCity = c.city.toLowerCase();
          const cState = c.state.toLowerCase();
          if (st.includes("bengaluru")) {
            if (!cCity.includes("bengaluru") && !cState.includes("karnataka")) return false;
          } else if (!cState.includes(st) && !cCity.includes(st)) {
            return false;
          }
        }
        if (!q) return true;
        const hay = [c.name, c.city, c.state, c.programme, ...c.programmes].join(" ").toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 8);
  }, [course, state]);

  useEffect(() => {
    if (!openMenu && !showCollegeResults) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!levelRef.current?.contains(target) && !stateRef.current?.contains(target)) {
        setOpenMenu(null);
      }
      if (!searchShellRef.current?.contains(target)) {
        setShowCollegeResults(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setShowCollegeResults(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu, showCollegeResults]);

  const search = (nextCourse = course, nextState = state, nextLevel = level) => {
    const trimmed = nextCourse.trim();
    const aliasMatch = Object.entries(courseAlias).find(([key]) => key.toLowerCase() === trimmed.toLowerCase())?.[1];
    const resolvedCourse = aliasMatch ?? trimmed;
    window.dispatchEvent(new CustomEvent("futurestep-course-search", { detail: { course: resolvedCourse, state: nextState, level: nextLevel } }));
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    document.getElementById("courses")?.scrollIntoView({ behavior, block: "start" });
  };
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOpenMenu(null);
    if (matchedColleges.length > 0) {
      setShowCollegeResults(true);
      return;
    }
    search();
  };
  const selectedLevelLabel = levelOptions.find((option) => option.value === level)?.label ?? "All levels";
  const selectedStateLabel = stateOptions.find((option) => option.value === state)?.label ?? "Any destination";

  return <section className="study-search" aria-label="Search courses and colleges">
    <div className="container search-container-wrap" ref={searchShellRef}>
      <form className="search-bar-shell" onSubmit={onSubmit}>
        <label className="search-input-group">
          <span className="search-input-icon" aria-hidden="true"><SearchIcon /></span>
          <span className="search-input-copy">
            <span className="search-field-label">What do you want to study?</span>
            <input
              type="text"
              value={course}
              onFocus={() => { if (matchedColleges.length > 0) setShowCollegeResults(true); }}
              onChange={(event) => {
                setCourse(event.target.value);
                setShowCollegeResults(event.target.value.trim().length >= 2);
              }}
              placeholder='Try "MBBS", "VIT", "Nursing" or "Coimbatore"'
              aria-label="What do you want to study?"
            />
          </span>
        </label>
        <div className="search-divider" aria-hidden="true" />
        <div className="search-dropdown" ref={levelRef}>
          <button
            type="button"
            className="search-dropdown-trigger"
            aria-haspopup="listbox"
            aria-expanded={openMenu === "level"}
            onClick={() => setOpenMenu((current) => (current === "level" ? null : "level"))}
          >
            <span>
              <span className="search-field-label">Level</span>
              <strong className="search-dropdown-value">{selectedLevelLabel}</strong>
            </span>
            <span className={`search-dropdown-chevron${openMenu === "level" ? " is-open" : ""}`} aria-hidden="true"><ChevronDownIcon /></span>
          </button>
          {openMenu === "level" && (
            <ul className="search-dropdown-menu" role="listbox" aria-label="Select study level">
              {levelOptions.map((option) => {
                const selected = option.value === level;
                return (
                  <li key={option.label} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      className={selected ? "is-selected" : undefined}
                      onClick={() => { setLevel(option.value); setOpenMenu(null); }}
                    >
                      <span>{option.label}</span>
                      {selected && <CheckIcon aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="search-divider" aria-hidden="true" />
        <div className="search-dropdown" ref={stateRef}>
          <button
            type="button"
            className="search-dropdown-trigger"
            aria-haspopup="listbox"
            aria-expanded={openMenu === "state"}
            onClick={() => setOpenMenu((current) => (current === "state" ? null : "state"))}
          >
            <span>
              <span className="search-field-label">State</span>
              <strong className="search-dropdown-value">{selectedStateLabel}</strong>
            </span>
            <span className={`search-dropdown-chevron${openMenu === "state" ? " is-open" : ""}`} aria-hidden="true"><ChevronDownIcon /></span>
          </button>
          {openMenu === "state" && (
            <ul className="search-dropdown-menu" role="listbox" aria-label="Select destination">
              {stateOptions.map((option) => {
                const selected = option.value === state;
                return (
                  <li key={option.label} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      className={selected ? "is-selected" : undefined}
                      onClick={() => { setState(option.value); setOpenMenu(null); }}
                    >
                      <span>{option.label}</span>
                      {selected && <CheckIcon aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <button className="button button-primary search-submit-btn" type="submit">Search <span aria-hidden="true"><ArrowRightIcon /></span></button>
      </form>
      {showCollegeResults && matchedColleges.length > 0 && (
        <div className="search-college-results" role="region" aria-label="Matching colleges">
          <div className="search-college-results-head">
            <span>Matching colleges ({matchedColleges.length})</span>
            <button type="button" onClick={() => { setShowCollegeResults(false); search(); }}>
              Explore courses instead →
            </button>
          </div>
          <ul>
            {matchedColleges.map((c) => (
              <li key={c.id}>
                <Link href={`/colleges/${c.id}`} onClick={() => setShowCollegeResults(false)}>
                  <div>
                    <strong>{c.name}</strong>
                    <small>{c.city}, {c.state}</small>
                  </div>
                  <span className="search-college-badge">{c.programme}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
    <div className="popular-searches">
      <div className="container popular-searches-inner">
        <span className="popular-searches-label">Popular courses</span>
        <div className="popular-marquee-wrap">
          <div className="popular-marquee-track">
            {[...popular, ...popular, ...popular, ...popular].map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="popular-course-item"
                aria-hidden={index >= popular.length || undefined}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
    <div className="popular-areas">
      <div className="container popular-searches-inner">
        <span className="popular-areas-label">Popular areas</span>
        <div className="popular-marquee-wrap">
          <div className="popular-marquee-track popular-marquee-reverse">
            {[...popularAreas, ...popularAreas, ...popularAreas, ...popularAreas].map((area, index) => (
              <span
                key={`${area.name}-${index}`}
                className="popular-area-item"
                aria-hidden={index >= popularAreas.length || undefined}
              >
                {area.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>;
}

export function CourseScroller() {
  const [filter, setFilter] = useState("");
  const [destination, setDestination] = useState("");
  const [level, setLevel] = useState("");
  useEffect(() => {
    const onSearch = (event: Event) => {
      const detail = (event as CustomEvent<{ course: string; state: string; level?: string }>).detail;
      setFilter(detail.course);
      setDestination(detail.state);
      setLevel(detail.level ?? "");
    };
    window.addEventListener("futurestep-course-search", onSearch);
    return () => window.removeEventListener("futurestep-course-search", onSearch);
  }, []);
  const visibleCourses = siteData.courses.filter((item) => !filter || item.toLowerCase().includes(filter.toLowerCase()));
  const tilePhoto = (course: string) => {
    const map: Record<string, string> = {
      Engineering: "/course_photos/engineering.jpg",
      Medical: "/course_photos/medical.jpg",
      Dental: "/course_photos/dental.jpg",
      Nursing: "/course_photos/nursing.jpg",
      "Allied Health Science": "/course_photos/allied-health-science.jpg",
      Pharmacy: "/course_photos/pharmacy.jpg",
      "Arts & Science": "/course_photos/arts-science.jpg",
      Management: "/course_photos/management.jpg",
      Law: "/course_photos/law.jpg",
      Agriculture: "/course_photos/agriculture.jpg",
      Veterinary: "/course_photos/veterinary.jpg",
      Architecture: "/course_photos/architecture.jpg",
      Aviation: "/course_photos/aviation.jpg",
      Marine: "/course_photos/marine.jpg",
      "Hotel Management": "/course_photos/hotel-management.jpg",
    };
    return map[course] ?? "/images/campus-placeholder.webp";
  };
  const courseSlugMap: Record<string, string> = {
    "Allied Health Science": "allied-health-science",
    "Arts & Science": "arts-science",
    "Hotel Management": "hotel-management",
  };
  const courseHref = (course: string) =>
    `/courses/${courseSlugMap[course] ?? course.toLowerCase().replace(/\s+/g, "-")}`;
  const shouldLoop = visibleCourses.length >= 4;
  const displayCourses = shouldLoop ? [...visibleCourses, ...visibleCourses] : visibleCourses;
  return <>
    {(destination || level) && <p className="course-result-note">Course selection: {filter || "all courses"}{level ? ` · Level: ${level}` : ""}{destination ? ` · Preferred destination: ${destination}` : ""}. Ask our counsellors to confirm current college availability.</p>}
    <div className="course-scroller" id="course-list" aria-label="Course areas">
      {visibleCourses.length ? (
        <div className={`course-scroller-track${shouldLoop ? " is-animated" : ""}`}>
          {displayCourses.map((course, index) => (
            <Link
              className="course-tile"
              href={courseHref(course)}
              key={`${course}-${index}`}
              aria-hidden={shouldLoop && index >= visibleCourses.length ? true : undefined}
              tabIndex={shouldLoop && index >= visibleCourses.length ? -1 : undefined}
            >
              <Image src={tilePhoto(course)} alt="" fill sizes="(max-width: 640px) 78vw, (max-width: 1100px) 36vw, 285px" unoptimized loading="lazy" />
              <span className="tile-number" aria-hidden="true">{String((index % visibleCourses.length) + 1).padStart(2, "0")}</span>
              <strong>{course}</strong>
              <span className="tile-arrow" aria-hidden="true"><ArrowUpRightIcon /></span>
            </Link>
          ))}
        </div>
      ) : <p className="course-empty">No exact course tile for this search. Contact us and we’ll help you find the right option.</p>}
    </div>
  </>;
}

export function TestimonialCarousel() {
  const [index, setIndex] = useState(0);
  const quotes = [
    {
      quote: "Future Step helped our family compare Tamil Nadu private and deemed MBBS fee structures clearly and kept every counselling round stress-free.",
      name: "Kavya S.",
      course: "MBBS",
      college: "PSG Institute of Medical Sciences, Coimbatore",
      photo: "/assets/student.png",
    },
    {
      quote: "Their choice-filling guidance for TNEA and Coimbatore engineering colleges gave us confidence at every step from rank analysis to admission.",
      name: "Karthik R.",
      course: "B.E. Computer Science",
      college: "Kumaraguru College of Technology, Coimbatore",
      photo: "/images/campus-engineering.jpg",
    },
    {
      quote: "From NEET counselling documentation to BDS college shortlisting, the counsellors explained every quota and fee detail patiently.",
      name: "Nivetha M.",
      course: "BDS",
      college: "Saveetha Dental College & Hospital, Chennai",
      photo: "/images/campus-dental.jpg",
    },
  ];
  const item = quotes[index];
  return <div className="testimonial-carousel"><div className="testimonial-photo" style={{ position: "relative", overflow: "hidden", background: "#eef6ff" }}><Image src={item.photo} alt={`${item.name} — ${item.course}`} fill sizes="260px" unoptimized style={{ objectFit: "cover", objectPosition: "center top" }} /></div><div className="testimonial-copy" aria-live="polite"><span className="quote-mark" aria-hidden="true">“</span><blockquote>{item.quote}</blockquote><div className="testimonial-by"><strong>{item.name}</strong><span>{item.course} · {item.college}</span></div><div className="testimonial-controls"><button aria-label="Previous testimonial" onClick={() => setIndex((index + quotes.length - 1) % quotes.length)}><ArrowLeftIcon /></button><button aria-label="Next testimonial" onClick={() => setIndex((index + 1) % quotes.length)}><ArrowRightIcon /></button><div className="testimonial-dots">{quotes.map((quote, i) => <button key={quote.name + i} aria-label={`Show testimonial ${i + 1}`} aria-current={index === i ? "true" : undefined} onClick={() => setIndex(i)} />)}</div><span>{String(index + 1).padStart(2, "0")} / 03</span></div></div></div>;
}
