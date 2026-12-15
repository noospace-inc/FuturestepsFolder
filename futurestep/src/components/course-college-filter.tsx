"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";

export type CourseCollegeItem = {
  id?: string;
  name: string;
  city?: string;
  state?: string;
  type?: string;
  category?: string;
  counselling?: string;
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

export function CourseCollegeFilter({
  colleges,
  heading,
  defaultCounselling,
}: {
  colleges: CourseCollegeItem[];
  heading: string;
  defaultCounselling?: string;
}) {
  const [query, setQuery] = useState("");
  const [selectedProgramme, setSelectedProgramme] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const programmeOptions = useMemo(() => {
    const set = new Set<string>();
    colleges.forEach((c) => c.programmes?.forEach((p) => set.add(p)));
    return Array.from(set);
  }, [colleges]);

  const locationOptions = useMemo(() => {
    const set = new Set<string>();
    colleges.forEach((c) => {
      if (c.city) set.add(c.city);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [colleges]);

  const typeOptions = useMemo(() => {
    const set = new Set<string>();
    colleges.forEach((c) => {
      if (c.type) set.add(c.type);
    });
    return Array.from(set);
  }, [colleges]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return colleges.filter((c) => {
      if (selectedProgramme !== "all" && !(c.programmes ?? []).includes(selectedProgramme)) {
        return false;
      }
      if (selectedLocation !== "all" && c.city !== selectedLocation) {
        return false;
      }
      if (selectedType !== "all" && c.type !== selectedType) {
        return false;
      }
      if (!q) return true;
      const hay = [c.name, c.city, c.state, c.type, c.category, c.counselling, ...(c.programmes ?? []), c.note]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [colleges, query, selectedProgramme, selectedLocation, selectedType]);

  const enquire = (collegeName = "") => {
    window.dispatchEvent(new CustomEvent("futurestep-open-enquiry", { detail: { collegeName } }));
  };

  return (
    <div className="programme-colleges">
      <div className="course-college-toolbar">
        <p className="programme-colleges-heading">{heading}</p>
        <span className="course-college-count">
          Showing {filtered.length} of {colleges.length} colleges
        </span>
      </div>

      <div className="course-college-filters">
        <input
          type="search"
          className="course-filter-input"
          placeholder="Search college, city, or course..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search colleges"
        />

        {programmeOptions.length > 0 && (
          <select
            className="course-filter-select"
            value={selectedProgramme}
            onChange={(e) => setSelectedProgramme(e.target.value)}
            aria-label="Filter by course or sub-programme"
          >
            <option value="all">All Courses / Sub-programmes</option>
            {programmeOptions.map((prog) => (
              <option key={prog} value={prog}>
                {prog}
              </option>
            ))}
          </select>
        )}

        {locationOptions.length > 1 && (
          <select
            className="course-filter-select"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            aria-label="Filter by location"
          >
            <option value="all">All Locations</option>
            {locationOptions.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        )}

        {typeOptions.length > 1 && (
          <select
            className="course-filter-select"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            aria-label="Filter by institution type"
          >
            <option value="all">All Institution Types</option>
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        )}
      </div>

      {filtered.length ? (
        <div className="directory-table-wrap" style={{ marginTop: "18px" }}>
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
              {filtered.map((college, index) => {
                const rowKey = college.id ?? `${college.name}-${index}`;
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
                              {college.programmes?.length ? (
                                <div className="college-detail-programmes" aria-label="Courses offered">
                                  {college.programmes.map((prog) => (
                                    <span className="college-detail-prog-pill" key={prog}>
                                      {prog}
                                    </span>
                                  ))}
                                </div>
                              ) : null}
                              {infoLines.length > 0 ? (
                                <ul className="college-info-lines">
                                  {infoLines.map((line, i) => (
                                    <li key={i}>{line}</li>
                                  ))}
                                </ul>
                              ) : college.note ? (
                                <p className="college-detail-note">{college.note}</p>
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
      ) : (
        <div className="college-data-pending">
          <p>No colleges match the selected filter. Try clearing the search or choosing another course.</p>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setQuery("");
              setSelectedProgramme("all");
              setSelectedLocation("all");
              setSelectedType("all");
            }}
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
