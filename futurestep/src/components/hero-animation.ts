import gsap from "gsap";

/**
 * ============================================================================
 * Future Step Global Edu Services (FSGES) — Hero Animation Config
 * Tune all durations, delays, and distances here without touching layout.
 * ============================================================================
 */
export const HERO_ANIMATION_CONFIG = {
  intro: {
    ease: "power3.out",
    overshootEase: "back.out(1.6)",
    navyCard: { duration: 0.7, scaleFrom: 0.92, delay: 0 },
    studentCutout: { duration: 0.8, yFrom: 40, delay: 0.2 },
    waves: { duration: 1.0, stagger: 0.14, delay: 0.35 },
    campusCard: { duration: 0.7, xFrom: -60, rotateFrom: -4, delay: 0.28 },
    coursesCard: { duration: 0.65, yFrom: -30, scaleFrom: 0.9, delay: 0.45 },
    counsellorsCard: { duration: 0.65, yFrom: 30, scaleFrom: 0.9, delay: 0.6 },
    guidancePill: { duration: 0.6, xFrom: 40, delay: 0.75 },
    capWiggle: { duration: 0.14, angle: 14 },
    stats: { duration: 0.55, xFrom: 30, stagger: 0.1, delay: 0.65 },
    statCountUpSec: 1.5,
  },
  inner: {
    courseRowStagger: 0.08,
    courseToggleIntervalSec: 0.35,
    counsellorRowStagger: 0.12,
    counsellorSlideX: -16,
  },
  idle: {
    mobileBreakpointPx: 768,
    desktopBobPx: {
      courses: -7,
      counsellors: 7,
      pill: -6,
      campus: 6,
      student: -3.5,
      wavesX: 10,
    },
    mobileBobPx: {
      counsellors: 4,
      pill: -4,
      student: -3,
    },
    durations: {
      courses: 3.2,
      counsellors: 4.1,
      pill: 4.6,
      campusBob: 3.7,
      campusTilt: 4.8,
      student: 4.4,
      waves: 4.5,
      pillGlow: 3.0,
    },
    delays: {
      courses: 0,
      counsellors: 0.4,
      pill: 0.8,
      campus: 0.2,
      student: 0.3,
    },
    campusTiltDeg: 1.5,
    liveToggleIntervalMs: 8000,
    liveTogglePulseMs: 700,
  },
  parallax: {
    lerpSec: 0.35,
    depths: {
      campus: 22,
      navy: 8,
      student: 14,
      floatingCards: 18,
      pill: 26,
    },
  },
};

export interface HeroAnimationCallbacks {
  setCourseState: (courseId: string, on: boolean) => void;
  setAllDefaultCourses: () => void;
  courseIds: string[];
  defaultOnCourseIds: string[];
}

