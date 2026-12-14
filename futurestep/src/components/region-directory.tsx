"use client";

import { ArrowUpRightIcon, ArrowRightIcon } from "@/components/icons";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useState } from "react";
import mbbsData from "@data/mbbs.json";
import bdsData from "@data/bds.json";
import engineeringData from "@data/engineering.json";

type CourseTab = "MBBS" | "BDS" | "Engineering";
type CollegeRecord = {
  id: string;
  name: string;
  city: string;
  state: string;
  category: string;
  counselling: string;
  type: string;
  region: string;
  zone?: string;
  photo?: string;
  logo?: string;
  info?: string[];
};
const categoryFilters = ["Government", "Private", "Deemed"];
const zoneOptions: Record<string, { value: string; label: string }[]> = {
  "tamil-nadu": [
    { value: "Chennai Zone", label: "Chennai" },
    { value: "Coimbatore Zone", label: "Coimbatore" },
    { value: "Salem\u2013Namakkal\u2013Erode Zone", label: "Salem\u2013Namakkal\u2013Erode" },
    { value: "Trichy Zone", label: "Trichy" },
  ],
  "karnataka-bengaluru": [{ value: "Bengaluru", label: "Bengaluru" }],
};

export function RegionDirectory({ regionSlug, regionName }: { regionSlug: string; regionName: string }) {
  const tabs: CourseTab[] = regionSlug === "tamil-nadu" ? ["MBBS", "BDS", "Engineering"] : regionSlug === "karnataka-bengaluru" ? ["MBBS", "Engineering"] : ["MBBS"];
  const [activeCourse, setActiveCourse] = useState<CourseTab>("MBBS");
  const [activeZone, setActiveZone] = useState(zoneOptions[regionSlug]?.[0]?.value ?? "");
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [counsellingBodies, setCounsellingBodies] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sourceRecords: CollegeRecord[] = activeCourse === "MBBS"
    ? (mbbsData.records as CollegeRecord[]).filter((college) => college.region === regionSlug)
    : activeCourse === "BDS"
      ? (bdsData.records as CollegeRecord[]).filter((college) => college.region === regionSlug)
      : (engineeringData.records as CollegeRecord[]).filter((college) => college.region === regionSlug);
  const visibleRecords = activeCourse === "Engineering" && activeZone
    ? sourceRecords.filter((college) => college.zone === activeZone)
    : sourceRecords;
  const availableBodies = [...new Set(sourceRecords.map((college) => college.counselling).filter(Boolean))].sort();
  const availableCities = [...new Set(sourceRecords.map((college) => college.city).filter(Boolean))].sort();
  const filteredRecords = visibleRecords.filter((college) => {
    const needle = search.trim().toLowerCase();
    const searchable = [college.name, college.city, college.state, college.category, college.counselling, college.type, college.zone ?? ""];
    const matchesSearch = !needle || searchable.some((value) => value.toLowerCase().includes(needle));
    const matchesCategory = categories.length === 0 || categories.includes(college.type);
    const matchesBody = counsellingBodies.length === 0 || counsellingBodies.includes(college.counselling);
    const matchesCity = cities.length === 0 || cities.includes(college.city);
    return matchesSearch && matchesCategory && matchesBody && matchesCity;
  });

  const enquire = (collegeName?: string) => window.dispatchEvent(new CustomEvent("futurestep-open-enquiry", { detail: { collegeName: collegeName ?? "" } }));
  const downloadList = () => {
    window.dispatchEvent(
      new CustomEvent("futurestep-open-enquiry", {
        detail: { collegeName: "", course: activeCourse, downloadPdf: true },
      }),
    );
  };

  const pendingMessage = activeCourse === "MBBS"
    ? `${mbbsData.sourceStatus}. Attach the source PDF to add the ${regionName} college records.`
    : activeCourse === "BDS"
      ? `${bdsData.sourceStatus}. BDS records are only listed for Tamil Nadu in the supplied brief.`
      : `${engineeringData.sourceStatus}. Engineering college names and zone assignments are pending.`;

  return <div className="region-directory" id="college-directory">
    <h2 className="partner-directory-heading">Future Step Global Edu Services <span>&#8212; Partner Colleges</span></h2>
    {activeCourse === "Engineering" && <p className="engineering-list-title">{regionSlug === "karnataka-bengaluru" ? <>Bengaluru <span>&#8211;</span> Engineering Colleges</> : <>{regionName} <span>&#8211;</span> {activeZone ? `${zoneOptions[regionSlug]?.find((zone) => zone.value === activeZone)?.label ?? activeZone} Zone` : "All Zones"} Engineering Colleges</>}</p>}
    <nav className="region-course-tabs" aria-label="Filter directory by course" role="tablist">{tabs.map((tab) => <button key={tab} id={`region-tab-${tab.toLowerCase()}`} role="tab" aria-controls="region-college-panel" aria-selected={activeCourse === tab} onClick={() => { setActiveCourse(tab); setSearch(""); }}>{tab}</button>)}</nav>
    <div id="region-college-panel" role="tabpanel" aria-labelledby={`region-tab-${activeCourse.toLowerCase()}`}>
      <div className="region-directory-toolbar">
        <div className="region-search-bar">
          <label className="region-search">
            <span className="eyebrow">Search colleges</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search college, city or counselling body..."
            />
          </label>
          {activeCourse === "Engineering" && (zoneOptions[regionSlug]?.length ?? 0) > 1 && (
            <label className="region-select">
              <span className="eyebrow">Zone</span>
              <select
                value={activeZone}
                onChange={(event) => setActiveZone(event.target.value)}
                aria-label="Filter by zone"
              >
                <option value="">All Zones</option>
                {(zoneOptions[regionSlug] ?? []).map((zone) => (
                  <option key={zone.value} value={zone.value}>
                    {zone.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="region-select">
            <span className="eyebrow">Category</span>
            <select
              value={categories.length === 1 ? categories[0] : ""}
              onChange={(event) => setCategories(event.target.value ? [event.target.value] : [])}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {categoryFilters.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="region-select">
            <span className="eyebrow">City</span>
            <select
              value={cities.length === 1 ? cities[0] : ""}
              onChange={(event) => setCities(event.target.value ? [event.target.value] : [])}
              aria-label="Filter by city"
            >
              <option value="">All Cities</option>
              {availableCities.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          {availableBodies.length > 0 && (
            <label className="region-select">
              <span className="eyebrow">Counselling</span>
              <select
                value={counsellingBodies.length === 1 ? counsellingBodies[0] : ""}
                onChange={(event) => setCounsellingBodies(event.target.value ? [event.target.value] : [])}
                aria-label="Filter by counselling body"
              >
                <option value="">All Bodies</option>
                {availableBodies.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div className="region-toolbar-meta">
          <p className="directory-result-count"><strong>{filteredRecords.length}</strong> results</p>
          {(categories.length > 0 || counsellingBodies.length > 0 || cities.length > 0 || search) && (
            <button type="button" className="clear-filters" onClick={() => { setSearch(""); setCategories([]); setCounsellingBodies([]); setCities([]); }}>
              Reset
            </button>
          )}
          <button className="button button-secondary print-list" type="button" onClick={downloadList}>Download list (PDF) <span aria-hidden="true">&#8595;</span></button>
        </div>
      </div>
      <div className="region-directory-layout">
        <div className="directory-results">
          {sourceRecords.length === 0 ? <div className="directory-empty"><p>{pendingMessage}</p><button className="text-link" onClick={() => enquire()} type="button">Enquire about {activeCourse} <span aria-hidden="true"><ArrowRightIcon /></span></button></div> : filteredRecords.length === 0 ? <p className="directory-empty">No colleges match these filters.</p> : <div className="directory-table-wrap"><table className="directory-table"><thead><tr><th scope="col">No.</th><th scope="col">College name</th><th scope="col">City</th><th scope="col">Category</th><th scope="col">Counselling body</th><th scope="col"><span className="visually-hidden">Actions</span></th></tr></thead><tbody>{filteredRecords.map((college, index) => {
            const isExpanded = expandedId === college.id;
            const photoSrc = college.photo ?? "/images/campus-placeholder.webp";
            const infoLines = college.info ?? [];
            return <Fragment key={college.id}>
              <tr>
                <td data-label="No.">{String(index + 1).padStart(2, "0")}</td>
                <td data-label="College name" className="college-name-cell">
                  <div className="college-row-summary">
                    <Image src={photoSrc} alt={`${college.name} campus`} width={64} height={44} unoptimized loading="lazy" className="college-row-thumb" />
                    <div>
                      <Link href={`/colleges/${college.id}`} className="college-name-trigger">
                        {college.name}
                      </Link>
                      <button type="button" className="college-info-toggle" onClick={() => setExpandedId(isExpanded ? null : college.id)} aria-expanded={isExpanded}>
                        {isExpanded ? "Hide info" : "Quick preview"}
                      </button>
                    </div>
                  </div>
                </td>
                <td data-label="City">{college.city}</td>
                <td data-label="Category"><span>{college.category}</span><small>{college.type}</small></td>
                <td data-label="Counselling body">{college.counselling}</td>
                <td data-label="Enquire"><button className="text-link" type="button" onClick={() => enquire(college.name)}>Enquire <span aria-hidden="true"><ArrowRightIcon /></span></button></td>
              </tr>
              {isExpanded && <tr className="college-detail-row">
                <td colSpan={6}>
                  <div className="college-detail-card">
                    <div className="college-detail-media">
                      <Image src={photoSrc} alt={`${college.name} campus view`} width={400} height={260} unoptimized className="college-detail-photo" />
                      {college.logo && <div className="college-detail-logo"><Image src={college.logo} alt={`${college.name} logo`} width={96} height={42} unoptimized /></div>}
                    </div>
                    <div className="college-detail-body">
                      <p className="eyebrow">{college.category} · {college.city}, {college.state}</p>
                      <h3>{college.name}</h3>
                      {infoLines.length > 0 && <ul className="college-info-lines">{infoLines.map((line, i) => <li key={i}>{line}</li>)}</ul>}
                      <div className="college-detail-actions">
                        <button type="button" className="button button-primary" onClick={() => enquire(college.name)}>Enquire about this college <span aria-hidden="true"><ArrowUpRightIcon /></span></button>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>}
            </Fragment>;
          })}</tbody></table></div>}
        </div>
      </div>
    </div>
  </div>;
}
