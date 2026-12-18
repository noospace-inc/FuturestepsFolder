"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HomeBannerSlide } from "@/lib/admin-store";

export const DEFAULT_HOME_BANNERS: HomeBannerSlide[] = [
  {
    id: "banner-mbbs",
    title: "MBBS Admissions 2026–27",
    subtitle: "Government, Private & Deemed Medical Colleges across South India & Abroad.",
    imageUrl: "/course_photos/medical.jpg",
    href: "/courses/medical",
  },
  {
    id: "banner-eng",
    title: "Top Engineering Colleges by Zone",
    subtitle: "Chennai, Coimbatore, Salem–Namakkal–Erode, Trichy & Bengaluru.",
    imageUrl: "/course_photos/engineering.jpg",
    href: "/courses/engineering",
  },
  {
    id: "banner-bds",
    title: "BDS & Healthcare Guidance",
    subtitle: "Transparent fee comparison, counselling support & direct admission assistance.",
    imageUrl: "/course_photos/dental.jpg",
    href: "/courses/dental",
  },
];

export function HomeBannerCarousel({ slides }: { slides?: HomeBannerSlide[] }) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_HOME_BANNERS;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = index % activeSlides.length;
  const startXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);

  const move = (delta: number) => {
    setIndex((prev) => (prev + delta + activeSlides.length) % activeSlides.length);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeSlides.length <= 1) return;
    if ((e.target as HTMLElement).closest(".home-banner-dots")) return;
    startXRef.current = e.clientX;
    didSwipeRef.current = false;
    setPaused(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const dx = e.clientX - startXRef.current;
    startXRef.current = null;
    setPaused(false);
    if (Math.abs(dx) >= 45) {
      didSwipeRef.current = true;
      move(dx < 0 ? 1 : -1);
    }
  };

  const handlePointerCancel = () => {
    startXRef.current = null;
    setPaused(false);
  };

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused, activeSlides.length]);

  return (
    <section
      className="home-banner-section"
      aria-label="Featured admission highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="home-banner-frame"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerCancel}
      >
          {activeSlides.map((slide, i) => {
            const isActive = i === safeIndex;
            const inner = (
              <Image
                src={slide.imageUrl}
                alt={slide.title || "Future Step banner"}
                fill
                sizes="(max-width: 767px) 100vw, 1280px"
                quality={85}
                unoptimized
                draggable={false}
                className="home-banner-img"
              />
            );

            return slide.href ? (
              <Link
                key={slide.id}
                href={slide.href}
                draggable={false}
                className={`home-banner-slide${isActive ? " is-active" : ""}`}
                aria-hidden={!isActive}
                tabIndex={isActive ? 0 : -1}
                onClick={(e) => {
                  if (didSwipeRef.current) {
                    e.preventDefault();
                    didSwipeRef.current = false;
                  }
                }}
              >
                {inner}
              </Link>
            ) : (
              <div
                key={slide.id}
                className={`home-banner-slide${isActive ? " is-active" : ""}`}
                aria-hidden={!isActive}
              >
                {inner}
              </div>
            );
          })}

          {activeSlides.length > 1 && (
            <div className="home-banner-dots" role="tablist" aria-label="Banner slides">
              {activeSlides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={i === safeIndex}
                  aria-label={`Show banner ${i + 1}: ${slide.title}`}
                  className={`home-banner-dot${i === safeIndex ? " is-active" : ""}`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          )}
      </div>
    </section>
  );
}