export function initHeroAnimation(root: HTMLElement, callbacks: HeroAnimationCallbacks): () => void {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const statNodes = Array.from(root.querySelectorAll<HTMLElement>("[data-stat-target]"));

  const setFinalStats = () => {
    statNodes.forEach((node) => {
      const target = node.dataset.statTarget ?? "0";
      const suffix = node.dataset.statSuffix ?? "";
      node.textContent = `${target}${suffix}`;
    });
  };

  if (reducedMotion) {
    setFinalStats();
    const timer = window.setTimeout(() => {
      callbacks.setAllDefaultCourses();
    }, 0);
    return () => window.clearTimeout(timer);
  }

  const cfg = HERO_ANIMATION_CONFIG;
  const isMobile = window.innerWidth < cfg.idle.mobileBreakpointPx;
  const canHover = !isMobile && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const idleTweens: gsap.core.Tween[] = [];
  const timers: number[] = [];
  let liveToggleTimer = 0;
  let livePulseTimer = 0;
  let liveToggleIdx = 0;
  let isTabVisible = !document.hidden;
  let isInViewport = true;
  let idleStarted = false;

  const syncIdlePlayback = () => {
    if (!idleStarted) return;
    const shouldRun = isTabVisible && isInViewport;
    idleTweens.forEach((tw) => {
      if (shouldRun) tw.resume();
      else tw.pause();
    });
  };

  const scheduleLiveToggle = () => {
    window.clearTimeout(liveToggleTimer);
    if (!isTabVisible || !isInViewport || isMobile) return;
    liveToggleTimer = window.setTimeout(() => {
      if (!isTabVisible || !isInViewport) {
        scheduleLiveToggle();
        return;
      }
      const courseId = callbacks.courseIds[liveToggleIdx % callbacks.courseIds.length];
      liveToggleIdx += 1;
      const wasDefaultOn = callbacks.defaultOnCourseIds.includes(courseId);
      // Flip briefly, then return to original state
      callbacks.setCourseState(courseId, !wasDefaultOn);
      livePulseTimer = window.setTimeout(() => {
        callbacks.setCourseState(courseId, wasDefaultOn);
        scheduleLiveToggle();
      }, cfg.idle.liveTogglePulseMs);
    }, cfg.idle.liveToggleIntervalMs);
  };

  const ctx = gsap.context(() => {
    const lines = root.querySelectorAll(".fs-line-inner");
    const gradWords = root.querySelectorAll(".fs-grad-sweep");
    const underline = root.querySelector<SVGPathElement>(".fs-underline-path");
    const waves = root.querySelectorAll<SVGPathElement>(".fs-wave-path");
    const courseRows = root.querySelectorAll(".fs-course-toggles li");
    const counsellorRows = root.querySelectorAll(".fs-counsellor-row");
    const avatars = root.querySelectorAll(".fs-avatar");
    const stats = root.querySelectorAll(".fs-stat-block");

    // Mark will-change: transform on animated elements
    gsap.set(
      [
        ".fs-navy-card",
        ".fs-student-cutout",
        ".fs-campus-card",
        ".fs-courses-card",
        ".fs-counsellors-card",
        ".fs-guidance-pill",
        ".fs-cap-icon",
        ".fs-card-waves",
        ".fs-stat-block",
      ],
      { willChange: "transform" },
    );

    // Initial states
    gsap.set(".fs-bg-block-tl", { opacity: 0, x: -24, y: -16 });
    gsap.set(".fs-bg-block-br", { opacity: 0, x: 24, y: 16 });
    gsap.set(".fs-bg-dots", { opacity: 0 });
    gsap.set([".fs-sub", ".fs-actions"], { opacity: 0, y: 20 });
    gsap.set(".fs-btn-arrow", { opacity: 0, x: -8 });
    gsap.set(lines, { yPercent: 115 });
    gsap.set(gradWords, { backgroundPosition: "120% 50%" });
    if (underline) {
      const len = underline.getTotalLength();
      gsap.set(underline, { strokeDasharray: len, strokeDashoffset: len });
    }
    gsap.set(".fs-cursor-mark", { opacity: 0, scale: 0.4, x: 10, y: 10 });

    // Right-side initial states
    gsap.set(".fs-navy-card", { opacity: 0, scale: cfg.intro.navyCard.scaleFrom });
    gsap.set(".fs-student-cutout", { opacity: 0, y: cfg.intro.studentCutout.yFrom });
    waves.forEach((wave) => {
      const len = wave.getTotalLength();
      gsap.set(wave, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.set(".fs-campus-card", {
      opacity: 0,
      x: cfg.intro.campusCard.xFrom,
      rotation: cfg.intro.campusCard.rotateFrom,
    });
    gsap.set(".fs-courses-card", {
      opacity: 0,
      y: cfg.intro.coursesCard.yFrom,
      scale: cfg.intro.coursesCard.scaleFrom,
    });
    gsap.set(".fs-counsellors-card", {
      opacity: 0,
      y: cfg.intro.counsellorsCard.yFrom,
      scale: cfg.intro.counsellorsCard.scaleFrom,
    });
    gsap.set(".fs-guidance-pill", {
      opacity: 0,
      x: cfg.intro.guidancePill.xFrom,
    });
    gsap.set(stats, { opacity: 0, x: cfg.intro.stats.xFrom });
    gsap.set(courseRows, { opacity: 0, y: 8 });
    gsap.set(counsellorRows, { opacity: 0, x: cfg.inner.counsellorSlideX });
    gsap.set(avatars, { scale: 0.6 });

    const tl = gsap.timeline({ defaults: { ease: cfg.intro.ease } });

    // Background & left column
    tl.to(".fs-bg-block-tl", { opacity: 1, x: 0, y: 0, duration: 0.65 }, 0)
      .to(".fs-bg-block-br", { opacity: 1, x: 0, y: 0, duration: 0.65 }, 0.05)
      .to(".fs-bg-dots", { opacity: 1, duration: 0.6 }, 0.1)
      .to(lines, { yPercent: 0, duration: 0.62, stagger: 0.12 }, 0.1)
      .to(gradWords, { backgroundPosition: "0% 50%", duration: 0.85, ease: "power2.out" }, 0.22)
      .to(underline, { strokeDashoffset: 0, duration: 0.55, ease: "power2.out" }, 0.55)
      .to(".fs-cursor-mark", { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.3, ease: "back.out(1.8)" }, 0.82)
      .to(".fs-cursor-mark", { scale: 0.82, duration: 0.11, yoyo: true, repeat: 1, ease: "power2.inOut" }, 1.15)
      .to(".fs-sub", { opacity: 1, y: 0, duration: 0.5 }, 0.5)
      .to(".fs-actions", { opacity: 1, y: 0, duration: 0.5 }, 0.62)
      .to(".fs-btn-arrow", { opacity: 1, x: 0, duration: 0.35 }, 0.8)

      // 1. Navy card
      .to(
        ".fs-navy-card",
        { opacity: 1, scale: 1, duration: cfg.intro.navyCard.duration },
        cfg.intro.navyCard.delay,
      )
      // 2. Student cut-out (0.2s after navy card)
      .to(
        ".fs-student-cutout",
        { opacity: 1, y: 0, duration: cfg.intro.studentCutout.duration },
        cfg.intro.studentCutout.delay,
      )
      // 3. Wave lines draw left to right
      .to(
        waves,
        {
          strokeDashoffset: 0,
          duration: cfg.intro.waves.duration,
          stagger: cfg.intro.waves.stagger,
          ease: "power2.out",
        },
        cfg.intro.waves.delay,
      )
      // 4. Campus photo card slides in from left with -4deg -> 0 rotation
      .to(
        ".fs-campus-card",
        { opacity: 1, x: 0, rotation: 0, duration: cfg.intro.campusCard.duration },
        cfg.intro.campusCard.delay,
      )
      // 5. Popular Courses card drops in from above
      .to(
        ".fs-courses-card",
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: cfg.intro.coursesCard.duration,
          ease: cfg.intro.overshootEase,
        },
        cfg.intro.coursesCard.delay,
      )
      // 6. Our Counsellors card rises from below (150ms after Popular Courses)
      .to(
        ".fs-counsellors-card",
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: cfg.intro.counsellorsCard.duration,
          ease: cfg.intro.overshootEase,
        },
        cfg.intro.counsellorsCard.delay,
      )
      // 7. Admission Guidance pill slides in from right + cap icon wiggle
      .to(
        ".fs-guidance-pill",
        {
          opacity: 1,
          x: 0,
          duration: cfg.intro.guidancePill.duration,
          ease: cfg.intro.overshootEase,
        },
        cfg.intro.guidancePill.delay,
      )
      .to(
        ".fs-cap-icon",
        {
          rotation: cfg.intro.capWiggle.angle,
          duration: cfg.intro.capWiggle.duration,
          ease: "power2.inOut",
        },
        cfg.intro.guidancePill.delay + 0.45,
      )
      .to(".fs-cap-icon", {
        rotation: -cfg.intro.capWiggle.angle * 0.7,
        duration: cfg.intro.capWiggle.duration,
        ease: "power2.inOut",
      })
      .to(".fs-cap-icon", {
        rotation: 0,
        duration: cfg.intro.capWiggle.duration,
        ease: "power2.out",
      })
      // 8. Stats slide in from right (100ms apart)
      .to(
        stats,
        { opacity: 1, x: 0, duration: cfg.intro.stats.duration, stagger: cfg.intro.stats.stagger },
        cfg.intro.stats.delay,
      )
      // Inner content: Popular Courses rows (80ms apart)
      .to(
        courseRows,
        { opacity: 1, y: 0, duration: 0.35, stagger: cfg.inner.courseRowStagger },
        cfg.intro.coursesCard.delay + 0.25,
      )
      // Inner content: Our Counsellors rows (120ms apart) + avatar scale bounce
      .to(
        counsellorRows,
        { opacity: 1, x: 0, duration: 0.4, stagger: cfg.inner.counsellorRowStagger },
        cfg.intro.counsellorsCard.delay + 0.25,
      )
      .to(
        avatars,
        { scale: 1, duration: 0.4, stagger: cfg.inner.counsellorRowStagger, ease: "back.out(1.8)" },
        cfg.intro.counsellorsCard.delay + 0.28,
      );

    // Popular Courses toggles switch on (MBBS, BDS, Engineering — 350ms apart; Nursing stays OFF)
    callbacks.defaultOnCourseIds.forEach((courseId, idx) => {
      const timerId = window.setTimeout(() => {
        callbacks.setCourseState(courseId, true);
      }, Math.round((0.95 + idx * cfg.inner.courseToggleIntervalSec) * 1000));
      timers.push(timerId);
    });

    // Stats count-up over 1.5s
    const counter = { p: 0 };
    gsap.to(counter, {
      p: 1,
      duration: cfg.intro.statCountUpSec,
      delay: cfg.intro.stats.delay,
      ease: "power2.out",
      onUpdate: () => {
        statNodes.forEach((node) => {
          const target = Number(node.dataset.statTarget ?? 0);
          const suffix = node.dataset.statSuffix ?? "";
          node.textContent = `${Math.round(target * counter.p)}${suffix}`;
        });
      },
    });

    // Start subtle idle loops after intro
    tl.call(() => {
      idleStarted = true;

      if (isMobile) {
        idleTweens.push(
          gsap.to(".fs-counsellors-card", {
            y: cfg.idle.mobileBobPx.counsellors,
            duration: cfg.idle.durations.counsellors,
            delay: cfg.idle.delays.counsellors,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(".fs-guidance-pill", {
            y: cfg.idle.mobileBobPx.pill,
            duration: cfg.idle.durations.pill,
            delay: cfg.idle.delays.pill,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(".fs-student-cutout", {
            y: cfg.idle.mobileBobPx.student,
            duration: cfg.idle.durations.student,
            delay: cfg.idle.delays.student,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
        );
      } else {
        // Campus slow tilt (-1.5deg to 1.5deg)
        gsap.set(".fs-campus-card", { rotation: -cfg.idle.campusTiltDeg });
        idleTweens.push(
          gsap.to(".fs-courses-card", {
            y: cfg.idle.desktopBobPx.courses,
            duration: cfg.idle.durations.courses,
            delay: cfg.idle.delays.courses,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(".fs-counsellors-card", {
            y: cfg.idle.desktopBobPx.counsellors,
            duration: cfg.idle.durations.counsellors,
            delay: cfg.idle.delays.counsellors,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(".fs-guidance-pill", {
            y: cfg.idle.desktopBobPx.pill,
            duration: cfg.idle.durations.pill,
            delay: cfg.idle.delays.pill,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(".fs-campus-card", {
            y: cfg.idle.desktopBobPx.campus,
            duration: cfg.idle.durations.campusBob,
            delay: cfg.idle.delays.campus,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(".fs-campus-card", {
            rotation: cfg.idle.campusTiltDeg,
            duration: cfg.idle.durations.campusTilt,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(".fs-student-cutout", {
            y: cfg.idle.desktopBobPx.student,
            duration: cfg.idle.durations.student,
            delay: cfg.idle.delays.student,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(".fs-card-waves", {
            x: cfg.idle.desktopBobPx.wavesX,
            duration: cfg.idle.durations.waves,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
          gsap.to(".fs-guidance-pill", {
            boxShadow: "0 14px 36px rgba(79, 216, 232, 0.58)",
            duration: cfg.idle.durations.pillGlow / 2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
        );
        scheduleLiveToggle();
      }

      syncIdlePlayback();
    });
  }, root);

  // Mouse parallax with gsap.quickTo (desktop only, disabled on touch & <768px)
  const parallaxSlots = Array.from(root.querySelectorAll<HTMLElement>("[data-depth]")).map((el) => ({
    depth: Number(el.dataset.depth ?? 0),
    setX: gsap.quickTo(el, "x", { duration: cfg.parallax.lerpSec, ease: "power3.out" }),
    setY: gsap.quickTo(el, "y", { duration: cfg.parallax.lerpSec, ease: "power3.out" }),
  }));

  const onMouseMove = (e: MouseEvent) => {
    const rect = root.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    parallaxSlots.forEach((slot) => {
      slot.setX(nx * slot.depth);
      slot.setY(ny * slot.depth);
    });
  };

  const onMouseLeave = () => {
    parallaxSlots.forEach((slot) => {
      slot.setX(0);
      slot.setY(0);
    });
  };

  if (canHover) {
    root.addEventListener("mousemove", onMouseMove, { passive: true });
    root.addEventListener("mouseleave", onMouseLeave);
  }

  // Pause idle loops when tab is hidden or hero is off-screen
  const onVisibilityChange = () => {
    isTabVisible = !document.hidden;
    syncIdlePlayback();
    if (isTabVisible && isInViewport && idleStarted) scheduleLiveToggle();
    else window.clearTimeout(liveToggleTimer);
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      isInViewport = entry.isIntersecting;
      syncIdlePlayback();
      if (isTabVisible && isInViewport && idleStarted) scheduleLiveToggle();
      else window.clearTimeout(liveToggleTimer);
    },
    { threshold: 0.05 },
  );
  observer.observe(root);

  return () => {
    ctx.revert();
    idleTweens.forEach((tw) => tw.kill());
    timers.forEach((id) => window.clearTimeout(id));
    window.clearTimeout(liveToggleTimer);
    window.clearTimeout(livePulseTimer);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    observer.disconnect();
    if (canHover) {
      root.removeEventListener("mousemove", onMouseMove);
      root.removeEventListener("mouseleave", onMouseLeave);
    }
  };
}
