"use client";

import { ArrowUpRightIcon, ArrowRightIcon, ArrowLeftIcon, ChevronDownIcon, CheckIcon, SearchIcon } from "@/components/icons";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import siteData from "@/data/site.json";

const heroSlides = [
  { before: "Your Future Step Starts", accent: "Here", after: "", eyebrow: "Admissions 2027-28", next: "Explore your course options", image: "/images/campus-placeholder.webp", alt: "Representative photo placeholder: students walking across a university campus", replace: "REPLACE: students on a college campus" },
  { before: "200+", accent: "colleges", after: "across South India", eyebrow: "MBBS / BDS / Engineering / Nursing", next: "Free counselling for students & parents", image: "/images/library-placeholder.webp", alt: "Representative photo placeholder: students working together", replace: "REPLACE: students exploring college options" },
  { before: "Free", accent: "counselling", after: "for students & parents", eyebrow: "Clear guidance, one step at a time", next: "Education loan guidance", image: "/images/campus-placeholder.webp", alt: "Representative photo placeholder: students sharing a conversation outdoors", replace: "REPLACE: student and parent counselling" },
  { before: "Education loan", accent: "guidance", after: "", eyebrow: "Plan your next step with confidence", next: "Your Future Step Starts Here", image: "/images/library-placeholder.webp", alt: "Representative photo placeholder: healthcare students in a clinical learning environment", replace: "REPLACE: students planning their education" },
];

const popular = ["MBBS", "BDS", "B.E. CSE", "Nursing", "Law", "MBA", "Aviation"];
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

const stateOptions = [
  { value: "", label: "Any destination" },
  ...siteData.destinations.map((item) => ({ value: item.name, label: item.name })),
];

