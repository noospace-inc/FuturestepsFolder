"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useMemo, useState } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "@frontend/components/icons";
import engineeringData from "@data/engineering.json";

export type CourseCollegeItem = {
  id?: string;
  name: string;
  city?: string;
  state?: string;
  type?: string;
  category?: string;
  counselling?: string;
  zone?: string;
  photo?: string;
  logo?: string;
  info?: string[];
  programmes?: string[];
  note?: string;
};

function getInitials(name: string): string {
  const words = name
    .replace(/[^a-zA-Z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !["of", "and", "the", "for", "in"].includes(w.toLowerCase()));
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return (words[0]?.slice(0, 2) || "FS").toUpperCase();
}

export function CollegeDp({ name, logo }: { name: string; logo?: string }) {
  const [failed, setFailed] = useState(false);

  if (logo && !failed) {
    return (
      <span className="college-dp-badge is-logo" aria-hidden="true">
        <Image
          src={logo}
          alt={`${name} logo`}
          width={38}
          height={38}
          unoptimized
          className="college-dp-img"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }
  return (
    <span className="college-dp-badge" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="college-dp-icon" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c0 1.6 2.7 3 6 3s6-1.4 6-3v-5" />
      </svg>
      <span className="college-dp-initials">{getInitials(name)}</span>
    </span>
  );
}

const ENGINEERING_ZONES = [
  "Chennai Zone",
  "Coimbatore Zone",
  "Salem–Namakkal–Erode Zone",
  "Trichy Zone",
  "Bengaluru",
] as const;

const ENGINEERING_ZONE_BY_NAME: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  const walk = (node: unknown) => {
    if (Array.isArray(node)) {
      node.forEach(walk);
    } else if (node && typeof node === "object") {
      const rec = node as { name?: unknown; zone?: unknown };
      if (typeof rec.name === "string" && typeof rec.zone === "string") {
        map[rec.name.trim().toLowerCase()] = rec.zone;
      }
      Object.values(node).forEach(walk);
    }
  };
  walk(engineeringData);
  return map;
})();

function resolveEngineeringZone(c: CourseCollegeItem): string {
  if (c.zone) return c.zone;
  const exact = ENGINEERING_ZONE_BY_NAME[c.name.trim().toLowerCase()];
  if (exact) return exact;
  const loc = `${c.city ?? ""} ${c.state ?? ""} ${c.name}`.toLowerCase();
  if (/bengaluru|bangalore|karnataka/.test(loc)) return "Bengaluru";
  if (/coimbatore|pollachi|tiruppur|udumal/.test(loc)) return "Coimbatore Zone";
  if (/salem|namakkal|erode|rasipuram|tiruchengode|perundurai|komarapalayam|sankari/.test(loc)) {
    return "Salem–Namakkal–Erode Zone";
  }
  if (/trichy|tiruchirappalli|thanjavur|kumbakonam|pudukkottai|perambalur|ariyalur|karur|madurai|dindigul|tirunelveli|sivakasi/.test(loc)) {
    return "Trichy Zone";
  }
  return "Chennai Zone";
}

