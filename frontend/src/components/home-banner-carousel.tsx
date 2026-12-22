"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HomeBannerSlide } from "@backend/db/admin-store";
import { DEFAULT_HOME_BANNERS } from "@shared/data/banners";

export { DEFAULT_HOME_BANNERS };

function resolveSlides(input: HomeBannerSlide[] | undefined): HomeBannerSlide[] {
  const source = Array.isArray(input) ? input : DEFAULT_HOME_BANNERS;
  return source.filter((slide) => Boolean(slide && slide.imageUrl && slide.imageUrl.trim()));
}

export function HomeBannerCarousel({ slides }: { slides?: HomeBannerSlide[] }) {
  const [liveSlides, setLiveSlides] = useState<HomeBannerSlide[]>(() => resolveSlides(slides));
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Sync with SSR prop updates (e.g. router.refresh)
  useEffect(() => {
    setLiveSlides(resolveSlides(slides));
  }, [slides]);

  // Also pull latest live settings on mount so browser bfcache / cached tabs stay synced with Admin
  useEffect(() => {
    let active = true;
    fetch("/api/site-settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { homeBanners?: HomeBannerSlide[] } | null) => {
        if (!active || !json || !Array.isArray(json.homeBanners)) return;
        setLiveSlides(resolveSlides(json.homeBanners));
      })
      .catch(() => {
        // Keep SSR slides if background refresh fails
      });
    return () => {
      active = false;
    };
  }, []);

  const activeSlides = liveSlides;
  const safeIndex = activeSlides.length > 0 ? index % activeSlides.length : 0;
  const startXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);

  const move = (delta: number) => {
    if (activeSlides.length === 0) return;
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

  if (activeSlides.length === 0) return null;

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
              src={slide.imageUrl.trim()}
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
                aria-label={`Show banner ${i + 1}${slide.title ? `: ${slide.title}` : ""}`}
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
