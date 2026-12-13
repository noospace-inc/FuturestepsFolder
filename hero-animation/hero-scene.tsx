"use client";

import { HERO_CONFIG } from "./hero.js";

const confettiPieces = [
  { type: "circle", cx: 470, cy: 108, r: 4, fill: "#4FD8E8", dx: -52, dy: -48, rot: 120 },
  { type: "rect", x: 478, cy: 104, w: 7, h: 4, fill: "#C98B4A", dx: -26, dy: -66, rot: 210 },
  { type: "circle", cx: 488, cy: 102, r: 3.5, fill: "#1E6FD9", dx: 12, dy: -74, rot: 90 },
  { type: "rect", x: 494, cy: 106, w: 6, h: 4, fill: "#4FD8E8", dx: 44, dy: -60, rot: 180 },
  { type: "circle", cx: 500, cy: 112, r: 4, fill: "#C98B4A", dx: 64, dy: -32, rot: 140 },
  { type: "rect", x: 474, cy: 116, w: 6, h: 3.5, fill: "#1E6FD9", dx: -66, dy: -16, rot: -160 },
  { type: "circle", cx: 484, cy: 114, r: 3, fill: "#C98B4A", dx: -38, dy: -28, rot: 80 },
  { type: "rect", x: 492, cy: 114, w: 7, h: 3.5, fill: "#4FD8E8", dx: 28, dy: -44, rot: 240 },
  { type: "circle", cx: 498, cy: 118, r: 3.5, fill: "#1E6FD9", dx: 56, dy: -10, rot: 110 },
  { type: "rect", x: 468, cy: 112, w: 5, h: 5, fill: "#C98B4A", dx: -14, dy: -56, rot: 190 },
  { type: "circle", cx: 486, cy: 108, r: 3, fill: "#4FD8E8", dx: 8, dy: -46, rot: 60 },
  { type: "rect", x: 480, cy: 110, w: 6, h: 3.5, fill: "#1E6FD9", dx: 36, dy: -22, rot: -130 },
];

type HeroSceneProps = {
  onStepHover: (index: number | null) => void;
  onStepClick: (index: number) => void;
};

