import gsap from "gsap";

/**
 * ============================================================================
 * Future Step Global Edu Services (FSGES) — Hero Config & GSAP Timeline
 * Edit colors, durations, step labels, and stats in HERO_CONFIG below.
 * ============================================================================
 */

export const LOOP = true;

export const HERO_CONFIG = {
  loop: LOOP,
  parallaxMaxPx: 15,
  colors: {
    cyan: "#4FD8E8",
    royalBlue: "#1E6FD9",
    navy: "#0B1F4B",
    black: "#0A0A0A",
    bronze: "#C98B4A",
    bgLight: "#F4F8FF",
  },
  durations: {
    stepBuildStagger: 0.12,
    stepBuild: 0.45,
    walk: 0.28,
    hop: 0.36,
    circuitDraw: 0.35,
    capDrop: 0.65,
    confettiBurst: 0.75,
    holdBeforeLoop: 2.0,
    fadeOut: 0.45,
    slideIntervalMs: 4000,
    countUpDurationMs: 1400,
    countUpDelayMs: 450,
  },
  steps: [
    { id: "counselling", label: "Counselling", shortLabel: "Counselling", x: 48, y: 356, width: 98, height: 22 },
    { id: "course-college", label: "Course & College", shortLabel: "Course & College", x: 146, y: 308, width: 98, height: 22 },
    { id: "confirmation", label: "Confirmation", shortLabel: "Confirmation", x: 244, y: 260, width: 98, height: 22 },
    { id: "graduation-job", label: "Graduation & Job", shortLabel: "Grad & Job", x: 342, y: 212, width: 98, height: 22 },
    { id: "dream", label: "Dream", shortLabel: "Dream", x: 440, y: 164, width: 106, height: 22 },
  ],
  slides: [
    { eyebrow: "Admissions 2027-28", before: "Your Future Step Starts", accent: "Here", after: "" },
    { eyebrow: "MBBS / BDS / Engineering / Nursing", before: "200+", accent: "colleges", after: "across Tamil Nadu" },
    { eyebrow: "Clear guidance, one step at a time", before: "Free", accent: "counselling", after: "for students & parents" },
    { eyebrow: "Plan your next step with confidence", before: "Education loan", accent: "guidance", after: "" },
  ],
  stats: [
    { id: "students", value: 1000, suffix: "+", label: "Students Guided" },
    { id: "colleges", value: 200, suffix: "+", label: "Colleges" },
    { id: "admission", value: 95, suffix: "%", label: "Admission Success" },
  ],
};

// Re-export legacy names used by AnimatedHero
export const HERO_SLIDES = HERO_CONFIG.slides;
export const HERO_STATS = HERO_CONFIG.stats;
export const HERO_TIMINGS = HERO_CONFIG.durations;

/**
 * Initializes GSAP staircase timeline, stat count-ups, step hover/click,
 * and desktop-only background mouse parallax.
 * @param {HTMLElement | null} rootEl
 * @returns {{ hoverStep: (index: number | null) => void; jumpToStep: (index: number) => void; destroy: () => void }}
 */
