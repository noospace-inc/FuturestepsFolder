"use client";

import { ArrowUpRightIcon } from "@frontend/components/icons";
import { useEffect, useRef, useState } from "react";

const awards = [
  "[AWARD / CERTIFICATE NAME - CONFIRM WITH CLIENT]",
  "[AWARD / CERTIFICATE NAME - CONFIRM WITH CLIENT]",
  "[AWARD / CERTIFICATE NAME - CONFIRM WITH CLIENT]",
];

export function AboutGallery() {
  const [active, setActive] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (active === null) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "Tab") { event.preventDefault(); closeRef.current?.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", onKeyDown); previousFocus?.focus(); };
  }, [active]);

  return <>
    <div className="about-award-gallery">{awards.map((award, index) => <button className="about-award" key={index} onClick={() => setActive(index)} aria-label={`Open achievement placeholder ${index + 1}`}><span className="award-art" role="img" aria-label="REPLACE: approved certificate or award image"><span>REPLACE<br />CERTIFICATE / AWARD</span></span><span className="award-title">{award}</span><span className="award-open">View placeholder <span aria-hidden="true"><ArrowUpRightIcon /></span></span></button>)}</div>
    {active !== null && <div className="about-lightbox" onMouseDown={(event) => { if (event.target === event.currentTarget) setActive(null); }}><section className="about-lightbox-panel" role="dialog" aria-modal="true" aria-labelledby="about-lightbox-title"><div className="about-lightbox-head"><div><p className="eyebrow">Achievements</p><h3 id="about-lightbox-title">{awards[active]}</h3></div><button ref={closeRef} type="button" onClick={() => setActive(null)} aria-label="Close gallery placeholder">&#215;</button></div><div className="award-art award-art-large" role="img" aria-label="REPLACE: approved certificate or award image"><span>REPLACE<br />APPROVED CERTIFICATE / AWARD IMAGE</span></div><p>Provide the approved award or certificate artwork and the supporting details before publishing.</p></section></div>}
  </>;
}
