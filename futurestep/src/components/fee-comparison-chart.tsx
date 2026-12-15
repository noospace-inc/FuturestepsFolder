"use client";

import { useState } from "react";

type QuotaKey = "gov" | "mgmt" | "deemed";
type FilterKey = "all" | QuotaKey;

interface QuotaRange {
  key: QuotaKey;
  label: string;
  rangeText: string;
  minLakhs: number;
  maxLakhs: number;
}

interface CourseFeeItem {
  course: string;
  shortName: string;
  duration: string;
  quotas: QuotaRange[];
}

const MAX_SCALE_LAKHS = 28;
const Y_TICKS = [0, 5, 10, 15, 20, 25];

const QUOTA_META: Record<QuotaKey, { label: string; color: string }> = {
  gov: { label: "Government Quota", color: "#0891B2" },
  mgmt: { label: "Management / Private", color: "#1E6FD9" },
  deemed: { label: "Deemed", color: "#0B1F4B" },
};

const FEE_ITEMS: CourseFeeItem[] = [
  {
    course: "Medical (MBBS)",
    shortName: "MBBS",
    duration: "5.5 Years",
    quotas: [
      { key: "gov", label: "Government Quota", rangeText: "₹3.5L – ₹5.4L / yr (Pvt Gov Quota)", minLakhs: 3.5, maxLakhs: 5.4 },
      { key: "mgmt", label: "Management / Private", rangeText: "₹15L – ₹16.2L / yr", minLakhs: 15, maxLakhs: 16.2 },
      { key: "deemed", label: "Deemed", rangeText: "₹20L – ₹27L+ / yr", minLakhs: 20, maxLakhs: 27 },
    ],
  },
  {
    course: "Dental (BDS)",
    shortName: "BDS",
    duration: "5 Years",
    quotas: [
      { key: "gov", label: "Government Quota", rangeText: "₹2.5L – ₹4.0L / yr (Pvt Gov Quota)", minLakhs: 2.5, maxLakhs: 4.0 },
      { key: "mgmt", label: "Management / Private", rangeText: "₹6.0L – ₹8.0L / yr", minLakhs: 6.0, maxLakhs: 8.0 },
      { key: "deemed", label: "Deemed", rangeText: "₹5.0L – ₹10L+ / yr", minLakhs: 5.0, maxLakhs: 10.0 },
    ],
  },
  {
    course: "Engineering (B.E./B.Tech)",
    shortName: "B.E. / B.Tech",
    duration: "4 Years",
    quotas: [
      { key: "gov", label: "Government Quota", rangeText: "₹50,000 – ₹87,000 / yr (TNEA)", minLakhs: 0.5, maxLakhs: 0.87 },
      { key: "mgmt", label: "Management / Private", rangeText: "₹1.5L – ₹3.5L+ / yr", minLakhs: 1.5, maxLakhs: 3.5 },
      { key: "deemed", label: "Deemed", rangeText: "₹2.0L – ₹4.5L+ / yr", minLakhs: 2.0, maxLakhs: 4.5 },
    ],
  },
  {
    course: "Nursing (B.Sc.)",
    shortName: "Nursing",
    duration: "4 Years",
    quotas: [
      { key: "gov", label: "Government Quota", rangeText: "₹60,000 – ₹1.0L / yr (Pvt Gov Quota)", minLakhs: 0.6, maxLakhs: 1.0 },
      { key: "mgmt", label: "Management / Private", rangeText: "₹1.2L – ₹2.2L / yr", minLakhs: 1.2, maxLakhs: 2.2 },
      { key: "deemed", label: "Deemed", rangeText: "₹1.5L – ₹2.5L / yr", minLakhs: 1.5, maxLakhs: 2.5 },
    ],
  },
  {
    course: "Law (LL.B. / Integrated)",
    shortName: "Law",
    duration: "3 / 5 Years",
    quotas: [
      { key: "gov", label: "Government Quota", rangeText: "₹3,000 – ₹6,500 total (Gov) / ₹40K+", minLakhs: 0.03, maxLakhs: 0.4 },
      { key: "mgmt", label: "Management / Private", rangeText: "₹1.5L – ₹2.5L / yr", minLakhs: 1.5, maxLakhs: 2.5 },
      { key: "deemed", label: "Deemed", rangeText: "₹1.8L – ₹3.5L / yr", minLakhs: 1.8, maxLakhs: 3.5 },
    ],
  },
];

const CHART_LEFT = 52;
const CHART_RIGHT = 656;
const CHART_TOP = 18;
const CHART_BOTTOM = 228;
const CHART_HEIGHT = CHART_BOTTOM - CHART_TOP;
const SLOT_WIDTH = (CHART_RIGHT - CHART_LEFT) / FEE_ITEMS.length;

function yForLakhs(lakhs: number): number {
  const clamped = Math.max(0, Math.min(MAX_SCALE_LAKHS, lakhs));
  return CHART_BOTTOM - (clamped / MAX_SCALE_LAKHS) * CHART_HEIGHT;
}