export function CourseCollegeFilter({
  colleges,
  heading,
  defaultCounselling,
  enableZones = false,
}: {
  colleges: CourseCollegeItem[];
  heading: string;
  defaultCounselling?: string;
  enableZones?: boolean;
}) {
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedZone, setSelectedZone] = useState("all");
  const [activeSection, setActiveSection] = useState("government");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  useEffect(() => {
    const syncStateParam = () => {
      const stateParam = new URLSearchParams(window.location.search).get("state");
      setSelectedLocation(stateParam || "all");
    };
    syncStateParam();
    window.addEventListener("popstate", syncStateParam);
    return () => window.removeEventListener("popstate", syncStateParam);
  }, []);

  const filtered = useMemo(() => {
    return colleges.filter((c) => {
      if (selectedLocation !== "all") {
        const matchesLocation =
          selectedLocation === "Tamil Nadu"
            ? c.state === "Tamil Nadu"
            : selectedLocation === "Puducherry"
              ? c.state === "Puducherry"
              : selectedLocation === "Bengaluru"
                ? c.city === "Bengaluru" || c.state === "Karnataka"
                : c.city === selectedLocation;
        if (!matchesLocation) return false;
      }
      if (enableZones && selectedZone !== "all") {
        if (resolveEngineeringZone(c) !== selectedZone) return false;
      }
      return true;
    });
  }, [colleges, selectedLocation, enableZones, selectedZone]);

  const sections = useMemo(() => {
    const government: CourseCollegeItem[] = [];
    const deemed: CourseCollegeItem[] = [];
    const privateList: CourseCollegeItem[] = [];

    for (const c of filtered) {
      const label = `${c.type ?? ""} ${c.category ?? ""}`;
      if (/government|central|aided/i.test(label)) {
        government.push(c);
      } else if (/deemed/i.test(label)) {
        deemed.push(c);
      } else {
        privateList.push(c);
      }
    }

    return [
      { key: "government", title: "Government", items: government },
      { key: "private", title: "Private", items: privateList },
      { key: "deemed", title: "Deemed University", items: deemed },
    ].filter((section) => section.items.length > 0);
  }, [filtered]);

  const currentSection = useMemo(
    () => sections.find((s) => s.key === activeSection) ?? sections[0] ?? null,
    [sections, activeSection]
  );

  const enquire = (collegeName = "") => {
    window.dispatchEvent(new CustomEvent("futurestep-open-enquiry", { detail: { collegeName } }));
  };

  return (
    <div className="programme-colleges">
      <div className="course-college-toolbar">
        <p className="programme-colleges-heading">
          {heading}
          {selectedLocation !== "all" ? ` — ${selectedLocation}` : ""}
        </p>
        <span className="course-college-count">
          Showing {filtered.length} of {colleges.length} colleges
        </span>
      </div>

      {enableZones && (
        <div className="zone-filter-bar" role="group" aria-label="Filter by zone">
          <div className="zone-filter-pills">
            <button
              type="button"
              className={`zone-filter-pill${selectedZone === "all" ? " is-active" : ""}`}
              onClick={() => { setSelectedZone("all"); setExpandedKey(null); }}
            >
              All Zones
            </button>
            {ENGINEERING_ZONES.map((zone) => {
              const active = selectedZone === zone;
              return (
                <button
                  key={zone}
                  type="button"
                  className={`zone-filter-pill${active ? " is-active" : ""}`}
                  onClick={() => { setSelectedZone(zone); setExpandedKey(null); }}
                >
                  {zone}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sections.length && currentSection ? (
        <div className="course-college-sections">
          <div className="course-section-tabs" role="tablist" aria-label="Institution category">
            {sections.map((section) => {
              const isSelected = currentSection.key === section.key;
              return (
                <button
                  key={section.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`course-section-tab${isSelected ? " is-active" : ""}`}
                  onClick={() => {
                    setActiveSection(section.key);
                    setExpandedKey(null);
                  }}
                >
                  <span>{section.title}</span>
                </button>
              );
            })}
          </div>

          <section className="course-college-section" aria-label={currentSection.title}>
            <div className="directory-table-wrap">
              <table className="directory-table">
                <thead>
                  <tr>
                    <th scope="col">No.</th>
                    <th scope="col">College name</th>
                    <th scope="col">City</th>
                    <th scope="col">Category</th>
                    <th scope="col">Courses / Counselling</th>
                    <th scope="col">
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentSection.items.map((college, index) => {
                    const rowKey = college.id ?? `${currentSection.key}-${college.name}-${index}`;
                    const isExpanded = expandedKey === rowKey;
                    const photoSrc = college.photo ?? "/images/campus-placeholder.webp";
                    const infoLines = college.info ?? [];
                    const categoryLabel = college.category || college.type || "Institution";
                    const subTypeLabel = college.category ? college.type : college.state || "Tamil Nadu";
                    const counsellingText =
                      college.programmes?.slice(0, 3).join(" · ") ||
                      college.counselling ||
                      defaultCounselling ||
                      "Merit & Counselling";

                    return (
                      <Fragment key={rowKey}>
                        <tr>
                          <td data-label="No.">{String(index + 1).padStart(2, "0")}</td>
                          <td data-label="College name" className="college-name-cell">
                            <div className="college-row-summary">
                              <CollegeDp name={college.name} logo={college.logo} />
                              <div>
                                {college.id ? (
                                  <Link href={`/colleges/${college.id}`} className="college-name-trigger">
                                    {college.name}
                                  </Link>
                                ) : (
                                  <span className="college-name-trigger">{college.name}</span>
                                )}
                                <button
                                  type="button"
                                  className="college-info-toggle"
                                  onClick={() => setExpandedKey(isExpanded ? null : rowKey)}
                                  aria-expanded={isExpanded}
                                >
                                  {isExpanded ? "Hide info" : "Quick preview"}
                                </button>
                              </div>
                            </div>
                          </td>
                          <td data-label="City">{college.city || "Tamil Nadu"}</td>
                          <td data-label="Category">
                            <span>{categoryLabel}</span>
                            {subTypeLabel && <small>{subTypeLabel}</small>}
                          </td>
                          <td data-label="Courses / Counselling">{counsellingText}</td>
                          <td data-label="Enquire">
                            <button
                              className="text-link"
                              type="button"
                              onClick={() => enquire(college.name)}
                            >
                              Enquire <span aria-hidden="true"><ArrowRightIcon /></span>
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="college-detail-row">
                            <td colSpan={6}>
                              <div className="college-detail-card">
                                <div className="college-detail-media">
                                  <Image
                                    src={photoSrc}
                                    alt={`${college.name} campus view`}
                                    width={400}
                                    height={260}
                                    unoptimized
                                    className="college-detail-photo"
                                  />
                                </div>
                                <div className="college-detail-body">
                                  <p className="eyebrow">
                                    {[college.category || college.type, college.city, college.state].filter(Boolean).join(" · ")}
                                  </p>
                                  <div className="college-detail-title-row">
                                    <CollegeDp name={college.name} logo={college.logo} />
                                    <h3>{college.name}</h3>
                                  </div>
                                  {infoLines.length > 0 ? (
                                    <ul className="college-info-lines">
                                      {infoLines.map((line, i) => (
                                        <li key={i}>{line}</li>
                                      ))}
                                    </ul>
                                  ) : college.note ? (
                                    <p className="college-detail-note">{college.note}</p>
                                  ) : null}
                                  {college.programmes?.length ? (
                                    <div className="college-detail-programmes" aria-label="Courses offered">
                                      {college.programmes.map((prog) => (
                                        <span className="college-detail-prog-pill" key={prog}>
                                          {prog}
                                        </span>
                                      ))}
                                    </div>
                                  ) : null}
                                  <div className="college-detail-actions">
                                    <button
                                      type="button"
                                      className="button button-primary"
                                      onClick={() => enquire(college.name)}
                                    >
                                      Enquire about this college{" "}
                                      <span aria-hidden="true"><ArrowUpRightIcon /></span>
                                    </button>
                                    {college.id && (
                                      <Link href={`/colleges/${college.id}`} className="button button-secondary">
                                        View full profile <span aria-hidden="true"><ArrowRightIcon /></span>
                                      </Link>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <div className="college-data-pending">
          <p>No colleges listed for {selectedLocation}. Enquire with our counselling desk for options.</p>
          <button
            type="button"
            className="text-link"
            onClick={() => setSelectedLocation("all")}
          >
            Show all locations
          </button>
        </div>
      )}
    </div>
  );
}
