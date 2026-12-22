"use client";

import { useEffect, useRef, useState } from "react";
import type { BranchItem } from "@backend/db/admin-store";

export function BranchesSlider({ branches: initialBranches }: { branches: BranchItem[] }) {
  const [branches, setBranches] = useState<BranchItem[]>(() =>
    Array.isArray(initialBranches) ? initialBranches : [],
  );
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const dragRef = useRef<{ startX: number; scrollLeft: number } | null>(null);

  useEffect(() => {
    setBranches(Array.isArray(initialBranches) ? initialBranches : []);
  }, [initialBranches]);

  useEffect(() => {
    let active = true;
    fetch("/api/site-settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { branches?: BranchItem[] } | null) => {
        if (!active || !json || !Array.isArray(json.branches)) return;
        setBranches(json.branches);
      })
      .catch(() => {
        // Keep SSR branches if refresh fails
      });
    return () => {
      active = false;
    };
  }, []);

  if (!branches || branches.length === 0) return null;

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".branch-card");
    if (!card) return;
    const step = card.offsetWidth + 12;
    const idx = Math.round(el.scrollLeft / step);
    setActiveIndex(Math.max(0, Math.min(branches.length - 1, idx)));
  };

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".branch-card");
    if (!card) return;
    const step = card.offsetWidth + 12;
    el.scrollTo({ left: index * step, behavior: "smooth" });
    setActiveIndex(index);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    dragRef.current = { startX: e.clientX, scrollLeft: el.scrollLeft };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || !dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    el.scrollLeft = dragRef.current.scrollLeft - dx;
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div className="contact-branches" id="branches">
      <div className="branches-head">
        <p className="eyebrow">Our Branches</p>
        {branches.length > 1 && (
          <span className="branches-count">
            {activeIndex + 1} / {branches.length}
          </span>
        )}
      </div>

      <div
        ref={trackRef}
        className="branches-slider-track"
        onScroll={handleScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
        aria-label="Future Step branch locations"
      >
        {branches.map((branch, idx) => (
          <div
            className="branch-card"
            key={branch.id || `${branch.city}-${branch.label || "branch"}-${idx}`}
          >
            <div className="branch-card-top">
              <h3>{branch.city}</h3>
              {branch.label && <span className="branch-badge">{branch.label}</span>}
            </div>
            <p className="branch-address">{branch.address}</p>
            {branch.phone && (
              <a
                className="branch-phone"
                href={`tel:${branch.phone.replace(/\s+/g, "")}`}
              >
                {branch.phone}
              </a>
            )}
          </div>
        ))}
      </div>

      {branches.length > 1 && (
        <div className="branches-dots" role="tablist" aria-label="Branch slides">
          {branches.map((branch, i) => (
            <button
              key={branch.id || `${branch.city}-dot-${i}`}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`Show ${branch.city} branch`}
              className={`branches-dot${i === activeIndex ? " is-active" : ""}`}
              onClick={() => scrollToIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
