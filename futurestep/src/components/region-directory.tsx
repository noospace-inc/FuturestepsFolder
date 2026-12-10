"use client";

import { ArrowUpRightIcon, ArrowRightIcon } from "@/components/icons";
import { useState } from "react";
import mbbsData from "@data/mbbs.json";
import bdsData from "@data/bds.json";
import engineeringData from "@data/engineering.json";

type CourseTab = "MBBS" | "BDS" | "Engineering";
type CollegeRecord = { id: string; name: string; city: string; state: string; category: string; counselling: string; type: string; region: string; zone?: string };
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
  const [shortlist, setShortlist] = useState<{ id: string; name: string }[]>([]);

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

  const toggle = (items: string[], setItems: (items: string[]) => void, value: string) => setItems(items.includes(value) ? items.filter((item) => item !== value) : [...items, value]);
  const enquire = (collegeName?: string) => window.dispatchEvent(new CustomEvent("futurestep-open-enquiry", { detail: { collegeName: collegeName ?? "" } }));
  const isShortlisted = (id: string) => shortlist.some((college) => college.id === id);
  const toggleShortlist = (college: CollegeRecord) => setShortlist((current) => {
    if (current.some((item) => item.id === college.id)) return current.filter((item) => item.id !== college.id);
    if (current.length >= 5) return current;
    return [...current, { id: college.id, name: college.name }];
  });
  const downloadList = () => {
    const cleanup = () => document.body.classList.remove("print-college-list");
    document.body.classList.add("print-college-list");
    window.addEventListener("afterprint", cleanup, { once: true });
    window.print();
  };

  const pendingMessage = activeCourse === "MBBS"
    ? `${mbbsData.sourceStatus}. Attach the source PDF to add the ${regionName} college records.`
    : activeCourse === "BDS"
      ? `${bdsData.sourceStatus}. BDS records are only listed for Tamil Nadu in the supplied brief.`
      : `${engineeringData.sourceStatus}. Engineering college names and zone assignments are pending.`;

  return <div className="region-directory" id="college-directory">
    <h2 className="partner-directory-heading">Future Step Global Edu Services <span>&#8212; Partner Colleges</span></h2>
    {activeCourse === "Engineering" && <p className="engineering-list-title">{regionSlug === "karnataka-bengaluru" ? <>Bengaluru <span>&#8211;</span> Engineering Colleges</> : <>{regionName} <span>&#8211;</span> {zoneOptions[regionSlug]?.find((zone) => zone.value === activeZone)?.label} Zone Engineering Colleges</>}</p>}
    <nav className="region-course-tabs" aria-label="Filter directory by course" role="tablist">{tabs.map((tab) => <button key={tab} id={`region-tab-${tab.toLowerCase()}`} role="tab" aria-controls="region-college-panel" aria-selected={activeCourse === tab} onClick={() => { setActiveCourse(tab); setSearch(""); }}>{tab}</button>)}</nav>
    <div id="region-college-panel" role="tabpanel" aria-labelledby={`region-tab-${activeCourse.toLowerCase()}`}>
      {activeCourse === "Engineering" && <nav className="engineering-zone-tabs" aria-label="Filter engineering colleges by zone" role="tablist">{(zoneOptions[regionSlug] ?? []).map((zone) => <button key={zone.value} id={`zone-${zone.value.toLowerCase().replace(/[^a-z]+/g, "-")}`} role="tab" aria-selected={activeZone === zone.value} onClick={() => setActiveZone(zone.value)}>{zone.label}</button>)}</nav>}
      <div className="region-directory-toolbar"><label className="region-search"><span className="eyebrow">Search colleges</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="College, city or counselling body" /></label><p className="directory-result-count"><strong>{filteredRecords.length}</strong> results</p><button className="button button-secondary print-list" type="button" onClick={downloadList}>Download list (PDF) <span aria-hidden="true">&#8595;</span></button></div>
      <div className="region-directory-layout">
        <aside className="directory-filters" aria-label="Filter colleges">
          <p className="eyebrow">Filter by</p>
          <fieldset><legend>Category</legend>{categoryFilters.map((item) => <label key={item}><input type="checkbox" checked={categories.includes(item)} onChange={() => toggle(categories, setCategories, item)} /><span>{item}</span></label>)}</fieldset>
          <fieldset><legend>Counselling body</legend>{availableBodies.length ? availableBodies.map((item) => <label key={item}><input type="checkbox" checked={counsellingBodies.includes(item)} onChange={() => toggle(counsellingBodies, setCounsellingBodies, item)} /><span>{item}</span></label>) : <p className="filter-pending">Options appear when approved college records are loaded.</p>}</fieldset>
          <fieldset><legend>City</legend>{availableCities.length ? availableCities.map((item) => <label key={item}><input type="checkbox" checked={cities.includes(item)} onChange={() => toggle(cities, setCities, item)} /><span>{item}</span></label>) : <p className="filter-pending">City filters are pending college records.</p>}</fieldset>
          {(categories.length > 0 || counsellingBodies.length > 0 || cities.length > 0 || search) && <button type="button" className="clear-filters" onClick={() => { setSearch(""); setCategories([]); setCounsellingBodies([]); setCities([]); }}>Clear filters</button>}
        </aside>
        <div className="directory-results">
          {sourceRecords.length === 0 ? <div className="directory-empty"><p>{pendingMessage}</p><button className="text-link" onClick={() => enquire()} type="button">Enquire about {activeCourse} <span aria-hidden="true"><ArrowRightIcon /></span></button></div> : filteredRecords.length === 0 ? <p className="directory-empty">No colleges match these filters.</p> : <div className="directory-table-wrap"><table className="directory-table"><thead><tr><th className="shortlist-column" scope="col">Shortlist</th><th scope="col">No.</th><th scope="col">College name</th><th scope="col">City</th><th scope="col">Category</th><th scope="col">Counselling body</th><th scope="col"><span className="visually-hidden">Enquiry</span></th></tr></thead><tbody>{filteredRecords.map((college, index) => <tr key={college.id}><td className="shortlist-column" data-label="Shortlist"><input type="checkbox" aria-label={`Add ${college.name} to shortlist`} checked={isShortlisted(college.id)} disabled={!isShortlisted(college.id) && shortlist.length >= 5} onChange={() => toggleShortlist(college)} /></td><td data-label="No.">{String(index + 1).padStart(2, "0")}</td><td data-label="College name" className="college-name-cell">{college.name}</td><td data-label="City">{college.city}</td><td data-label="Category"><span>{college.category}</span><small>{college.type}</small></td><td data-label="Counselling body">{college.counselling}</td><td data-label="Enquire"><button className="text-link" type="button" onClick={() => enquire(college.name)}>Enquire <span aria-hidden="true"><ArrowRightIcon /></span></button></td></tr>)}</tbody></table></div>}
        </div>
      </div>
    </div>
    {shortlist.length > 0 && <div className="shortlist-bar"><span><strong>{shortlist.length}</strong> selected</span><button onClick={() => enquire(shortlist.map((college) => college.name).join("; "))}>Send my shortlist <span aria-hidden="true"><ArrowUpRightIcon /></span></button><button className="shortlist-clear" onClick={() => setShortlist([])}>Clear</button></div>}
  </div>;
}
