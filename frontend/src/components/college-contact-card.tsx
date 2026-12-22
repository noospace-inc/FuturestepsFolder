"use client";

import Image from "next/image";
import { ArrowRightIcon } from "@frontend/components/icons";

export function CollegeContactCard({
  collegeName,
  programme,
}: {
  collegeName: string;
  programme: string;
}) {
  const openEnquiry = () => {
    window.dispatchEvent(
      new CustomEvent("futurestep-open-enquiry", { detail: { collegeName } }),
    );
  };

  return (
    <div className="college-promo-wrap">
      <div className="college-promo-card">
        <Image
          src="/images/library-placeholder.webp"
          alt=""
          fill
          sizes="(max-width: 900px) 100vw, 380px"
          className="college-promo-bg"
        />
        <div className="college-promo-scrim" aria-hidden="true" />
        <div className="college-promo-content">
          <p className="college-promo-eyebrow">FUTURE STEP GLOBAL EDU SERVICES</p>
          <h3>
            {programme} Admission Guidance for {collegeName}.
          </h3>
          <ul className="college-promo-list">
            <li>
              <span className="college-promo-icon" aria-hidden="true">✓</span>
              <span>10K+ Students Guided</span>
            </li>
            <li>
              <span className="college-promo-icon" aria-hidden="true">✓</span>
              <span>200+ Tie-up Colleges</span>
            </li>
            <li>
              <span className="college-promo-icon" aria-hidden="true">✓</span>
              <span>6+ Years of Experience</span>
            </li>
            <li>
              <span className="college-promo-icon" aria-hidden="true">✓</span>
              <span>End-to-End Counselling</span>
            </li>
          </ul>
          <button type="button" className="college-promo-btn" onClick={openEnquiry}>
            <span>Contact Now</span>
            <ArrowRightIcon aria-hidden="true" />
          </button>
        </div>
      </div>
      <p className="college-promo-tagline">Your College Dreams, Our Support.</p>
    </div>
  );
}