export function FeeComparisonChart() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [activeIdx, setActiveIdx] = useState<number>(0);

  const activeItem = FEE_ITEMS[activeIdx];
  const visibleActiveQuotas =
    filter === "all" ? activeItem.quotas : activeItem.quotas.filter((q) => q.key === filter);

  // Trend line connects the highest visible fee per course
  const trendPoints = FEE_ITEMS.map((item, idx) => {
    const visible = filter === "all" ? item.quotas : item.quotas.filter((q) => q.key === filter);
    const topVal = Math.max(...visible.map((q) => q.maxLakhs));
    const cx = CHART_LEFT + SLOT_WIDTH * (idx + 0.5);
    const cy = yForLakhs(topVal);
    return { cx, cy };
  });

  const linePath = trendPoints
    .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${trendPoints[trendPoints.length - 1].cx.toFixed(1)},${CHART_BOTTOM} L${trendPoints[0].cx.toFixed(1)},${CHART_BOTTOM} Z`;

  return (
    <div className="fee-chart-card" role="region" aria-label="Annual tuition fee stock chart">
      <div className="fee-chart-head">
        <div className="fee-chart-legend" aria-label="Fee quota legend">
          {(["gov", "mgmt", "deemed"] as QuotaKey[]).map((key) => (
            <span className="fee-legend-item" key={key}>
              <i style={{ backgroundColor: QUOTA_META[key].color }} aria-hidden="true" />
              {QUOTA_META[key].label}
            </span>
          ))}
        </div>

        <div className="fee-chart-filters" role="tablist" aria-label="Filter stock chart by quota">
          {(
            [
              ["all", "All"],
              ["gov", "Govt"],
              ["mgmt", "Mgmt"],
              ["deemed", "Deemed"],
            ] as [FilterKey, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={`fee-filter-pill${filter === key ? " is-active" : ""}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="fee-stock-svg-wrap">
        <svg viewBox="0 0 680 264" className="fee-stock-svg" role="img" aria-label="Course fee range candlesticks">
          <defs>
            <linearGradient id="fs-stock-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E6FD9" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#4FD8E8" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Y-axis gridlines & labels */}
          {Y_TICKS.map((tick) => {
            const y = yForLakhs(tick);
            return (
              <g key={tick}>
                <line
                  x1={CHART_LEFT}
                  y1={y}
                  x2={CHART_RIGHT}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray={tick === 0 ? undefined : "4 4"}
                />
                <text x={CHART_LEFT - 10} y={y + 4} textAnchor="end" className="fee-stock-axis-text">
                  {tick === 0 ? "₹0" : `₹${tick}L`}
                </text>
              </g>
            );
          })}

          {/* Stock area & trend line */}
          <path d={areaPath} fill="url(#fs-stock-area)" />
          <path d={linePath} fill="none" stroke="#4FD8E8" strokeWidth="2" strokeDasharray="5 4" />

          {/* Course columns & candlesticks */}
          {FEE_ITEMS.map((item, idx) => {
            const centerX = CHART_LEFT + SLOT_WIDTH * (idx + 0.5);
            const isActive = idx === activeIdx;
            const visible = filter === "all" ? item.quotas : item.quotas.filter((q) => q.key === filter);
            const spacing = 20;
            const startOffset = -((visible.length - 1) * spacing) / 2;

            return (
              <g
                key={item.course}
                className="fee-stock-col"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                style={{ cursor: "pointer" }}
              >
                {/* Invisible hover hit zone */}
                <rect
                  x={CHART_LEFT + SLOT_WIDTH * idx}
                  y={CHART_TOP}
                  width={SLOT_WIDTH}
                  height={CHART_HEIGHT + 30}
                  fill={isActive ? "rgba(30, 111, 217, 0.04)" : "transparent"}
                  rx="8"
                />

                {/* Active crosshair */}
                {isActive && (
                  <line
                    x1={centerX}
                    y1={CHART_TOP}
                    x2={centerX}
                    y2={CHART_BOTTOM}
                    stroke="#1E6FD9"
                    strokeOpacity="0.25"
                    strokeWidth="1"
                  />
                )}

                {/* Candlesticks (min -> max range bars with high/low wicks) */}
                {visible.map((q, qIdx) => {
                  const x = centerX + startOffset + qIdx * spacing;
                  const yHigh = yForLakhs(q.maxLakhs);
                  const yLow = yForLakhs(q.minLakhs);
                  const rawH = yLow - yHigh;
                  const bodyH = Math.max(8, rawH);
                  const bodyY = rawH < 8 ? yLow - 8 : yHigh;
                  const color = QUOTA_META[q.key].color;

                  return (
                    <g key={q.key}>
                      {/* Wick line to baseline */}
                      <line
                        x1={x}
                        y1={Math.min(yHigh - 4, CHART_BOTTOM)}
                        x2={x}
                        y2={CHART_BOTTOM}
                        stroke={color}
                        strokeOpacity="0.35"
                        strokeWidth="1.5"
                      />
                      {/* Candlestick range body */}
                      <rect
                        x={x - 6}
                        y={bodyY}
                        width={12}
                        height={bodyH}
                        rx="4"
                        fill={color}
                        opacity={isActive ? 1 : 0.85}
                      />
                      {/* High cap dot */}
                      <circle cx={x} cy={bodyY} r="2.5" fill="#ffffff" stroke={color} strokeWidth="1.5" />
                    </g>
                  );
                })}

                {/* X-axis label */}
                <text
                  x={centerX}
                  y={CHART_BOTTOM + 20}
                  textAnchor="middle"
                  className={`fee-stock-x-label${isActive ? " is-active" : ""}`}
                >
                  {item.shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Stock Ticker Readout for the selected/hovered course */}
      <div className="fee-stock-readout" aria-live="polite">
        <div className="fee-stock-readout-head">
          <strong>{activeItem.course}</strong>
          <span className="fee-duration-badge">{activeItem.duration}</span>
        </div>
        <div className="fee-stock-readout-grid">
          {visibleActiveQuotas.map((q) => (
            <div className="fee-stock-stat" key={q.key}>
              <span>
                <i style={{ backgroundColor: QUOTA_META[q.key].color }} aria-hidden="true" />
                {q.label}
              </span>
              <strong>{q.rangeText}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
