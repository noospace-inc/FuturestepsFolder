"use client";

import { useEffect, useState } from "react";
import styles from "./preloader.module.css";

const MIN_VISIBLE_MS = 800;
const EXIT_DURATION_MS = 300;
const SAFETY_TIMEOUT_MS = 8000;

export default function Preloader() {
  const [mounted, setMounted] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const startTime = performance.now();
    let exitTimer: number | undefined;
    let removeTimer: number | undefined;
    let closed = false;

    const triggerClose = () => {
      if (closed) return;
      closed = true;
      const elapsed = performance.now() - startTime;
      const waitMs = Math.max(0, MIN_VISIBLE_MS - elapsed);

      exitTimer = window.setTimeout(() => {
        setLeaving(true);
        removeTimer = window.setTimeout(() => {
          setMounted(false);
        }, EXIT_DURATION_MS);
      }, waitMs);
    };

    if (document.readyState === "complete") {
      triggerClose();
    } else {
      window.addEventListener("load", triggerClose, { once: true });
    }

    const safetyTimer = window.setTimeout(() => {
      if (!closed) {
        closed = true;
        setLeaving(true);
        removeTimer = window.setTimeout(() => {
          setMounted(false);
        }, EXIT_DURATION_MS);
      }
    }, SAFETY_TIMEOUT_MS);

    return () => {
      window.removeEventListener("load", triggerClose);
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      className={`${styles.wrapper}${leaving ? ` ${styles.leaving}` : ""}`}
      role="status"
      aria-label="Loading"
      aria-live="polite"
    >
      <div className={styles.card}>
        <div className={styles.stage}>
          <svg
            className={styles.orbit}
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="rgba(79, 216, 232, 0.35)"
              strokeWidth="1.5"
              strokeDasharray="68 215"
              strokeLinecap="round"
            />
          </svg>

          <div className={styles.capWrap}>
            <svg
              className={styles.capSvg}
              viewBox="0 0 100 100"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <filter id="fsCapGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="0" stdDeviation="2.2" floodColor="#4FD8E8" floodOpacity="0.65" />
                </filter>
              </defs>

              {/* Cap base beneath mortarboard */}
              <path
                d="M28 45 L50 56 L72 45 L70 62 C64 68 36 68 30 62 Z"
                fill="#0B0D10"
                stroke="#4FD8E8"
                strokeWidth="1.3"
                strokeLinejoin="round"
                filter="url(#fsCapGlow)"
              />

              {/* Flat diamond mortarboard top */}
              <polygon
                points="50,16 90,35 50,54 10,35"
                fill="#0B0D10"
                stroke="#4FD8E8"
                strokeWidth="1.6"
                strokeLinejoin="round"
                filter="url(#fsCapGlow)"
              />

              {/* Gold button + swinging bronze/gold tassel */}
              <g className={styles.tasselGroup}>
                <path
                  d="M50 35 L77 45 L77 65"
                  stroke="#C98B4A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="50" cy="35" r="3.4" fill="#C98B4A" stroke="#F3D09E" strokeWidth="0.9" />
                <path d="M74 64 L80 64 L81.5 76 L72.5 76 Z" fill="#C98B4A" />
              </g>
            </svg>
          </div>
        </div>

        <div className={styles.shadow} aria-hidden="true" />

        <p className={styles.label}>
          Loading
          <span className={styles.dot1} aria-hidden="true">.</span>
          <span className={styles.dot2} aria-hidden="true">.</span>
          <span className={styles.dot3} aria-hidden="true">.</span>
        </p>
      </div>
    </div>
  );
}
