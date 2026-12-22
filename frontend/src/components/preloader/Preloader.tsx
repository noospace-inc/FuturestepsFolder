"use client";

import { useEffect, useState } from "react";
import styles from "./preloader.module.css";

const PRELOADER_CONFIG = {
  logoSrc: "/images/Logo copy.png",
  logoAlt: "Future Step Global Edu Services",
  minVisibleMs: 1200,
  quickVisibleMs: 600,
  exitDurationMs: 380,
  safetyTimeoutMs: 8000,
  sessionStorageKey: "fs_logo_preloader_seen",
};

export default function Preloader() {
  const [mounted, setMounted] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const restoreScroll = () => {
      document.body.style.overflow = prevOverflow;
    };

    const startTime = performance.now();
    let isRepeat = false;
    try {
      isRepeat = sessionStorage.getItem(PRELOADER_CONFIG.sessionStorageKey) === "1";
    } catch {
      isRepeat = false;
    }

    const minMs = isRepeat ? PRELOADER_CONFIG.quickVisibleMs : PRELOADER_CONFIG.minVisibleMs;
    let exitTimer: number | undefined;
    let removeTimer: number | undefined;
    let closed = false;

    const triggerClose = () => {
      if (closed) return;
      closed = true;
      const elapsed = performance.now() - startTime;
      const waitMs = Math.max(0, minMs - elapsed);

      exitTimer = window.setTimeout(() => {
        try {
          sessionStorage.setItem(PRELOADER_CONFIG.sessionStorageKey, "1");
        } catch {
          // Ignore storage errors
        }
        setLeaving(true);
        removeTimer = window.setTimeout(() => {
          restoreScroll();
          setMounted(false);
        }, PRELOADER_CONFIG.exitDurationMs);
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
          restoreScroll();
          setMounted(false);
        }, PRELOADER_CONFIG.exitDurationMs);
      }
    }, PRELOADER_CONFIG.safetyTimeoutMs);

    return () => {
      window.removeEventListener("load", triggerClose);
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
      window.clearTimeout(safetyTimer);
      restoreScroll();
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      className={`${styles.overlay}${leaving ? ` ${styles.leaving}` : ""}`}
      role="status"
      aria-label="Loading Future Step"
      aria-live="polite"
    >
      <div className={styles.stage}>
        <div className={styles.logoWrap}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PRELOADER_CONFIG.logoSrc}
            alt={PRELOADER_CONFIG.logoAlt}
            className={styles.logoImg}
          />
          <div className={styles.shimmer} aria-hidden="true" />
        </div>

        <div className={styles.barTrack} aria-hidden="true">
          <div className={styles.barFill} />
        </div>
      </div>
    </div>
  );
}