export function HeroScene({ onStepHover, onStepClick }: HeroSceneProps) {
  return (
    <svg
      className="fs-stair-svg"
      viewBox="0 0 600 470"
      fill="none"
      role="img"
      aria-label="Student climbing a 5-step staircase from Counselling to Dream toward a globe and graduation cap"
    >
      <defs>
        <filter id="fs-cyan-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="fs-globe-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#1E6FD9" />
          <stop offset="55%" stopColor="#0B1F4B" />
          <stop offset="100%" stopColor="#0A0A0A" />
        </radialGradient>
        <radialGradient id="fs-goal-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4FD8E8" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#C98B4A" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#4FD8E8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* =====================================================================
          GROUP 1: BACKGROUND (orbit ring, faint circuits, floating particles)
          ===================================================================== */}
      <g className="fs-scene-bg" data-parallax-depth={HERO_CONFIG.parallaxMaxPx}>
        {/* Soft orbit rings behind the staircase */}
        <circle
          className="fs-bg-orbit"
          cx="325"
          cy="235"
          r="188"
          stroke="#0B1F4B"
          strokeOpacity="0.09"
          strokeWidth="1.2"
          strokeDasharray="8 8"
        />
        <circle
          className="fs-bg-orbit-inner"
          cx="325"
          cy="235"
          r="145"
          stroke="#4FD8E8"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeDasharray="44 18"
        />

        {/* Faint circuit-line pattern */}
        <g stroke="#1E6FD9" strokeOpacity="0.12" strokeWidth="1.2" strokeLinecap="round">
          <path d="M24 90 H112 V146 H194" />
          <path d="M40 420 H156 V392 H242" />
          <path d="M398 46 H490 V86 H564" />
          <path d="M430 412 H534 V332 H578" />
          <circle cx="194" cy="146" r="3" fill="#1E6FD9" fillOpacity="0.18" />
          <circle cx="242" cy="392" r="3" fill="#1E6FD9" fillOpacity="0.18" />
          <circle cx="564" cy="86" r="3" fill="#1E6FD9" fillOpacity="0.18" />
        </g>

        {/* Floating black dots & hexagons (FSGES logo style) */}
        <g className="fs-bg-particles">
          <circle className="fs-float-dot fs-fd-1" cx="92" cy="176" r="5" fill="#0A0A0A" />
          <circle className="fs-float-dot fs-fd-2" cx="236" cy="96" r="3.5" fill="#0A0A0A" />
          <circle className="fs-float-dot fs-fd-3" cx="556" cy="256" r="5" fill="#0A0A0A" />
          <circle className="fs-float-dot fs-fd-4" cx="316" cy="402" r="4" fill="#0A0A0A" />
          <polygon
            className="fs-float-dot fs-fd-5"
            points="66,266 74,261 82,266 82,276 74,281 66,276"
            fill="#0A0A0A"
          />
          <polygon
            className="fs-float-dot fs-fd-6"
            points="446,356 454,351 462,356 462,366 454,371 446,366"
            fill="#0A0A0A"
            stroke="#4FD8E8"
            strokeWidth="1.2"
          />
        </g>
      </g>

      {/* =====================================================================
          GROUP 2: 5-STEP DIAGONAL STAIRCASE + LABELS + GOLD CIRCUIT EDGES
          ===================================================================== */}
      <g className="fs-steps-group">
        {HERO_CONFIG.steps.map((step, index) => {
          const centerX = step.x + step.width / 2;
          const labelY = step.y + step.height + 20;
          const goldPath = `M ${step.x + 2} ${step.y + 1} H ${step.x + step.width - 2} V ${step.y + step.height - 2}`;
          return (
            <g
              key={step.id}
              className="fs-step-unit"
              data-step-index={index}
              onMouseEnter={() => onStepHover(index)}
              onMouseLeave={() => onStepHover(null)}
              onClick={() => onStepClick(index)}
            >
              {/* Soft cyan glow when step lights up */}
              <rect
                className="fs-step-glow"
                x={step.x - 4}
                y={step.y - 4}
                width={step.width + 8}
                height={step.height + 8}
                rx="8"
                fill="#4FD8E8"
                opacity="0"
                filter="url(#fs-cyan-glow)"
              />

              {/* Step body */}
              <rect
                className="fs-step-block"
                x={step.x}
                y={step.y}
                width={step.width}
                height={step.height}
                rx="5"
                fill="#0B1F4B"
              />

              {/* Lit cyan top highlight */}
              <rect
                className="fs-step-lit"
                x={step.x}
                y={step.y}
                width={step.width}
                height={6}
                rx="3"
                fill="#4FD8E8"
                opacity="0"
              />

              {/* Gold circuit line along the edge of the step */}
              <path
                className="fs-step-gold"
                d={goldPath}
                stroke="#C98B4A"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="124"
                strokeDashoffset="124"
              />

              {/* Step number badge */}
              <text
                x={step.x + 10}
                y={step.y + 15}
                fill="#FFFFFF"
                fontSize="10"
                fontWeight="700"
                fontFamily="var(--font-display)"
              >
                0{index + 1}
              </text>

              {/* Step Label + Tick Icon (hover/click interactive) */}
              <g className="fs-step-label" opacity="0" style={{ cursor: "pointer" }}>
                <rect
                  x={centerX - 58}
                  y={labelY - 11}
                  width="116"
                  height="26"
                  rx="13"
                  fill="#FFFFFF"
                  stroke="rgba(11, 31, 75, 0.14)"
                  strokeWidth="1"
                />
                {/* Checkmark / Tick Icon */}
                <circle className="fs-step-tick-bg" cx={centerX - 44} cy={labelY + 2} r="7" fill="#4FD8E8" />
                <path
                  d={`M ${centerX - 47.5} ${labelY + 2} l 2.5 2.5 l 4.5 -4.5`}
                  stroke="#0B1F4B"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Full label on desktop, compact label on small screens */}
                <text
                  className="fs-label-desktop"
                  x={centerX + 5}
                  y={labelY + 5.5}
                  textAnchor="middle"
                  fill="#0B1F4B"
                  fontSize="8.8"
                  fontWeight="700"
                  fontFamily="var(--font-body)"
                >
                  {step.shortLabel}
                </text>
                <title>{step.label}</title>
              </g>
            </g>
          );
        })}
      </g>

      {/* =====================================================================
          GROUP 3: GOAL (World globe with bronze/gold lines)
          ===================================================================== */}
      <g className="fs-goal-group">
        <circle className="fs-goal-aura" cx="534" cy="112" r="52" fill="url(#fs-goal-aura)" />
        <g className="fs-goal-globe">
          <circle cx="534" cy="112" r="28" fill="url(#fs-globe-grad)" stroke="#C98B4A" strokeWidth="1.8" />
          <ellipse cx="534" cy="112" rx="13" ry="28" stroke="#C98B4A" strokeWidth="1.3" />
          <ellipse cx="534" cy="112" rx="28" ry="10" stroke="#C98B4A" strokeWidth="1.2" />
          <line x1="506" y1="112" x2="562" y2="112" stroke="#C98B4A" strokeWidth="1.2" />
          <line x1="534" y1="84" x2="534" y2="140" stroke="#C98B4A" strokeWidth="1.2" />
        </g>
      </g>

      {/* =====================================================================
          GROUP 4: FLAT-VECTOR STUDENT CHARACTER (independent limb groups)
          Origin (0, 0) is at feet baseline for clean step alignment.
          ===================================================================== */}
      <g className="fs-student" transform="translate(28, 382)">
        {/* Cyan Backpack */}
        <g className="fs-student-backpack">
          <rect x="-17" y="-48" width="12" height="23" rx="5" fill="#4FD8E8" stroke="#0B1F4B" strokeWidth="1.5" />
          <path d="M-15 -39 H-7" stroke="#0B1F4B" strokeWidth="1.4" strokeLinecap="round" />
        </g>

        {/* Left Leg (back leg) */}
        <g className="fs-student-leg-left" style={{ transformOrigin: "-2px -22px" }}>
          <rect x="-6" y="-23" width="6.5" height="21" rx="3" fill="#0B1F4B" />
          <ellipse cx="-1.5" cy="-1.5" rx="5.5" ry="2.8" fill="#0A0A0A" />
        </g>

        {/* Right Leg (front leg) */}
        <g className="fs-student-leg-right" style={{ transformOrigin: "3px -22px" }}>
          <rect x="0.5" y="-23" width="6.5" height="21" rx="3" fill="#1E6FD9" />
          <ellipse cx="5" cy="-1.5" rx="5.5" ry="2.8" fill="#0A0A0A" />
        </g>

        {/* Left Arm (back arm) */}
        <g className="fs-student-arm-left" style={{ transformOrigin: "-6px -44px" }}>
          <rect x="-10" y="-45" width="5.5" height="20" rx="2.75" fill="#0B1F4B" />
          <circle cx="-7.2" cy="-24" r="3" fill="#F2B885" />
        </g>

        {/* Torso */}
        <g className="fs-student-torso">
          <rect x="-8.5" y="-50" width="17" height="29" rx="6" fill="#0B1F4B" />
          <path d="M-3 -50 L0 -42 L3 -50" fill="#4FD8E8" />
        </g>

        {/* Head */}
        <g className="fs-student-head">
          <circle cx="0" cy="-60" r="10.5" fill="#F2B885" />
          {/* Hair */}
          <path d="M-10.5 -61 C-10 -72 8 -73 10.5 -62 C6 -65 -4 -65 -10.5 -61 Z" fill="#0A0A0A" />
          {/* Friendly eye & smile */}
          <circle cx="4.5" cy="-60" r="1.3" fill="#0A0A0A" />
          <path d="M2.5 -55.5 Q5 -53.5 7.2 -55.5" stroke="#0A0A0A" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        {/* Right Arm (front arm) */}
        <g className="fs-student-arm-right" style={{ transformOrigin: "6px -44px" }}>
          <rect x="4.5" y="-45" width="5.5" height="20" rx="2.75" fill="#1E6FD9" />
          <circle cx="7.2" cy="-24" r="3" fill="#F2B885" />
        </g>
      </g>

      {/* =====================================================================
          GROUP 5: GRADUATION CAP (origin at center (0,0) for exact head fit)
          ===================================================================== */}
      <g className="fs-goal-cap" transform="translate(534, 62)">
        <polygon points="-17,-2 0,-10 17,-2 0,6" fill="#0A0A0A" stroke="#C98B4A" strokeWidth="1.3" />
        <path d="M-11 2 V8 C-11 11 11 11 11 8 V2" fill="#0B1F4B" stroke="#C98B4A" strokeWidth="1.1" />
        <path d="M14 -1 V12" stroke="#C98B4A" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="14" cy="13.5" r="2" fill="#C98B4A" />
      </g>

      {/* =====================================================================
          GROUP 6: CELEBRATION CONFETTI (cyan, royal blue, gold)
          ===================================================================== */}
      <g className="fs-confetti-group">
        {confettiPieces.map((piece, idx) =>
          piece.type === "circle" ? (
            <circle
              key={idx}
              className="fs-confetti-piece"
              cx={piece.cx}
              cy={piece.cy}
              r={piece.r}
              fill={piece.fill}
              opacity="0"
              data-dx={piece.dx}
              data-dy={piece.dy}
              data-rot={piece.rot}
            />
          ) : (
            <rect
              key={idx}
              className="fs-confetti-piece"
              x={piece.x}
              y={piece.cy}
              width={piece.w}
              height={piece.h}
              rx="1"
              fill={piece.fill}
              opacity="0"
              data-dx={piece.dx}
              data-dy={piece.dy}
              data-rot={piece.rot}
            />
          ),
        )}
      </g>
    </svg>
  );
}