export function initHeroScene(rootEl) {
  const noop = { hoverStep: () => {}, jumpToStep: () => {}, destroy: () => {} };
  if (!rootEl || typeof window === "undefined") return noop;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const statNodes = Array.from(rootEl.querySelectorAll("[data-stat-target]"));

  // 1. Stat count-up (0 -> target)
  let countFrame = 0;
  let countTimer = 0;
  const setFinalStats = () => {
    statNodes.forEach((node) => {
      const target = node.getAttribute("data-stat-target") ?? "0";
      const suffix = node.getAttribute("data-stat-suffix") ?? "";
      node.textContent = `${target}${suffix}`;
    });
  };

  if (reducedMotion) {
    setFinalStats();
  } else {
    countTimer = window.setTimeout(() => {
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / HERO_CONFIG.durations.countUpDurationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        statNodes.forEach((node) => {
          const target = Number(node.getAttribute("data-stat-target") ?? 0);
          const suffix = node.getAttribute("data-stat-suffix") ?? "";
          node.textContent = `${Math.round(target * eased)}${suffix}`;
        });
        if (progress < 1) countFrame = window.requestAnimationFrame(step);
      };
      countFrame = window.requestAnimationFrame(step);
    }, HERO_CONFIG.durations.countUpDelayMs);
  }

  // Query SVG scene elements
  const stepUnits = Array.from(rootEl.querySelectorAll(".fs-step-unit"));
  const stepBlocks = stepUnits.map((u) => u.querySelector(".fs-step-block"));
  const stepGlows = stepUnits.map((u) => u.querySelector(".fs-step-glow"));
  const stepLits = stepUnits.map((u) => u.querySelector(".fs-step-lit"));
  const stepLabels = stepUnits.map((u) => u.querySelector(".fs-step-label"));
  const stepGolds = stepUnits.map((u) => u.querySelector(".fs-step-gold"));

  const student = rootEl.querySelector(".fs-student");
  const legL = rootEl.querySelector(".fs-student-leg-left");
  const legR = rootEl.querySelector(".fs-student-leg-right");
  const armL = rootEl.querySelector(".fs-student-arm-left");
  const armR = rootEl.querySelector(".fs-student-arm-right");
  const head = rootEl.querySelector(".fs-student-head");
  const goalCap = rootEl.querySelector(".fs-goal-cap");
  const goalAura = rootEl.querySelector(".fs-goal-aura");
  const confetti = Array.from(rootEl.querySelectorAll(".fs-confetti-piece"));
  const sceneGroup = rootEl.querySelector(".fs-stair-svg");

  const finalStep = HERO_CONFIG.steps[HERO_CONFIG.steps.length - 1];
  const finalStudentX = finalStep.x + 42;
  const finalStudentY = finalStep.y;

  // Reduced-motion: show finished state immediately with zero movement
  if (reducedMotion) {
    gsap.set(stepBlocks, { y: 0, opacity: 1 });
    gsap.set(stepGlows, { opacity: 0.45 });
    gsap.set(stepLits, { opacity: 1 });
    gsap.set(stepLabels, { opacity: 1, y: 0 });
    gsap.set(stepGolds, { strokeDashoffset: 0 });
    gsap.set(student, { x: finalStudentX, y: finalStudentY, opacity: 1, scaleX: 1, scaleY: 1 });
    gsap.set(armL, { rotation: 140, transformOrigin: "50% 4px" });
    gsap.set(armR, { rotation: -140, transformOrigin: "50% 4px" });
    gsap.set(goalCap, { x: finalStudentX, y: finalStudentY - 74, rotation: -4, opacity: 1 });
    return {
      hoverStep: () => {},
      jumpToStep: () => {},
      destroy: () => {
        window.clearTimeout(countTimer);
        window.cancelAnimationFrame(countFrame);
      },
    };
  }

  // Subtle ambient globe pulse glow
  const globePulse = gsap.to(goalAura, {
    scale: 1.12,
    opacity: 0.9,
    duration: 2.2,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
    transformOrigin: "534px 112px",
  });

  // 2. Main GSAP Staircase Timeline
  const d = HERO_CONFIG.durations;
  const tl = gsap.timeline({
    repeat: HERO_CONFIG.loop ? -1 : 0,
    repeatDelay: 0.25,
    onRepeat: () => {
      gsap.set(sceneGroup, { opacity: 1 });
    },
  });

  // Reset initial states inside timeline start
  tl.set(stepBlocks, { y: 34, opacity: 0 })
    .set(stepGlows, { opacity: 0 })
    .set(stepLits, { opacity: 0 })
    .set(stepLabels, { opacity: 0, y: 10 })
    .set(stepGolds, { strokeDashoffset: 124 })
    .set(student, { x: 24, y: 384, opacity: 0, scaleX: 1, scaleY: 1 })
    .set([legL, legR, armL, armR], { rotation: 0, transformOrigin: "50% 4px" })
    .set(head, { rotation: 0 })
    .set(goalCap, { x: 534, y: 62, rotation: 0, opacity: 1 })
    .set(confetti, { x: 0, y: 0, rotation: 0, opacity: 0, scale: 0.5 });

  // Step 1: Steps build in with 120ms stagger
  tl.to(stepBlocks, {
    y: 0,
    opacity: 1,
    duration: d.stepBuild,
    stagger: d.stepBuildStagger,
    ease: "power3.out",
  });

  // Step 2: Student appears at bottom-left
  tl.to(student, { opacity: 1, duration: 0.3, ease: "power2.out" }, "-=0.15");

  // Step 3: Walk + hop up each of the 5 steps
  HERO_CONFIG.steps.forEach((step, idx) => {
    const landX = idx === HERO_CONFIG.steps.length - 1 ? step.x + 42 : step.x + step.width / 2;
    const landY = step.y;
    const prevY = idx === 0 ? 384 : HERO_CONFIG.steps[idx - 1].y;
    const peakY = Math.min(prevY, landY) - 24;

    // Walk cycle swing
    tl.to(legL, { rotation: 22, duration: d.walk * 0.5, ease: "sine.inOut" })
      .to(legR, { rotation: -22, duration: d.walk * 0.5, ease: "sine.inOut" }, "<")
      .to(armL, { rotation: -18, duration: d.walk * 0.5, ease: "sine.inOut" }, "<")
      .to(armR, { rotation: 18, duration: d.walk * 0.5, ease: "sine.inOut" }, "<")
      // Anticipation squash before hop
      .to(student, { scaleX: 1.08, scaleY: 0.9, duration: 0.08, ease: "power1.in" })
      // Hop arc up & forward
      .to(student, {
        x: (landX + (idx === 0 ? 24 : HERO_CONFIG.steps[idx - 1].x + HERO_CONFIG.steps[idx - 1].width / 2)) / 2,
        y: peakY,
        scaleX: 0.94,
        scaleY: 1.08,
        duration: d.hop * 0.5,
        ease: "power2.out",
      })
      .to([legL, legR, armL, armR], { rotation: 0, duration: d.hop * 0.4, ease: "power1.out" }, "<")
      // Land on step
      .to(student, {
        x: landX,
        y: landY,
        scaleX: 1.09,
        scaleY: 0.91,
        duration: d.hop * 0.5,
        ease: "power2.in",
      })
      .to(student, { scaleX: 1, scaleY: 1, duration: 0.14, ease: "elastic.out(1, 0.5)" })
      .addLabel(`step-${idx}`)
      // Light up step cyan, fade in label + tick, draw gold edge
      .to(stepGlows[idx], { opacity: 0.5, duration: 0.25, ease: "power2.out" }, "-=0.14")
      .to(stepLits[idx], { opacity: 1, duration: 0.25, ease: "power2.out" }, "<")
      .to(stepLabels[idx], { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, "<")
      .to(stepGolds[idx], { strokeDashoffset: 0, duration: d.circuitDraw, ease: "power2.out" }, "<");
  });

  // Step 4: At top — cap drops onto student's head (head and globe stay fixed)
  tl.to(goalCap, { x: finalStudentX, y: finalStudentY - 74, rotation: -4, duration: d.capDrop, ease: "bounce.out" });

  // Step 5: Celebration — raise both arms & confetti burst
  tl.to(armL, { rotation: 140, transformOrigin: "50% 4px", duration: 0.3, ease: "back.out(2)" })
    .to(armR, { rotation: -140, transformOrigin: "50% 4px", duration: 0.3, ease: "back.out(2)" }, "<")
    .to(
      confetti,
      {
        opacity: 1,
        scale: 1,
        x: (_, el) => Number(el.getAttribute("data-dx") ?? 0),
        y: (_, el) => Number(el.getAttribute("data-dy") ?? 0),
        rotation: (_, el) => Number(el.getAttribute("data-rot") ?? 90),
        duration: d.confettiBurst,
        stagger: 0.02,
        ease: "power3.out",
      },
      "<",
    )
    .to(confetti, { opacity: 0, y: "+=18", duration: 0.45, ease: "power1.in" }, "-=0.2");

  // Step 6: Hold 2 seconds, then fade out if looping
  if (HERO_CONFIG.loop) {
    tl.to(sceneGroup, { opacity: 0, duration: d.fadeOut, ease: "power1.inOut" }, `+=${d.holdBeforeLoop}`);
  }

  // 3. Interactive step hover & click
  let hoveredIdx = null;
  const hoverStep = (index) => {
    if (hoveredIdx !== null && stepGlows[hoveredIdx]) {
      gsap.to(stepGlows[hoveredIdx], { opacity: tl.time() > 0 ? 0.5 : 0, duration: 0.2 });
    }
    hoveredIdx = index;
    if (index === null) {
      tl.resume();
    } else {
      tl.pause();
      if (stepGlows[index]) gsap.to(stepGlows[index], { opacity: 0.9, duration: 0.2 });
    }
  };

  const jumpToStep = (index) => {
    tl.seek(`step-${index}`);
    tl.play();
  };

  // 4. Desktop-only mouse parallax on background elements (max 15px)
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const bgLayers = Array.from(rootEl.querySelectorAll("[data-parallax-depth]"));
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let parallaxFrame = 0;
  let active = false;

  const tickParallax = () => {
    currentX += (targetX - currentX) * 0.1;
    currentY += (targetY - currentY) * 0.1;
    bgLayers.forEach((layer) => {
      const depth = Number(layer.getAttribute("data-parallax-depth") ?? HERO_CONFIG.parallaxMaxPx);
      layer.style.transform = `translate3d(${(currentX * depth).toFixed(2)}px, ${(currentY * depth).toFixed(2)}px, 0)`;
    });
    if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
      parallaxFrame = window.requestAnimationFrame(tickParallax);
    } else {
      active = false;
    }
  };

  const onMouseMove = (event) => {
    const rect = rootEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    if (!active) {
      active = true;
      parallaxFrame = window.requestAnimationFrame(tickParallax);
    }
  };

  const onMouseLeave = () => {
    targetX = 0;
    targetY = 0;
    if (!active) {
      active = true;
      parallaxFrame = window.requestAnimationFrame(tickParallax);
    }
  };

  if (canHover) {
    rootEl.addEventListener("mousemove", onMouseMove, { passive: true });
    rootEl.addEventListener("mouseleave", onMouseLeave);
  }

  return {
    hoverStep,
    jumpToStep,
    destroy: () => {
      tl.kill();
      globePulse.kill();
      window.clearTimeout(countTimer);
      window.cancelAnimationFrame(countFrame);
      window.cancelAnimationFrame(parallaxFrame);
      if (canHover) {
        rootEl.removeEventListener("mousemove", onMouseMove);
        rootEl.removeEventListener("mouseleave", onMouseLeave);
      }
    },
  };
}
