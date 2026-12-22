"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "@frontend/components/icons";
import { HERO_CONFIG, initHeroScene } from "./hero.js";
import { HeroScene } from "./hero-scene";
import "./hero.css";

export function AboutSteppingHero() {
  const heroRef = useRef<HTMLElement>(null);
  const controllerRef = useRef<{
    hoverStep: (index: number | null) => void;
    jumpToStep: (index: number) => void;
    destroy: () => void;
  } | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const controller = initHeroScene(heroRef.current);
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (hovered || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setSlideIndex((current) => (current + 1) % HERO_CONFIG.slides.length);
    }, HERO_CONFIG.durations.slideIntervalMs);
    return () => window.clearInterval(timer);
  }, [hovered]);

  const slide = HERO_CONFIG.slides[slideIndex];

  const openConsultation = () => {
    window.dispatchEvent(new CustomEvent("futurestep-open-enquiry", { detail: { collegeName: "" } }));
  };

  return (
    <section
      ref={heroRef}
      className="fs-stepping-hero"
      aria-label="Future Step Global Edu Services hero"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="fs-hero-mesh" aria-hidden="true" />

      {/* Faint drifting circuit-line background pattern */}
      <svg className="fs-hero-circuit-bg" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M0 120H180V220H360V150H540M120 0V120M360 220V380H220V520H80M760 0V140H920V260H1200M640 720V560H820V440H1040V580H1200M460 720V600H620" />
          <circle cx="540" cy="150" r="4" fill="currentColor" />
          <circle cx="80" cy="520" r="4" fill="currentColor" />
          <circle cx="920" cy="260" r="4" fill="currentColor" />
          <circle cx="620" cy="600" r="4" fill="currentColor" />
        </g>
      </svg>

      <div className="fs-hero-inner">
        <div className="fs-hero-grid">
          {/* Left Column: Text Content */}
          <div className="fs-hero-copy">
            <div key={slide.before} className="fs-slide-swap">
              <p className="fs-hero-tag fs-reveal fs-reveal-1">{slide.eyebrow}</p>
              <h1 className="fs-hero-title fs-reveal fs-reveal-2">
                {slide.before} <span>{slide.accent}</span>
                {slide.after ? ` ${slide.after}` : ""}
              </h1>
            </div>
            <p className="fs-hero-sub fs-reveal fs-reveal-3">
              Clear admission guidance, college shortlisting, and end-to-end counselling across Tamil Nadu.
            </p>
            <div className="fs-hero-actions fs-reveal fs-reveal-4">
              <button type="button" className="fs-btn fs-btn-primary" onClick={openConsultation}>
                Book Free Consultation <ArrowUpRightIcon aria-hidden="true" />
              </button>
              <a href="#services" className="fs-btn fs-btn-outline">
                Explore Services <ArrowRightIcon aria-hidden="true" />
              </a>
            </div>
            <div className="fs-hero-stats fs-reveal fs-reveal-5" aria-label="Key highlights">
              {HERO_CONFIG.stats.map((stat) => (
                <div className="fs-stat-item" key={stat.id}>
                  <span
                    className="fs-stat-value"
                    data-stat-target={stat.value}
                    data-stat-suffix={stat.suffix}
                  >
                    0{stat.suffix}
                  </span>
                  <span className="fs-stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Staircase-Climbing Student SVG Scene */}
          <div className="fs-hero-stage">
            <HeroScene
              onStepHover={(index) => controllerRef.current?.hoverStep(index)}
              onStepClick={(index) => controllerRef.current?.jumpToStep(index)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutSteppingStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<{
    hoverStep: (index: number | null) => void;
    jumpToStep: (index: number) => void;
    destroy: () => void;
  } | null>(null);

  useEffect(() => {
    const controller = initHeroScene(stageRef.current);
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  return (
    <div ref={stageRef} className="fs-hero-stage about-profile-stepping">
      <HeroScene
        onStepHover={(index) => controllerRef.current?.hoverStep(index)}
        onStepClick={(index) => controllerRef.current?.jumpToStep(index)}
      />
    </div>
  );
}