export function StudySearch() {
  const [course, setCourse] = useState("");
  const [state, setState] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dropdownOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setDropdownOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dropdownOpen]);

  const search = (nextCourse = course, nextState = state) => {
    const trimmed = nextCourse.trim();
    const aliasMatch = Object.entries(courseAlias).find(([key]) => key.toLowerCase() === trimmed.toLowerCase())?.[1];
    const resolvedCourse = aliasMatch ?? trimmed;
    window.dispatchEvent(new CustomEvent("futurestep-course-search", { detail: { course: resolvedCourse, state: nextState } }));
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    document.getElementById("courses")?.scrollIntoView({ behavior, block: "start" });
  };
  const onSubmit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setDropdownOpen(false); search(); };
  const selectedStateLabel = stateOptions.find((option) => option.value === state)?.label ?? "Any destination";

  return <section className="study-search" aria-label="Search courses">
    <div className="container">
      <form className="search-bar-shell" onSubmit={onSubmit}>
        <label className="search-input-group">
          <span className="search-input-icon" aria-hidden="true"><SearchIcon /></span>
          <span className="search-input-copy">
            <span className="search-field-label">What do you want to study?</span>
            <input
              type="text"
              value={course}
              onChange={(event) => setCourse(event.target.value)}
              placeholder='Try "MBBS", "B.E. CSE", "Nursing" or "Law"'
              aria-label="What do you want to study?"
            />
          </span>
        </label>
        <div className="search-divider" aria-hidden="true" />
        <div className="search-dropdown" ref={dropdownRef}>
          <button
            type="button"
            className="search-dropdown-trigger"
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            onClick={() => setDropdownOpen((open) => !open)}
          >
            <span>
              <span className="search-field-label">State</span>
              <strong className="search-dropdown-value">{selectedStateLabel}</strong>
            </span>
            <span className={`search-dropdown-chevron${dropdownOpen ? " is-open" : ""}`} aria-hidden="true"><ChevronDownIcon /></span>
          </button>
          {dropdownOpen && (
            <ul className="search-dropdown-menu" role="listbox" aria-label="Select destination">
              {stateOptions.map((option) => {
                const selected = option.value === state;
                return (
                  <li key={option.label} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      className={selected ? "is-selected" : undefined}
                      onClick={() => { setState(option.value); setDropdownOpen(false); }}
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
    </div>
    <div className="popular-searches">
      <div className="container popular-searches-inner">
        <span className="popular-searches-label">Popular courses</span>
        <div className="popular-marquee-wrap">
          <div className="popular-marquee-track">
            {[...popular, ...popular].map((item, index) => (
              <button
                key={`${item}-${index}`}
                aria-hidden={index >= popular.length || undefined}
                tabIndex={index >= popular.length ? -1 : undefined}
                onClick={() => { setCourse(item); search(item); }}
              >
                {item}
                <span aria-hidden="true"><ArrowUpRightIcon /></span>
              </button>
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
            {[...popularAreas, ...popularAreas].map((area, index) => (
              <Link
                key={`${area.name}-${index}`}
                href={area.href}
                aria-hidden={index >= popularAreas.length || undefined}
                tabIndex={index >= popularAreas.length ? -1 : undefined}
              >
                {area.name}
                <span aria-hidden="true"><ArrowUpRightIcon /></span>
              </Link>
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
  useEffect(() => {
    const onSearch = (event: Event) => { const detail = (event as CustomEvent<{ course: string; state: string }>).detail; setFilter(detail.course); setDestination(detail.state); };
    window.addEventListener("futurestep-course-search", onSearch);
    return () => window.removeEventListener("futurestep-course-search", onSearch);
  }, []);
  const visibleCourses = siteData.courses.filter((item) => !filter || item.toLowerCase().includes(filter.toLowerCase()));
  return <>
    {destination && <p className="course-result-note">Course selection: {filter || "all courses"} · Preferred destination: {destination}. Ask our counsellors to confirm current college availability.</p>}
    <div className="course-scroller" id="course-list" aria-label="Course areas">
      {visibleCourses.length ? visibleCourses.map((course, index) => { return <a className="course-tile" href="#enquiry" key={course}><Image src="/images/campus-placeholder.webp" alt="" fill sizes="(max-width: 640px) 78vw, (max-width: 1100px) 36vw, 285px" quality={60} loading="lazy" /><span className="tile-replace" aria-hidden="true">REPLACE PHOTO</span><span className="tile-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><strong>{course}</strong><span className="tile-arrow" aria-hidden="true"><ArrowUpRightIcon /></span></a>; }) : <p className="course-empty">No exact course tile for this search. Contact us and we’ll help you find the right option.</p>}
    </div>
  </>;
}

export function TestimonialCarousel() {
  const [index, setIndex] = useState(0);
  const quotes = [
    { quote: "[Replace with an approved student testimonial.]", name: "[Student name]", course: "[Course]", college: "[College]" },
    { quote: "[Replace with a verified quote from a student and family.]", name: "[Student name]", course: "[Course]", college: "[College]" },
    { quote: "[Add approved feedback about the admission process.]", name: "[Student name]", course: "[Course]", college: "[College]" },
  ];
  const item = quotes[index];
  return <div className="testimonial-carousel"><div className="testimonial-photo" role="img" aria-label="REPLACE: approved student portrait"><span>REPLACE:<br />student photo</span></div><div className="testimonial-copy" aria-live="polite"><span className="quote-mark" aria-hidden="true">“</span><blockquote>{item.quote}</blockquote><div className="testimonial-by"><strong>{item.name}</strong><span>{item.course} · {item.college}</span></div><div className="testimonial-controls"><button aria-label="Previous testimonial" onClick={() => setIndex((index + quotes.length - 1) % quotes.length)}><ArrowLeftIcon /></button><button aria-label="Next testimonial" onClick={() => setIndex((index + 1) % quotes.length)}><ArrowRightIcon /></button><div className="testimonial-dots">{quotes.map((quote, i) => <button key={quote.name + i} aria-label={`Show testimonial ${i + 1}`} aria-current={index === i ? "true" : undefined} onClick={() => setIndex(i)} />)}</div><span>{String(index + 1).padStart(2, "0")} / 03</span></div></div></div>;
}
