"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AdminSkeleton } from "@frontend/components/skeletons";
import type {
  AdminBlogPost,
  AdminCollegeBucket,
  AdminCollegeItem,
  AdminCourse,
  AdminLead,
  AdminSiteSettings,
  BranchItem,
  HomeBannerSlide,
  LeadFollowup,
  LeadNote,
  LeadPriority,
} from "@backend/db/admin-store";
import type { AdminRole } from "@backend/auth/admin-auth";
import { DEFAULT_HOME_BANNERS } from "@shared/data/banners";
import "./admin.css";

type AdminTab =
  | "dashboard"
  | "leads"
  | "colleges"
  | "courses"
  | "media"
  | "video"
  | "banners"
  | "branches"
  | "settings";

type OverviewPayload = {
  id: string;
  username: string;
  name: string;
  role: AdminRole;
  enquiries: AdminLead[];
  partners: AdminLead[];
  colleges: Record<string, AdminCollegeBucket>;
  courses: AdminCourse[];
  blogPosts: AdminBlogPost[];
  settings: AdminSiteSettings | null;
};

type AnalyticsPayload = {
  kpis: {
    newToday: number;
    newWeek: number;
    newMonth: number;
    totalLeads: number;
    enrolledLeads: number;
    conversionRate: number;
    overdueFollowups: number;
    activeColleges: number;
  };
  leadsPerDay: { day: string; count: number }[];
  leadsByCourse: { label: string; count: number }[];
  leadsBySource: { label: string; count: number }[];
  statusFunnel: { status: string; count: number }[];
  counsellorPerformance: { id: string; name: string; total: number; enrolled: number }[];
};

type MediaAsset = {
  id: string;
  key: string;
  url: string;
  filename: string;
  content_type: string;
  size: number;
  created_at: string;
};

const PIPELINE_STATUSES = [
  "New",
  "Contacted",
  "Counselling",
  "Shortlisted",
  "Applied",
  "Enrolled",
  "Closed",
  "Lost",
] as const;

const PRIORITIES: LeadPriority[] = ["Low", "Medium", "High", "Urgent"];

function getCsrfToken(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/(?:^|;\s*)fs_admin_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

async function adminFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const method = (init.method || "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    const csrf = getCsrfToken();
    if (csrf) headers.set("x-csrf-token", csrf);
  }
  return fetch(input, { ...init, headers });
}

function downloadFile(filename: string, content: string, mime = "application/json") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
}

function parseCsvText(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const splitLine = (line: string) => {
    const out: string[] = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else {
          inQ = !inQ;
        }
      } else if (ch === "," && !inQ) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };
  const headers = splitLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = splitLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = vals[idx] ?? "";
    });
    return obj;
  });
}

export function AdminDashboard({ initialAuthenticated }: { initialAuthenticated: boolean }) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [loading, setLoading] = useState(initialAuthenticated);
  const [loginError, setLoginError] = useState("");
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "err" } | null>(null);
  const [confirmState, setConfirmState] = useState<{ message: string; onConfirm: () => Promise<void> } | null>(null);

  // Analytics
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const dateFrom = "";
  const dateTo = "";

  // Global Search
  const [globalQuery, setGlobalQuery] = useState("");
  const [globalResults, setGlobalResults] = useState<{
    leads: Array<{ id: string; name: string; phone: string; course: string; status: string }>;
    colleges: Array<{ id: string; course_slug: string; name: string; city: string }>;
    blogPosts: Array<{ slug: string; title: string; category: string }>;
  } | null>(null);

  // CRM Leads
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [leadsTotal, setLeadsTotal] = useState(0);
  const [leadPage, setLeadPage] = useState(1);
  const [leadTypeFilter, setLeadTypeFilter] = useState("all");
  const leadStatusFilter = "All";
  const leadPriorityFilter = "All";
  const leadCourseFilter = "All";
  const leadCounsellorFilter = "All";
  const [leadSort, setLeadSort] = useState<"created_desc" | "created_asc">("created_desc");
  const [leadQuery, setLeadQuery] = useState("");
  const [counsellors, setCounsellors] = useState<{ id: string; username: string; name: string }[]>([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [activeLead, setActiveLead] = useState<AdminLead | null>(null);
  const [leadNotes, setLeadNotes] = useState<LeadNote[]>([]);
  const [leadFollowups, setLeadFollowups] = useState<LeadFollowup[]>([]);
  const [showAddLead, setShowAddLead] = useState(false);
  const [showCsvImport, setShowCsvImport] = useState(false);
  const [csvPreviewRows, setCsvPreviewRows] = useState<Record<string, string>[]>([]);
  const [csvImportResult, setCsvImportResult] = useState<{ imported: number; errors: string[] } | null>(null);
  const [lostModal, setLostModal] = useState<{ id: string; reason: string } | null>(null);

  // Colleges paginated
  const [collegeBucketKey, setCollegeBucketKey] = useState("medical");
  const [collegeQuery, setCollegeQuery] = useState("");
  const [collegeSector, setCollegeSector] = useState("All");
  const [collegePage, setCollegePage] = useState(1);
  const [collegeItems, setCollegeItems] = useState<(AdminCollegeItem & { bucketKey: string; numericId?: number })[]>([]);
  const [collegeTotal, setCollegeTotal] = useState(0);
  const [showAddCollege, setShowAddCollege] = useState(false);
  const [editingCollege, setEditingCollege] = useState<(AdminCollegeItem & { bucketKey: string; numericId?: number }) | null>(null);
  const [collegeBucketDraft, setCollegeBucketDraft] = useState("engineering");
  const [collegeProgsDraft, setCollegeProgsDraft] = useState("");
  const [feePdfDraft, setFeePdfDraft] = useState("");
  const [feePdfUploading, setFeePdfUploading] = useState(false);

  // Courses, Blog, Media, Users, Audit, Settings
  const [editingCourse, setEditingCourse] = useState<AdminCourse | null>(null);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [allocCourse, setAllocCourse] = useState<AdminCourse | null>(null);
  const [allocColleges, setAllocColleges] = useState<Array<{ id: string; name: string; city: string; state: string; sector: string; course_slug: string }>>([]);
  const [allocPrimaryIds, setAllocPrimaryIds] = useState<string[]>([]);
  const [allocSelectedIds, setAllocSelectedIds] = useState<string[]>([]);
  const [allocSearch, setAllocSearch] = useState("");
  const [allocFilter, setAllocFilter] = useState<"all" | "assigned" | "unassigned">("all");
  const [allocSaving, setAllocSaving] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [logoDraft, setLogoDraft] = useState("/images/Logo copy.png");
  const [emblemDraft, setEmblemDraft] = useState("/images/logo-emblem.png");
  const [videoDraft, setVideoDraft] = useState("/images/StoryExport.mp4");
  const [videoUploading, setVideoUploading] = useState(false);
  const [bannersDraft, setBannersDraft] = useState<HomeBannerSlide[]>([]);
  const [bannersSaving, setBannersSaving] = useState(false);
  const [branchesDraft, setBranchesDraft] = useState<BranchItem[]>([]);
  const [branchesSaveStatus, setBranchesSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const branchesSaveTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string, kind: "ok" | "err" = "ok") => {
    setToast({ msg, kind });
    window.setTimeout(() => setToast(null), 3000);
  }, []);

  const persistBranches = useCallback(async (nextList: BranchItem[]) => {
    setBranchesSaveStatus("saving");
    const valid = nextList
      .map((b) => ({
        id: b.id,
        city: b.city.trim(),
        label: (b.label || "Branch").trim(),
        address: b.address.trim(),
        phone: (b.phone || "").trim(),
      }))
      .filter((b) => b.city && b.address);
    const skipped = nextList.length - valid.length;
    try {
      const res = await adminFetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ branches: valid }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string; settings?: AdminSiteSettings };
      if (res.ok) {
        const saved = Array.isArray(j.settings?.branches) ? j.settings!.branches! : valid;
        setData((prev) =>
          prev && prev.settings ? { ...prev, settings: { ...prev.settings, branches: saved } } : prev,
        );
        setBranchesSaveStatus("saved");
        if (skipped > 0) {
          notify(`${skipped} incomplete branch(es) skipped — fill both City and Address to publish.`, "err");
        }
      } else {
        setBranchesSaveStatus("error");
        notify(j.error || "Failed to save branches", "err");
      }
    } catch {
      setBranchesSaveStatus("error");
      notify("Network error while saving branches", "err");
    }
  }, [notify]);

  const scheduleBranchesSave = useCallback(
    (nextList: BranchItem[], immediate = false) => {
      if (branchesSaveTimerRef.current) {
        window.clearTimeout(branchesSaveTimerRef.current);
      }
      if (immediate) {
        void persistBranches(nextList);
        return;
      }
      setBranchesSaveStatus("saving");
      branchesSaveTimerRef.current = window.setTimeout(() => {
        void persistBranches(nextList);
      }, 600);
    },
    [persistBranches],
  );
  const [abroadCommonPdfDraft, setAbroadCommonPdfDraft] = useState("");
  const [courseFeePdfsDraft, setCourseFeePdfsDraft] = useState<Record<string, string>>({});
  const [editingCoursePdfDraft, setEditingCoursePdfDraft] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setData(null);
        return;
      }
      if (!res.ok) throw new Error("Failed");
      const json = (await res.json()) as OverviewPayload;
      setData(json);
      if (json.settings) {
        setLogoDraft(json.settings.logoUrl || "/images/Logo copy.png");
        setEmblemDraft(json.settings.emblemUrl || "/images/logo-emblem.png");
        setVideoDraft(json.settings.aboutVideoUrl || "/images/StoryExport.mp4");
        setBannersDraft(
          Array.isArray(json.settings.homeBanners)
            ? json.settings.homeBanners
            : DEFAULT_HOME_BANNERS,
        );
        setAbroadCommonPdfDraft(json.settings.abroadCommonFeePdfUrl || "");
        setCourseFeePdfsDraft(json.settings.courseFeePdfs || {});
        setBranchesDraft(Array.isArray(json.settings.branches) ? json.settings.branches : []);
      }
      if (json.role === "content_editor" && activeTab === "leads") {
        setActiveTab("colleges");
      }
      setAuthenticated(true);
    } catch {
      notify("Could not load admin data.", "err");
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  const loadAnalytics = useCallback(async () => {
    const qs = new URLSearchParams();
    if (dateFrom) qs.set("from", dateFrom);
    if (dateTo) qs.set("to", dateTo);
    const res = await adminFetch(`/api/admin/analytics?${qs.toString()}`, { cache: "no-store" });
    if (res.ok) setAnalytics((await res.json()) as AnalyticsPayload);
  }, [dateFrom, dateTo]);

  const loadLeads = useCallback(async () => {
    const qs = new URLSearchParams({
      type: leadTypeFilter,
      status: leadStatusFilter,
      priority: leadPriorityFilter,
      course: leadCourseFilter,
      counsellor: leadCounsellorFilter,
      sort: leadSort,
      page: String(leadPage),
      pageSize: "25",
    });
    if (leadQuery.trim()) qs.set("q", leadQuery.trim());
    const res = await adminFetch(`/api/admin/leads?${qs.toString()}`, { cache: "no-store" });
    if (res.ok) {
      const j = (await res.json()) as {
        items: AdminLead[];
        total: number;
        counsellors: { id: string; username: string; name: string }[];
      };
      setLeads(j.items);
      setLeadsTotal(j.total);
      setCounsellors(j.counsellors);
    }
  }, [
    leadTypeFilter,
    leadStatusFilter,
    leadPriorityFilter,
    leadCourseFilter,
    leadCounsellorFilter,
    leadSort,
    leadPage,
    leadQuery,
  ]);

  const loadColleges = useCallback(async () => {
    const qs = new URLSearchParams({
      bucketKey: collegeBucketKey,
      sector: collegeSector,
      page: String(collegePage),
      pageSize: "25",
    });
    if (collegeQuery.trim()) qs.set("q", collegeQuery.trim());
    const res = await adminFetch(`/api/admin/colleges?${qs.toString()}`, { cache: "no-store" });
    if (res.ok) {
      const j = (await res.json()) as { items: (AdminCollegeItem & { bucketKey: string })[]; total: number };
      setCollegeItems(j.items);
      setCollegeTotal(j.total);
    }
  }, [collegeBucketKey, collegeSector, collegePage, collegeQuery]);

  const loadMedia = useCallback(async () => {
    const res = await adminFetch("/api/admin/media", { cache: "no-store" });
    if (res.ok) {
      const j = (await res.json()) as { items: MediaAsset[] };
      setMediaAssets(j.items);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    void loadOverview();
  }, [authenticated, loadOverview]);

  useEffect(() => {
    if (!authenticated || !data) return;
    void loadAnalytics();
  }, [authenticated, data, loadAnalytics]);

  useEffect(() => {
    if (!authenticated || !data || data.role === "content_editor") return;
    if (activeTab === "leads") void loadLeads();
  }, [authenticated, data, activeTab, loadLeads]);

  useEffect(() => {
    if (!authenticated || !data || data.role === "counsellor") return;
    if (activeTab === "colleges") void loadColleges();
    if (activeTab === "media") void loadMedia();
  }, [authenticated, data, activeTab, loadColleges, loadMedia]);

  // Global search debounce
  useEffect(() => {
    if (globalQuery.trim().length < 2) {
      setGlobalResults(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      const res = await adminFetch(`/api/admin/search?q=${encodeURIComponent(globalQuery.trim())}`);
      if (res.ok) setGlobalResults(await res.json());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [globalQuery]);

  async function updateLeadField(id: string, patch: Record<string, unknown>) {
    const res = await adminFetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      await loadLeads();
      await loadAnalytics();
      if (activeLead?.id === id) {
        setActiveLead((prev) => (prev ? { ...prev, ...patch } : prev));
        const nRes = await adminFetch(`/api/admin/leads/notes?leadId=${encodeURIComponent(id)}`);
        if (nRes.ok) setLeadNotes(((await nRes.json()) as { items: LeadNote[] }).items);
      }
      notify("Lead updated");
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      notify(err.error || "Update failed", "err");
    }
  }

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoginError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setLoginError(json.error || "Sign in failed.");
      return;
    }
    setAuthenticated(true);
  }

  async function handleLogout() {
    await adminFetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setData(null);
  }

  const totalCollegesCount = useMemo(
    () => (data ? Object.values(data.colleges).reduce((acc, b) => acc + b.colleges.length, 0) : 0),
    [data],
  );

  if (!authenticated) {
    return (
      <div className="admin-login-wrap">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <div className="admin-login-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo-emblem.png" alt="Future Step logo" />
            <div>
              <h1>Future Step Admin</h1>
              <p>Admissions, CRM &amp; Content Portal</p>
            </div>
          </div>

          {loginError && <p className="admin-error" role="alert">{loginError}</p>}

          <div className="admin-field">
            <label htmlFor="admin-user">Username</label>
            <input id="admin-user" name="username" required autoComplete="username" />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-pass">Password</label>
            <input id="admin-pass" name="password" type="password" required autoComplete="current-password" />
          </div>

          <button type="submit" className="admin-btn admin-btn-primary" style={{ width: "100%", padding: "11px 16px" }}>
            Sign in to Admin Panel
          </button>
        </form>
      </div>
    );
  }

  if (loading && !data) return <AdminSkeleton />;
  if (!data) return null;

  const canLeads = data.role === "super_admin" || data.role === "counsellor";
  const canContent = data.role === "super_admin" || data.role === "content_editor";
  const isSuper = data.role === "super_admin";

  const tabTitles: Record<AdminTab, string> = {
    dashboard: "Dashboard & Analytics",
    leads: "Leads",
    colleges: "Colleges Directory",
    courses: "Courses & Sub-programmes",
    media: "Media Library (R2)",
    video: "About Video",
    banners: "Home Rotating Banners",
    branches: "Branches",
    settings: "Site & Contact Settings",
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${mobileNavOpen ? "" : " is-collapsed"}`} aria-label="Sidebar">
        <div>
          <div className="admin-sidebar-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={data.settings?.emblemUrl || "/images/logo-emblem.png"} alt="Future Step" />
            <div>
              <strong>Future Step Admin</strong>
            </div>
          </div>

          <nav className="admin-nav" aria-label="Admin sections">
            <button type="button" className={activeTab === "dashboard" ? "is-active" : ""} onClick={() => { setActiveTab("dashboard"); setMobileNavOpen(false); }}>
              <span>Dashboard</span>
            </button>
            {canLeads && (
              <button type="button" className={activeTab === "leads" ? "is-active" : ""} onClick={() => { setActiveTab("leads"); setMobileNavOpen(false); }}>
                <span>Leads</span>
                <span className="admin-nav-badge">{analytics?.kpis.totalLeads ?? data.enquiries.length + data.partners.length}</span>
              </button>
            )}
            {canContent && (
              <>
                <button type="button" className={activeTab === "colleges" ? "is-active" : ""} onClick={() => { setActiveTab("colleges"); setMobileNavOpen(false); }}>
                  <span>Colleges</span>
                  <span className="admin-nav-badge">{totalCollegesCount}</span>
                </button>
                <button type="button" className={activeTab === "courses" ? "is-active" : ""} onClick={() => { setActiveTab("courses"); setMobileNavOpen(false); }}>
                  <span>Courses</span>
                  <span className="admin-nav-badge">{data.courses.length}</span>
                </button>
                <button type="button" className={activeTab === "media" ? "is-active" : ""} onClick={() => { setActiveTab("media"); setMobileNavOpen(false); }}>
                  <span>Media Library</span>
                </button>
              </>
            )}
            {isSuper && (
              <>
                <button type="button" className={activeTab === "video" ? "is-active" : ""} onClick={() => { setActiveTab("video"); setMobileNavOpen(false); }}>
                  <span>Video</span>
                </button>
                <button type="button" className={activeTab === "banners" ? "is-active" : ""} onClick={() => { setActiveTab("banners"); setMobileNavOpen(false); }}>
                  <span>Banners</span>
                  <span className="admin-nav-badge">{bannersDraft.length}</span>
                </button>
                <button type="button" className={activeTab === "branches" ? "is-active" : ""} onClick={() => { setActiveTab("branches"); setMobileNavOpen(false); }}>
                  <span>Branches</span>
                  <span className="admin-nav-badge">{branchesDraft.length}</span>
                </button>
                <button type="button" className={activeTab === "settings" ? "is-active" : ""} onClick={() => { setActiveTab("settings"); setMobileNavOpen(false); }}>
                  <span>Site Settings</span>
                </button>
              </>
            )}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <button type="button" className="admin-btn" onClick={() => setShowChangePassword(true)}>
            Change Password
          </button>
          <Link href="/" target="_blank" className="admin-sidebar-link">
            View Live Website
          </Link>
          <button type="button" className="admin-logout-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className="admin-btn admin-mobile-toggle"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle sidebar menu"
            >
              Menu
            </button>
            <h2>{tabTitles[activeTab]}</h2>
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-global-search">
              <input
                type="search"
                aria-label="Global admin search"
                placeholder="Search leads, colleges, blog…"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
              />
              {globalResults && (
                <div className="admin-search-dropdown" role="listbox">
                  {globalResults.leads.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        setActiveTab("leads");
                        setLeadQuery(l.phone || l.name);
                        setGlobalQuery("");
                      }}
                    >
                      <strong>Lead:</strong> {l.name} · {l.phone} ({l.status})
                    </button>
                  ))}
                  {globalResults.colleges.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setActiveTab("colleges");
                        setCollegeBucketKey(c.course_slug);
                        setCollegeQuery(c.name);
                        setGlobalQuery("");
                      }}
                    >
                      <strong>College:</strong> {c.name} ({c.city})
                    </button>
                  ))}
                  {!globalResults.leads.length && !globalResults.colleges.length && (
                    <div style={{ padding: 10, fontSize: 12, color: "#64748b" }}>No matches found.</div>
                  )}
                </div>
              )}
            </div>

            {isSuper && (
              <button
                type="button"
                className="admin-btn"
                onClick={async () => {
                  const res = await adminFetch("/api/admin/backup");
                  if (res.ok) {
                    const text = await res.text();
                    downloadFile(`futurestep-backup-${new Date().toISOString().slice(0, 10)}.json`, text);
                    notify("Full backup downloaded");
                  }
                }}
              >
                Download Backup (JSON)
              </button>
            )}
            <button type="button" className="admin-btn" onClick={() => void loadOverview()}>
              Refresh
            </button>
          </div>
        </header>

        <div className="admin-content">
          {/* ==================== DASHBOARD & ANALYTICS ==================== */}
          {activeTab === "dashboard" && (
            <>
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <span>New Leads (Today)</span>
                  <strong>{analytics ? analytics.kpis.newToday : "—"}</strong>
                  <small>Submitted today</small>
                </div>
                <div className="admin-kpi-card">
                  <span>New Leads (This Week)</span>
                  <strong>{analytics ? analytics.kpis.newWeek : "—"}</strong>
                  <small>Last 7 days</small>
                </div>
                <div className="admin-kpi-card">
                  <span>New Leads (This Month)</span>
                  <strong>{analytics ? analytics.kpis.newMonth : "—"}</strong>
                  <small>{analytics?.kpis.totalLeads ?? 0} total leads</small>
                </div>
                <div className="admin-kpi-card">
                  <span>Active Colleges</span>
                  <strong>{analytics?.kpis.activeColleges ?? totalCollegesCount}</strong>
                  <small>{data.courses.length} course categories</small>
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <h3>Leads Per Day (Last 30 Days)</h3>
                  </div>
                  {(() => {
                    const pts = analytics?.leadsPerDay ?? [];
                    if (!pts.length) return <p style={{ color: "#64748b", fontSize: 13 }}>No leads recorded in this period yet.</p>;
                    const max = Math.max(1, ...pts.map((p) => p.count));
                    const w = Math.max(420, pts.length * 26 + 40);
                    const h = 180;
                    return (
                      <div className="admin-chart-scroll">
                        <svg viewBox={`0 0 ${w} ${h}`} className="admin-svg-chart" role="img" aria-label="Leads per day chart">
                          {pts.map((p, idx) => {
                            const barH = Math.max(4, (p.count / max) * 120);
                            const x = 24 + idx * 26;
                            const y = 140 - barH;
                            return (
                              <g key={p.day}>
                                <title>{`${p.day}: ${p.count} leads`}</title>
                                <rect x={x} y={y} width={16} height={barH} rx={4} fill="#1E6FD9" />
                                <text x={x + 8} y={y - 4} textAnchor="middle" fontSize="9" fill="#0b1f4b">{p.count}</text>
                                <text x={x + 8} y={156} textAnchor="middle" fontSize="8" fill="#64748b">{p.day.slice(5)}</text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    );
                  })()}
                </div>

                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <h3>Colleges by Category</h3>
                    <span className="admin-pill">{totalCollegesCount} total</span>
                  </div>
                  {(() => {
                    const entries = Object.entries(data.colleges);
                    const maxCount = Math.max(1, ...entries.map(([, b]) => b.colleges.length));
                    const chartH = 200;
                    const padTop = 20;
                    const padBottom = 64;
                    const barW = 20;
                    const gap = 14;
                    const chartW = Math.max(480, entries.length * (barW + gap) + 32);
                    const plotH = chartH - padTop - padBottom;
                    return (
                      <div className="admin-chart-scroll">
                        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="admin-svg-chart" role="img" aria-label="Colleges by category chart">
                          {entries.map(([key, bucket], i) => {
                            const count = bucket.colleges.length;
                            const h = Math.max(4, (count / maxCount) * plotH);
                            const x = 24 + i * (barW + gap);
                            const y = padTop + plotH - h;
                            return (
                              <g key={key}>
                                <rect x={x} y={y} width={barW} height={h} rx={5} fill="#38BDF8" />
                                <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0b1f4b">{count}</text>
                                <text x={x + barW / 2} y={padTop + plotH + 12} textAnchor="end" fontSize="9" fill="#475569" transform={`rotate(-35 ${x + barW / 2} ${padTop + plotH + 12})`}>
                                  {bucket.programme.slice(0, 12)}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="admin-panel">
                  <div className="admin-panel-head"><h3>Status Funnel &amp; Leads by Course</h3></div>
                  <div className="admin-bar-list">
                    {(analytics?.statusFunnel ?? []).map((s) => (
                      <div className="admin-bar-row" key={s.status}>
                        <span>{s.status}</span>
                        <div className="admin-bar-track">
                          <div className="admin-bar-fill" style={{ width: `${Math.min(100, Math.round((s.count / Math.max(1, analytics?.kpis.totalLeads ?? 1)) * 100))}%` }} />
                        </div>
                        <strong>{s.count}</strong>
                      </div>
                    ))}
                    <hr style={{ border: 0, borderTop: "1px solid #e2e8f0", margin: "8px 0" }} />
                    {(analytics?.leadsByCourse ?? []).map((c) => (
                      <div className="admin-bar-row" key={c.label}>
                        <span>{c.label}</span>
                        <div className="admin-bar-track">
                          <div className="admin-bar-fill" style={{ width: `${Math.min(100, Math.round((c.count / Math.max(1, analytics?.kpis.totalLeads ?? 1)) * 100))}%` }} />
                        </div>
                        <strong>{c.count}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-panel">
                  <div className="admin-panel-head"><h3>Leads by Source &amp; Counsellor Performance</h3></div>
                  <div className="admin-bar-list" style={{ marginBottom: 16 }}>
                    {(analytics?.leadsBySource ?? []).map((src) => (
                      <div className="admin-bar-row" key={src.label}>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{src.label}</span>
                        <div className="admin-bar-track">
                          <div className="admin-bar-fill" style={{ width: `${Math.min(100, Math.round((src.count / Math.max(1, analytics?.kpis.totalLeads ?? 1)) * 100))}%` }} />
                        </div>
                        <strong>{src.count}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr><th>Counsellor</th><th>Assigned</th><th>Enrolled</th></tr>
                      </thead>
                      <tbody>
                        {(analytics?.counsellorPerformance ?? []).map((cp) => (
                          <tr key={cp.id}>
                            <td><strong>{cp.name}</strong></td>
                            <td>{cp.total}</td>
                            <td>{cp.enrolled}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ==================== LEADS ==================== */}
          {activeTab === "leads" && canLeads && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Leads ({leadsTotal})</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {selectedLeadIds.length > 0 && (
                    <button
                      type="button"
                      className="admin-btn admin-btn-danger"
                      onClick={() =>
                        setConfirmState({
                          message: `Delete ${selectedLeadIds.length} selected leads permanently?`,
                          onConfirm: async () => {
                            await adminFetch("/api/admin/leads/bulk", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ ids: selectedLeadIds, action: "delete" }),
                            });
                            setSelectedLeadIds([]);
                            await loadLeads();
                            await loadOverview();
                            notify("Selected leads deleted");
                          },
                        })
                      }
                    >
                      Delete Selected ({selectedLeadIds.length})
                    </button>
                  )}
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary"
                    onClick={() => downloadFile("leads-export.csv", toCsv(leads as unknown as Record<string, unknown>[]), "text/csv")}
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="admin-toolbar">
                <input
                  type="search"
                  placeholder="Search name, phone, email, city, college…"
                  value={leadQuery}
                  onChange={(e) => { setLeadQuery(e.target.value); setLeadPage(1); }}
                />
                <select value={leadTypeFilter} onChange={(e) => { setLeadTypeFilter(e.target.value); setLeadPage(1); }}>
                  <option value="all">All Types</option>
                  <option value="student">Students</option>
                  <option value="partner">Partners</option>
                </select>
                <select value={leadSort} onChange={(e) => setLeadSort(e.target.value as "created_desc" | "created_asc")}>
                  <option value="created_desc">Newest First</option>
                  <option value="created_asc">Oldest First</option>
                </select>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>S.No</th>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>City</th>
                      <th>Course / College</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: "center", color: "#64748b", padding: 24 }}>
                          No leads found.
                        </td>
                      </tr>
                    ) : (
                      leads.map((item, idx) => (
                        <tr key={item.id}>
                          <td style={{ color: "#64748b", fontWeight: 600 }}>{(leadPage - 1) * 25 + idx + 1}</td>
                          <td><strong>{item.name}</strong></td>
                          <td>{item.phone}</td>
                          <td>{item.email || "—"}</td>
                          <td>{[item.city, item.state].filter(Boolean).join(", ") || "—"}</td>
                          <td>
                            <span className="admin-pill">{item.type}</span>{" "}
                            {item.course || item.partnerType || "General"}
                            {item.college && (
                              <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>{item.college}</div>
                            )}
                          </td>
                          <td style={{ whiteSpace: "nowrap", fontSize: 12, color: "#475569" }}>
                            {new Date(item.createdAt).toLocaleDateString()}
                          </td>
                          <td>
                            <div style={{ display: "flex", flexWrap: "nowrap", gap: 6 }}>
                              <button
                                type="button"
                                className="admin-btn"
                                title={item.status === "Contacted" ? "Marked (Contacted)" : "Mark as Contacted"}
                                aria-label="Mark as Contacted"
                                style={{
                                  padding: "6px 9px",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  ...(item.status === "Contacted"
                                    ? { background: "#dbeafe", borderColor: "#93c5fd", color: "#1e40af" }
                                    : {}),
                                }}
                                onClick={() => void updateLeadField(item.id, { status: "Contacted" })}
                              >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill={item.status === "Contacted" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                className="admin-btn"
                                title={item.status === "Counselling" ? "Waiting (Counselling)" : "Set to Wait"}
                                aria-label="Set to Wait"
                                style={{
                                  padding: "6px 9px",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  ...(item.status === "Counselling"
                                    ? { background: "#fef3c7", borderColor: "#fcd34d", color: "#92400e" }
                                    : {}),
                                }}
                                onClick={() => void updateLeadField(item.id, { status: "Counselling" })}
                              >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <circle cx="12" cy="12" r="10" />
                                  <polyline points="12 6 12 12 16 14" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                className="admin-btn"
                                title={item.status === "Enrolled" ? "Confirmed (Enrolled)" : "Confirm"}
                                aria-label="Confirm Lead"
                                style={{
                                  padding: "6px 9px",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  ...(item.status === "Enrolled"
                                    ? { background: "#dcfce7", borderColor: "#86efac", color: "#166534" }
                                    : {}),
                                }}
                                onClick={() => void updateLeadField(item.id, { status: "Enrolled" })}
                              >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                  <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                className="admin-btn admin-btn-danger"
                                title="Delete Lead"
                                aria-label={`Delete ${item.name}`}
                                style={{ padding: "6px 9px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                                onClick={() =>
                                  setConfirmState({
                                    message: `Delete lead "${item.name}" permanently?`,
                                    onConfirm: async () => {
                                      const res = await adminFetch(`/api/admin/leads?id=${encodeURIComponent(item.id)}`, {
                                        method: "DELETE",
                                      });
                                      if (res.ok) {
                                        await loadLeads();
                                        await loadOverview();
                                        notify("Lead deleted");
                                      } else {
                                        notify("Failed to delete lead", "err");
                                      }
                                    },
                                  })
                                }
                              >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                  <path d="M10 11v6" />
                                  <path d="M14 11v6" />
                                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
                <span style={{ fontSize: 12, color: "#64748b" }}>
                  Page {leadPage} of {Math.max(1, Math.ceil(leadsTotal / 25))}
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="admin-btn" disabled={leadPage <= 1} onClick={() => setLeadPage((p) => p - 1)}>Prev</button>
                  <button type="button" className="admin-btn" disabled={leadPage * 25 >= leadsTotal} onClick={() => setLeadPage((p) => p + 1)}>Next</button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== COLLEGES ==================== */}
          {activeTab === "colleges" && canContent && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Colleges Directory ({collegeTotal})</h3>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="admin-btn" onClick={() => downloadFile("colleges.json", JSON.stringify(data.colleges, null, 2))}>
                    Export JSON
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary"
                    onClick={() => {
                      setCollegeBucketDraft(collegeBucketKey === "all" ? (data.courses[0]?.slug || "engineering") : collegeBucketKey);
                      setCollegeProgsDraft("");
                      setFeePdfDraft("");
                      setShowAddCollege(true);
                    }}
                  >
                    + Add College
                  </button>
                </div>
              </div>

              <div className="admin-toolbar">
                <select value={collegeBucketKey} onChange={(e) => { setCollegeBucketKey(e.target.value); setCollegePage(1); }}>
                  <option value="all">All Courses</option>
                  {Object.entries(data.colleges).map(([key, bucket]) => (
                    <option key={key} value={key}>{bucket.programme} ({bucket.colleges.length})</option>
                  ))}
                </select>
                <select value={collegeSector} onChange={(e) => { setCollegeSector(e.target.value); setCollegePage(1); }}>
                  <option value="All">All Sectors</option>
                  <option value="Government">Government</option>
                  <option value="Private">Private</option>
                  <option value="Deemed">Deemed University</option>
                </select>
                <input
                  type="search"
                  placeholder="Search ID, college, city, or sub-programme…"
                  value={collegeQuery}
                  onChange={(e) => { setCollegeQuery(e.target.value); setCollegePage(1); }}
                />
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>ID</th><th>College</th><th>Location</th><th>Sector</th><th>Courses</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {collegeItems.map((c) => (
                      <tr key={c.id}>
                        <td><span className="admin-pill" style={{ fontWeight: 700 }}>#{c.numericId ?? "—"}</span></td>
                        <td>
                          <strong>{c.name}</strong>
                          <div style={{ fontSize: 11.5, color: "#64748b" }}>{c.counselling}</div>
                        </td>
                        <td>{c.city}, {c.state}</td>
                        <td>{c.type}</td>
                        <td>
                          <span className="admin-pill">{(c.programmes ?? []).length} courses</span>
                          {c.feePdfUrl && (
                            <span className="admin-pill" style={{ marginLeft: 4, background: "#fee2e2", color: "#b91c1c" }}>PDF</span>
                          )}
                        </td>
                        <td>
                          <span className={`admin-pill ${c.active !== false ? "is-active" : "is-archived"}`}>
                            {c.active !== false ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="admin-btn"
                              onClick={() => {
                                setCollegeBucketDraft(c.bucketKey || "engineering");
                                setCollegeProgsDraft((c.programmes ?? []).join(", "));
                                setFeePdfDraft(c.feePdfUrl || "");
                                setEditingCollege(c);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn-danger"
                              onClick={() =>
                                setConfirmState({
                                  message: `Delete "${c.name}"?`,
                                  onConfirm: async () => {
                                    await adminFetch(`/api/admin/colleges?id=${encodeURIComponent(c.id)}`, { method: "DELETE" });
                                    await loadColleges();
                                    await loadOverview();
                                    notify("College deleted");
                                  },
                                })
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
                <span style={{ fontSize: 12, color: "#64748b" }}>
                  Page {collegePage} of {Math.max(1, Math.ceil(collegeTotal / 25))}
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="admin-btn" disabled={collegePage <= 1} onClick={() => setCollegePage((p) => p - 1)}>Prev</button>
                  <button type="button" className="admin-btn" disabled={collegePage * 25 >= collegeTotal} onClick={() => setCollegePage((p) => p + 1)}>Next</button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== COURSES ==================== */}
          {activeTab === "courses" && canContent && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Courses ({data.courses.length})</h3>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="admin-btn" onClick={() => downloadFile("courses.json", JSON.stringify(data.courses, null, 2))}>
                    Export courses.json
                  </button>
                  <button type="button" className="admin-btn admin-btn-primary" onClick={() => setShowAddCourse(true)}>
                    + Add Course
                  </button>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Course</th><th>Duration</th><th>Entrance</th><th>Sub-programmes</th><th>Actions</th></tr></thead>
                  <tbody>
                    {data.courses.map((course) => (
                      <tr key={course.slug}>
                        <td><strong>{course.name}</strong><div style={{ fontSize: 12, color: "#64748b" }}>{course.category}</div></td>
                        <td>{course.duration}</td>
                        <td>{course.entrance}</td>
                        <td>
                          {course["sub-programmes"].length} items
                          {courseFeePdfsDraft[course.slug] && (
                            <span className="admin-pill" style={{ marginLeft: 6, background: "#fee2e2", color: "#b91c1c" }}>PDF</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="admin-btn admin-btn-primary"
                              onClick={async () => {
                                setAllocCourse(course);
                                setAllocSearch("");
                                setAllocFilter("all");
                                const res = await adminFetch(`/api/admin/courses/allocate?courseSlug=${encodeURIComponent(course.slug)}`, { cache: "no-store" });
                                if (res.ok) {
                                  const j = (await res.json()) as {
                                    primaryIds: string[];
                                    allocatedIds: string[];
                                    colleges: Array<{ id: string; name: string; city: string; state: string; sector: string; course_slug: string }>;
                                  };
                                  setAllocPrimaryIds(j.primaryIds);
                                  setAllocSelectedIds(j.allocatedIds);
                                  setAllocColleges(j.colleges);
                                }
                              }}
                            >
                              Allocate Colleges
                            </button>
                            <button
                              type="button"
                              className="admin-btn"
                              onClick={() => {
                                setEditingCoursePdfDraft(courseFeePdfsDraft[course.slug] || "");
                                setEditingCourse(course);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn-danger"
                              onClick={() =>
                                setConfirmState({
                                  message: `Delete course "${course.name}" from the website?`,
                                  onConfirm: async () => {
                                    const res = await adminFetch(`/api/admin/courses?slug=${encodeURIComponent(course.slug)}`, { method: "DELETE" });
                                    if (res.ok) {
                                      await loadOverview();
                                      notify("Course deleted");
                                    } else {
                                      notify("Failed to delete course", "err");
                                    }
                                  },
                                })
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== MEDIA LIBRARY (R2) ==================== */}
          {activeTab === "media" && canContent && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Cloudflare R2 Media Library</h3>
                <label className="admin-btn admin-btn-primary" style={{ cursor: "pointer" }}>
                  Upload Media (Image / PDF)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.append("file", file);
                      const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
                      const json = (await res.json().catch(() => ({}))) as { error?: string };
                      if (res.ok) {
                        await loadMedia();
                        notify("Uploaded to R2");
                      } else {
                        notify(json.error || "Upload failed", "err");
                      }
                    }}
                  />
                </label>
              </div>
              {mediaAssets.length ? (
                <div className="admin-media-grid">
                  {mediaAssets.map((m) => {
                    const isVideo = /\.(mp4|mov|webm)$/i.test(m.filename) || m.content_type?.startsWith("video/");
                    const isPdf = /\.pdf$/i.test(m.filename) || m.content_type === "application/pdf";
                    return (
                    <div className="admin-media-card" key={m.id}>
                      {isVideo || isPdf ? (
                        <div
                          style={{
                            height: 120,
                            background: isPdf
                              ? "linear-gradient(135deg, #fef2f2, #fee2e2)"
                              : "linear-gradient(135deg, #eef6ff, #dbeafe)",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            color: isPdf ? "#dc2626" : "#1e6fd9",
                          }}
                        >
                          {isPdf ? (
                            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                              <path d="M9 15h6" />
                              <path d="M9 11h3" />
                            </svg>
                          ) : (
                            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <rect x="2" y="4" width="20" height="16" rx="3" />
                              <polygon points="10 9 16 12 10 15 10 9" fill="currentColor" stroke="none" />
                            </svg>
                          )}
                          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em" }}>
                            {isPdf ? "PDF" : "VIDEO"}
                          </span>
                        </div>
                      ) : (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={m.url} alt={m.filename} />
                        </>
                      )}
                      <div style={{ padding: 10, display: "grid", gap: 6 }}>
                        <strong style={{ fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.filename}</strong>
                        <small style={{ color: "#64748b", fontSize: 11 }}>{Math.round(m.size / 1024)} KB</small>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            className="admin-btn"
                            title="Copy URL"
                            aria-label={`Copy URL for ${m.filename}`}
                            style={{ flex: 1, padding: "6px 8px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                            onClick={() => {
                              void navigator.clipboard.writeText(m.url);
                              notify("URL copied");
                            }}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger"
                            title="Delete"
                            aria-label={`Delete ${m.filename}`}
                            style={{ padding: "6px 10px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                            onClick={() =>
                              setConfirmState({
                                message: `Delete ${m.filename} from R2?`,
                                onConfirm: async () => {
                                  await adminFetch(`/api/admin/media?id=${encodeURIComponent(m.id)}`, { method: "DELETE" });
                                  await loadMedia();
                                  notify("Media deleted");
                                },
                              })
                            }
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6" />
                              <path d="M14 11v6" />
                              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>
              ) : (
                <p style={{ color: "#64748b", fontSize: 13 }}>No uploaded R2 media yet. Upload JPG, PNG, or WEBP images above.</p>
              )}
            </div>
          )}

          {/* ==================== SITE SETTINGS ==================== */}
          {activeTab === "settings" && isSuper && data.settings && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Site &amp; Contact Settings</h3>
                <button type="button" className="admin-btn" onClick={() => downloadFile("site.json", JSON.stringify(data.settings, null, 2))}>
                  Export site.json
                </button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const res = await adminFetch("/api/admin/settings", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      brand: fd.get("brand"),
                      logoUrl: logoDraft,
                      emblemUrl: emblemDraft,
                      contact: {
                        phone: fd.get("phone"),
                        whatsapp: fd.get("whatsapp"),
                        email: fd.get("email"),
                        website: fd.get("website"),
                        instagram: fd.get("instagram"),
                        facebook: fd.get("facebook"),
                        address: fd.get("address"),
                      },
                    }),
                  });
                  if (res.ok) {
                    await loadOverview();
                    notify("Settings saved to D1");
                  }
                }}
              >
                <div className="admin-grid-2" style={{ marginBottom: 16 }}>
                  <div className="admin-field" style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: 14 }}>
                    <label>Main Website Logo URL (or R2 URL)</label>
                    <input value={logoDraft} onChange={(e) => setLogoDraft(e.target.value)} />
                  </div>
                  <div className="admin-field" style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: 14 }}>
                    <label>Admin Emblem URL</label>
                    <input value={emblemDraft} onChange={(e) => setEmblemDraft(e.target.value)} />
                  </div>
                </div>
                <div className="admin-grid-2">
                  <div className="admin-field"><label>Brand Name</label><input name="brand" defaultValue={data.settings.brand} required /></div>
                  <div className="admin-field"><label>Phone</label><input name="phone" defaultValue={data.settings.contact.phone} /></div>
                  <div className="admin-field"><label>WhatsApp</label><input name="whatsapp" defaultValue={data.settings.contact.whatsapp} /></div>
                  <div className="admin-field"><label>Email</label><input name="email" defaultValue={data.settings.contact.email} /></div>
                  <div className="admin-field"><label>Website</label><input name="website" defaultValue={data.settings.contact.website} /></div>
                  <div className="admin-field"><label>Instagram</label><input name="instagram" defaultValue={data.settings.contact.instagram} /></div>
                  <div className="admin-field"><label>Facebook</label><input name="facebook" defaultValue={data.settings.contact.facebook} /></div>
                </div>
                <div className="admin-field"><label>Office Address</label><textarea name="address" rows={2} defaultValue={data.settings.contact.address} /></div>
                <button type="submit" className="admin-btn admin-btn-primary">Save Settings</button>
              </form>

              <hr style={{ margin: "24px 0", border: "none", borderTop: "1px solid #e2e8f0" }} />
              <div className="admin-panel-head">
                <h3>Fee Structure PDFs (Study in Abroad &amp; Study in India)</h3>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await adminFetch("/api/admin/settings", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      abroadCommonFeePdfUrl: abroadCommonPdfDraft.trim(),
                      courseFeePdfs: {
                        medical: courseFeePdfsDraft.medical || "",
                        dental: courseFeePdfsDraft.dental || "",
                        engineering: courseFeePdfsDraft.engineering || "",
                      },
                    }),
                  });
                  if (res.ok) {
                    await loadOverview();
                    notify("Fee structure PDFs saved");
                  } else {
                    notify("Failed to save fee structure PDFs", "err");
                  }
                }}
                style={{ display: "grid", gap: 14 }}
              >
                <div className="admin-field" style={{ border: "1px solid #dbeafe", background: "#f8fbff", borderRadius: 12, padding: 14 }}>
                  <label>Study in Abroad — Common Fee Structure PDF (All Countries)</label>
                  <input
                    type="file"
                    accept="application/pdf"
                    style={{ marginBottom: 6 }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.append("file", file);
                      const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
                      const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
                      if (res.ok && j.url) {
                        setAbroadCommonPdfDraft(j.url);
                        notify("Study Abroad PDF uploaded — click Save Fee Structure PDFs");
                      } else {
                        notify(j.error || "PDF upload failed", "err");
                      }
                    }}
                  />
                  <input
                    value={abroadCommonPdfDraft}
                    onChange={(e) => setAbroadCommonPdfDraft(e.target.value)}
                    placeholder="/api/media/... or https://..."
                  />
                </div>

                <div className="admin-grid-2">
                  {[
                    { slug: "medical", label: "Study in India — MBBS Fee PDF" },
                    { slug: "dental", label: "Study in India — BDS Fee PDF" },
                    { slug: "engineering", label: "Study in India — Engineering Fee PDF" },
                  ].map((item) => (
                    <div key={item.slug} className="admin-field" style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: 12 }}>
                      <label>{item.label}</label>
                      <input
                        type="file"
                        accept="application/pdf"
                        style={{ marginBottom: 6 }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const fd = new FormData();
                          fd.append("file", file);
                          const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
                          const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
                          if (res.ok && j.url) {
                            setCourseFeePdfsDraft((prev) => ({ ...prev, [item.slug]: j.url! }));
                            notify(`${item.label} uploaded — click Save Fee Structure PDFs`);
                          } else {
                            notify(j.error || "PDF upload failed", "err");
                          }
                        }}
                      />
                      <input
                        value={courseFeePdfsDraft[item.slug] || ""}
                        onChange={(e) =>
                          setCourseFeePdfsDraft((prev) => ({ ...prev, [item.slug]: e.target.value }))
                        }
                        placeholder="/api/media/... or https://..."
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <button type="submit" className="admin-btn admin-btn-primary">Save Fee Structure PDFs</button>
                </div>
              </form>
            </div>
          )}

          {/* ==================== HOME ROTATING BANNERS ==================== */}
          {activeTab === "banners" && isSuper && (() => {
            const savedBanners = Array.isArray(data.settings?.homeBanners)
              ? data.settings!.homeBanners!
              : DEFAULT_HOME_BANNERS;
            const bannersDirty = JSON.stringify(bannersDraft) !== JSON.stringify(savedBanners);

            const saveBanners = async (nextList: HomeBannerSlide[]) => {
              const cleaned = nextList.map((item) => ({
                id: item.id,
                title: (item.title || "").trim(),
                subtitle: (item.subtitle || "").trim(),
                imageUrl: (item.imageUrl || "").trim(),
                href: (item.href || "").trim(),
              }));
              const invalidIdx = cleaned.findIndex((item) => !item.imageUrl);
              if (invalidIdx !== -1) {
                notify(`Banner #${invalidIdx + 1} needs an Image URL before saving.`, "err");
                return;
              }
              setBannersSaving(true);
              try {
                const res = await adminFetch("/api/admin/settings", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ homeBanners: cleaned }),
                });
                const j = (await res.json().catch(() => ({}))) as {
                  error?: string;
                  settings?: AdminSiteSettings;
                };
                if (!res.ok) {
                  notify(j.error || "Failed to save banners", "err");
                  return;
                }
                const updated = Array.isArray(j.settings?.homeBanners)
                  ? j.settings!.homeBanners!
                  : cleaned;
                setBannersDraft(updated);
                setData((prev) =>
                  prev && prev.settings
                    ? { ...prev, settings: { ...prev.settings, homeBanners: updated } }
                    : prev,
                );
                notify(
                  updated.length === 0
                    ? "Banners cleared — home banner section is now hidden."
                    : `Saved & published ${updated.length} banner(s) to Home page.`,
                );
              } finally {
                setBannersSaving(false);
              }
            };

            return (
              <div className="admin-panel">
                <div className="admin-panel-head">
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <h3>Home Rotating Banners ({bannersDraft.length})</h3>
                    {bannersDirty ? (
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#b45309", background: "#fef3c7", padding: "3px 9px", borderRadius: 999 }}>
                        Unsaved changes
                      </span>
                    ) : (
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#047857", background: "#d1fae5", padding: "3px 9px", borderRadius: 999 }}>
                        Synced with Home
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    <Link href="/" target="_blank" className="admin-btn">
                      View Live Home ↗
                    </Link>
                    <label className="admin-btn admin-btn-primary" style={{ cursor: "pointer" }}>
                      Upload Banner Image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        style={{ display: "none" }}
                        onChange={async (e) => {
                          const files = Array.from(e.target.files ?? []);
                          if (!files.length) return;
                          let added = 0;
                          const uploaded: HomeBannerSlide[] = [];
                          for (const file of files) {
                            const fd = new FormData();
                            fd.append("file", file);
                            const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
                            const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
                            if (res.ok && j.url) {
                              uploaded.push({
                                id: `banner-${Date.now()}-${added}`,
                                title: "",
                                subtitle: "",
                                imageUrl: j.url,
                                href: "",
                              });
                              added += 1;
                            } else {
                              notify(j.error || `Failed to upload ${file.name}`, "err");
                            }
                          }
                          if (uploaded.length) {
                            setBannersDraft((prev) => [...prev, ...uploaded]);
                            notify(`Uploaded ${uploaded.length} banner(s) — click Save Banners to publish`);
                          }
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="admin-btn"
                      onClick={() =>
                        setBannersDraft((prev) => [
                          ...prev,
                          {
                            id: `banner-${Date.now()}`,
                            title: "",
                            subtitle: "",
                            imageUrl: "/course_photos/engineering.jpg",
                            href: "/courses",
                          },
                        ])
                      }
                    >
                      + Add Empty
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-primary"
                      disabled={bannersSaving}
                      onClick={() => void saveBanners(bannersDraft)}
                    >
                      {bannersSaving ? "Saving…" : "Save Banners"}
                    </button>
                  </div>
                </div>

                {bannersDraft.length === 0 ? (
                  <div style={{ border: "1px dashed #cbd5e1", background: "#f8fafc", borderRadius: 14, padding: 24, textAlign: "center", display: "grid", gap: 10 }}>
                    <p style={{ margin: 0, color: "#475569", fontSize: 14 }}>
                      No banners configured. When saved empty, the rotating banner section is hidden on the Home page.
                    </p>
                    <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="admin-btn admin-btn-primary"
                        onClick={() => setBannersDraft(DEFAULT_HOME_BANNERS)}
                      >
                        Restore 3 Default Banners
                      </button>
                      <button
                        type="button"
                        className="admin-btn"
                        onClick={() =>
                          setBannersDraft([
                            {
                              id: `banner-${Date.now()}`,
                              title: "",
                              subtitle: "",
                              imageUrl: "/course_photos/medical.jpg",
                              href: "/courses/medical",
                            },
                          ])
                        }
                      >
                        + Add Banner
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: 16 }}>
                    {bannersDraft.map((slide, idx) => (
                      <div
                        key={slide.id}
                        style={{
                          border: "1px solid #dbeafe",
                          background: "#f8fbff",
                          borderRadius: 14,
                          padding: 16,
                          display: "grid",
                          gap: 12,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                          <strong style={{ fontSize: 13.5, color: "#0b1f4b" }}>Banner #{idx + 1}</strong>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="admin-btn"
                              disabled={idx === 0}
                              onClick={() =>
                                setBannersDraft((prev) => {
                                  const next = [...prev];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  return next;
                                })
                              }
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              className="admin-btn"
                              disabled={idx === bannersDraft.length - 1}
                              onClick={() =>
                                setBannersDraft((prev) => {
                                  const next = [...prev];
                                  [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                                  return next;
                                })
                              }
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn-danger"
                              onClick={() =>
                                setBannersDraft((prev) => prev.filter((item) => item.id !== slide.id))
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        {slide.imageUrl && (
                          <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", maxHeight: 160, background: "#0b1f4b" }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={slide.imageUrl}
                              alt={slide.title || `Banner ${idx + 1}`}
                              style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }}
                            />
                          </div>
                        )}

                        <div className="admin-grid-2">
                          <div className="admin-field">
                            <label>Image URL</label>
                            <input
                              value={slide.imageUrl}
                              onChange={(e) =>
                                setBannersDraft((prev) =>
                                  prev.map((item) => (item.id === slide.id ? { ...item, imageUrl: e.target.value } : item)),
                                )
                              }
                              placeholder="/course_photos/medical.jpg or https://..."
                            />
                          </div>
                          <div className="admin-field">
                            <label>Link URL (optional)</label>
                            <input
                              value={slide.href || ""}
                              onChange={(e) =>
                                setBannersDraft((prev) =>
                                  prev.map((item) => (item.id === slide.id ? { ...item, href: e.target.value } : item)),
                                )
                              }
                              placeholder="/courses/medical"
                            />
                          </div>
                        </div>

                        <div className="admin-grid-2">
                          <div className="admin-field">
                            <label>Alt Text / Title (optional)</label>
                            <input
                              value={slide.title || ""}
                              onChange={(e) =>
                                setBannersDraft((prev) =>
                                  prev.map((item) => (item.id === slide.id ? { ...item, title: e.target.value } : item)),
                                )
                              }
                              placeholder="MBBS Admissions 2026–27"
                            />
                          </div>
                          <div className="admin-field">
                            <label>Upload Banner Image (JPG/PNG/WEBP ≤ 2 MB)</label>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const fd = new FormData();
                                fd.append("file", file);
                                const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
                                const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
                                if (res.ok && j.url) {
                                  setBannersDraft((prev) =>
                                    prev.map((item) => (item.id === slide.id ? { ...item, imageUrl: j.url! } : item)),
                                  );
                                  notify("Banner image uploaded — click Save Banners");
                                } else {
                                  notify(j.error || "Upload failed", "err");
                                }
                                e.target.value = "";
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* ==================== BRANCHES ==================== */}
          {activeTab === "branches" && isSuper && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <h3>Our Branches ({branchesDraft.length})</h3>
                  {branchesSaveStatus === "saving" && (
                    <span style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}>Saving…</span>
                  )}
                  {branchesSaveStatus === "saved" && (
                    <span style={{ fontSize: 12, color: "#16a34a", fontWeight: 600 }}>Auto-saved</span>
                  )}
                  {branchesSaveStatus === "error" && (
                    <span style={{ fontSize: 12, color: "#dc2626", fontWeight: 600 }}>Save failed</span>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <Link href="/#branches" target="_blank" className="admin-btn">
                    View Live Home ↗
                  </Link>
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary"
                    onClick={() =>
                      setBranchesDraft((prev) => [
                        ...prev,
                        {
                          id: `branch-${Date.now()}`,
                          city: "",
                          label: "Branch",
                          address: "",
                          phone: data.settings?.contact.phone || "",
                        },
                      ])
                    }
                  >
                    + Add Branch
                  </button>
                </div>
              </div>

              {branchesDraft.length === 0 && (
                <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
                  No branches added yet. Click <strong>+ Add Branch</strong> to add one — changes save automatically as you type.
                </p>
              )}

              <div style={{ display: "grid", gap: 14 }}>
                {branchesDraft.map((branch, idx) => (
                  <div
                    key={branch.id || `branch-${idx}`}
                    style={{
                      border: "1px solid var(--admin-border)",
                      borderRadius: 12,
                      padding: 16,
                      background: "#fff",
                      display: "grid",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <strong style={{ fontSize: 14 }}>
                        Branch #{idx + 1}{branch.city ? ` — ${branch.city}` : ""}
                      </strong>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="admin-btn admin-btn-sm"
                          disabled={idx === 0}
                          onClick={() =>
                            setBranchesDraft((prev) => {
                              const next = [...prev];
                              [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                              scheduleBranchesSave(next, true);
                              return next;
                            })
                          }
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn-sm"
                          disabled={idx === branchesDraft.length - 1}
                          onClick={() =>
                            setBranchesDraft((prev) => {
                              const next = [...prev];
                              [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                              scheduleBranchesSave(next, true);
                              return next;
                            })
                          }
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn-sm admin-btn-danger"
                          onClick={() =>
                            setBranchesDraft((prev) => {
                              const next = prev.filter((_, i) => i !== idx);
                              scheduleBranchesSave(next, true);
                              return next;
                            })
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
                      <div className="admin-field" style={{ margin: 0 }}>
                        <label>City *</label>
                        <input
                          value={branch.city}
                          placeholder="e.g. Chennai"
                          onChange={(e) => {
                            const val = e.target.value;
                            setBranchesDraft((prev) => {
                              const next = prev.map((item, i) => (i === idx ? { ...item, city: val } : item));
                              scheduleBranchesSave(next);
                              return next;
                            });
                          }}
                        />
                      </div>
                      <div className="admin-field" style={{ margin: 0 }}>
                        <label>Label</label>
                        <input
                          value={branch.label || ""}
                          placeholder="Head Office / Branch"
                          onChange={(e) => {
                            const val = e.target.value;
                            setBranchesDraft((prev) => {
                              const next = prev.map((item, i) => (i === idx ? { ...item, label: val } : item));
                              scheduleBranchesSave(next);
                              return next;
                            });
                          }}
                        />
                      </div>
                      <div className="admin-field" style={{ margin: 0 }}>
                        <label>Phone</label>
                        <input
                          value={branch.phone || ""}
                          placeholder="+91 ..."
                          onChange={(e) => {
                            const val = e.target.value;
                            setBranchesDraft((prev) => {
                              const next = prev.map((item, i) => (i === idx ? { ...item, phone: val } : item));
                              scheduleBranchesSave(next);
                              return next;
                            });
                          }}
                        />
                      </div>
                    </div>

                    <div className="admin-field" style={{ margin: 0 }}>
                      <label>Address *</label>
                      <input
                        value={branch.address}
                        placeholder="Full branch address"
                        onChange={(e) => {
                          const val = e.target.value;
                          setBranchesDraft((prev) => {
                            const next = prev.map((item, i) => (i === idx ? { ...item, address: val } : item));
                            scheduleBranchesSave(next);
                            return next;
                          });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== ABOUT VIDEO ==================== */}
          {activeTab === "video" && isSuper && data.settings && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Home About Section Video</h3>
                <button
                  type="button"
                  className="admin-btn"
                  onClick={async () => {
                    const def = "/images/StoryExport.mp4";
                    setVideoDraft(def);
                    const res = await adminFetch("/api/admin/settings", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ aboutVideoUrl: def }),
                    });
                    if (res.ok) {
                      await loadOverview();
                      notify("Reset to default video");
                    }
                  }}
                >
                  Reset to Default
                </button>
              </div>

              <div style={{ display: "grid", gap: 16 }}>
                <div style={{ background: "#0b1f4b", borderRadius: 14, padding: 12, maxWidth: 560 }}>
                  <video
                    key={videoDraft}
                    src={videoDraft || "/images/StoryExport.mp4"}
                    controls
                    autoPlay
                    loop
                    muted
                    playsInline
                    style={{ width: "100%", borderRadius: 10, maxHeight: 340, display: "block" }}
                  />
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await adminFetch("/api/admin/settings", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ aboutVideoUrl: videoDraft.trim() || "/images/StoryExport.mp4" }),
                    });
                    if (res.ok) {
                      await loadOverview();
                      notify("Video updated on live site");
                    } else {
                      notify("Failed to save video", "err");
                    }
                  }}
                  style={{ display: "grid", gap: 14, maxWidth: 560 }}
                >
                  <div className="admin-field">
                    <label>Upload New Video (MP4, WEBM, or MOV up to 25 MB)</label>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      disabled={videoUploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setVideoUploading(true);
                        try {
                          const fd = new FormData();
                          fd.append("file", file);
                          const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
                          const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
                          if (res.ok && j.url) {
                            setVideoDraft(j.url);
                            notify("Video uploaded — click Save Video to publish");
                          } else {
                            notify(j.error || "Video upload failed", "err");
                          }
                        } finally {
                          setVideoUploading(false);
                        }
                      }}
                    />
                  </div>

                  <div className="admin-field">
                    <label>Video URL</label>
                    <input
                      value={videoDraft}
                      onChange={(e) => setVideoDraft(e.target.value)}
                      placeholder="/images/StoryExport.mp4 or /api/media/..."
                    />
                  </div>

                  <div>
                    <button type="submit" className="admin-btn admin-btn-primary" disabled={videoUploading}>
                      {videoUploading ? "Uploading..." : "Save Video"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================== LEAD DETAIL CRM DRAWER ==================== */}
      {activeLead && (
        <div className="admin-drawer-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setActiveLead(null); }}>
          <aside className="admin-drawer" aria-label="Lead details">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div>
                <span className="admin-pill">{activeLead.type}</span>
                <h3 style={{ margin: "6px 0 2px", fontSize: 20, color: "#0b1f4b" }}>{activeLead.name}</h3>
                <p style={{ margin: 0, fontSize: 13, color: "#475569" }}>{activeLead.phone} {activeLead.email ? `· ${activeLead.email}` : ""}</p>
              </div>
              <button type="button" className="admin-btn" onClick={() => setActiveLead(null)}>Close</button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <a
                href={`https://wa.me/${activeLead.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${activeLead.name}, following up on your Future Step enquiry.`)}`}
                target="_blank"
                rel="noreferrer"
                className="admin-btn admin-btn-primary"
              >
                WhatsApp
              </a>
              <a href={`tel:${activeLead.phone.replace(/\s+/g, "")}`} className="admin-btn">Call</a>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={() =>
                  setConfirmState({
                    message: `Delete all personal data for "${activeLead.name}" (GDPR erasure)?`,
                    onConfirm: async () => {
                      await adminFetch(`/api/admin/enquiries?id=${encodeURIComponent(activeLead.id)}`, { method: "DELETE" });
                      setActiveLead(null);
                      await loadLeads();
                      notify("Person data deleted");
                    },
                  })
                }
              >
                Delete Person&apos;s Data
              </button>
            </div>

            <div className="admin-grid-2">
              <div className="admin-field">
                <label>Pipeline Status</label>
                <select
                  value={activeLead.status}
                  onChange={(e) => {
                    const st = e.target.value;
                    if (st === "Lost") setLostModal({ id: activeLead.id, reason: activeLead.lostReason });
                    else void updateLeadField(activeLead.id, { status: st });
                  }}
                >
                  {PIPELINE_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="admin-field">
                <label>Priority</label>
                <select
                  value={activeLead.priority}
                  onChange={(e) => void updateLeadField(activeLead.id, { priority: e.target.value })}
                >
                  {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="admin-field">
                <label>Assigned Counsellor</label>
                <select
                  value={activeLead.assignedTo}
                  onChange={(e) => void updateLeadField(activeLead.id, { assignedTo: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {counsellors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="admin-field">
                <label>Tags (comma-separated)</label>
                <input
                  defaultValue={activeLead.tags.join(", ")}
                  onBlur={(e) => {
                    const tags = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
                    void updateLeadField(activeLead.id, { tags });
                  }}
                />
              </div>
            </div>

            <div style={{ background: "#f8fbff", borderRadius: 10, padding: 12, fontSize: 12.5, display: "grid", gap: 4 }}>
              <div><strong>Course / College:</strong> {activeLead.course || activeLead.partnerType || "—"} {activeLead.college ? `· ${activeLead.college}` : ""}</div>
              <div><strong>Location / Marks:</strong> {[activeLead.city, activeLead.state].filter(Boolean).join(", ") || "—"} {activeLead.marks ? `· ${activeLead.marks}%` : ""}</div>
              <div><strong>Source / UTM:</strong> {activeLead.sourcePage || "Direct"} {activeLead.utmSource ? `(${activeLead.utmSource}/${activeLead.utmMedium})` : ""}</div>
              <div><strong>Consent Recorded:</strong> {activeLead.consent ? "Yes" : "No"}</div>
              {activeLead.message && <div><strong>Message:</strong> {activeLead.message}</div>}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const dueAt = String(fd.get("dueAt") ?? "");
                const note = String(fd.get("fnote") ?? "");
                if (!dueAt) return;
                const res = await adminFetch("/api/admin/leads/followups", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ leadId: activeLead.id, dueAt: new Date(dueAt).toISOString(), note }),
                });
                if (res.ok) {
                  e.currentTarget.reset();
                  const fRes = await adminFetch(`/api/admin/leads/followups?leadId=${encodeURIComponent(activeLead.id)}`);
                  if (fRes.ok) setLeadFollowups(((await fRes.json()) as { items: LeadFollowup[] }).items);
                  notify("Follow-up scheduled");
                }
              }}
              style={{ display: "grid", gap: 8, borderTop: "1px solid #e2e8f0", paddingTop: 12 }}
            >
              <strong style={{ fontSize: 13 }}>Schedule Follow-up</strong>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input name="dueAt" type="datetime-local" required style={{ padding: "6px 8px", borderRadius: 8, border: "1px solid #d5deea" }} />
                <input name="fnote" placeholder="Callback note…" style={{ flex: 1, padding: "6px 8px", borderRadius: 8, border: "1px solid #d5deea" }} />
                <button type="submit" className="admin-btn">Schedule</button>
              </div>
              {leadFollowups.map((f) => (
                <div key={f.id} style={{ fontSize: 12, color: f.done ? "#64748b" : "#0b1f4b" }}>
                  {f.done ? "✓" : "○"} {new Date(f.dueAt).toLocaleString()} — {f.note || "Follow-up"}
                </div>
              ))}
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const note = String(fd.get("note") ?? "").trim();
                if (!note) return;
                const res = await adminFetch("/api/admin/leads/notes", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ leadId: activeLead.id, note }),
                });
                if (res.ok) {
                  e.currentTarget.reset();
                  const nRes = await adminFetch(`/api/admin/leads/notes?leadId=${encodeURIComponent(activeLead.id)}`);
                  if (nRes.ok) setLeadNotes(((await nRes.json()) as { items: LeadNote[] }).items);
                  notify("Note added");
                }
              }}
              style={{ display: "grid", gap: 8, borderTop: "1px solid #e2e8f0", paddingTop: 12 }}
            >
              <strong style={{ fontSize: 13 }}>Timeline &amp; Notes</strong>
              <textarea name="note" rows={2} placeholder="Add counsellor note…" required style={{ padding: 8, borderRadius: 8, border: "1px solid #d5deea" }} />
              <button type="submit" className="admin-btn admin-btn-primary">Add Note</button>
              <div style={{ display: "grid", gap: 8, marginTop: 6 }}>
                {leadNotes.map((n) => (
                  <div key={n.id} style={{ borderLeft: "2px solid #1E6FD9", paddingLeft: 10, fontSize: 12.5 }}>
                    <div>{n.note}</div>
                    <small style={{ color: "#64748b" }}>{n.adminName} · {new Date(n.createdAt).toLocaleString()}</small>
                  </div>
                ))}
              </div>
            </form>
          </aside>
        </div>
      )}

      {/* ==================== LOST REASON MODAL ==================== */}
      {lostModal && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setLostModal(null); }}>
          <form
            className="admin-modal"
            onSubmit={async (e) => {
              e.preventDefault();
              await updateLeadField(lostModal.id, { status: "Lost", lostReason: lostModal.reason });
              setLostModal(null);
            }}
          >
            <h3 style={{ marginTop: 0 }}>Mark Lead as Lost</h3>
            <div className="admin-field">
              <label>Lost Reason</label>
              <input
                value={lostModal.reason}
                onChange={(e) => setLostModal({ ...lostModal, reason: e.target.value })}
                placeholder="e.g., Joined another college, Fee budget mismatch"
                required
              />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="admin-btn" onClick={() => setLostModal(null)}>Cancel</button>
              <button type="submit" className="admin-btn admin-btn-primary">Confirm Lost</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== ADD LEAD MODAL ==================== */}
      {showAddLead && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowAddLead(false); }}>
          <form
            className="admin-modal"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const res = await adminFetch("/api/admin/enquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(fd.entries())),
              });
              if (res.ok) {
                setShowAddLead(false);
                await loadLeads();
                notify("Lead added");
              }
            }}
          >
            <h3 style={{ marginTop: 0 }}>Add Lead</h3>
            <div className="admin-grid-2">
              <div className="admin-field"><label>Name *</label><input name="name" required /></div>
              <div className="admin-field"><label>Phone *</label><input name="phone" required /></div>
              <div className="admin-field"><label>Email</label><input name="email" type="email" /></div>
              <div className="admin-field"><label>Course</label><input name="course" /></div>
              <div className="admin-field"><label>College</label><input name="college" /></div>
              <div className="admin-field"><label>State</label><input name="state" defaultValue="Tamil Nadu" /></div>
            </div>
            <div className="admin-field"><label>Message</label><textarea name="message" rows={2} /></div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="admin-btn" onClick={() => setShowAddLead(false)}>Cancel</button>
              <button type="submit" className="admin-btn admin-btn-primary">Save Lead</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== CSV IMPORT MODAL ==================== */}
      {showCsvImport && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowCsvImport(false); }}>
          <div className="admin-modal">
            <h3 style={{ marginTop: 0 }}>Import Leads CSV</h3>
            <p style={{ fontSize: 12.5, color: "#475569" }}>Upload a CSV with headers like <code>name,phone,email,course,college,state</code>.</p>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === "string") {
                    setCsvPreviewRows(parseCsvText(reader.result));
                    setCsvImportResult(null);
                  }
                };
                reader.readAsText(file);
              }}
            />
            {csvPreviewRows.length > 0 && (
              <p style={{ fontSize: 12.5, marginTop: 10 }}>Preview: <strong>{csvPreviewRows.length}</strong> rows ready.</p>
            )}
            {csvImportResult && (
              <div style={{ marginTop: 10, fontSize: 12.5 }}>
                <strong>Imported: {csvImportResult.imported}</strong>
                {csvImportResult.errors.length > 0 && (
                  <ul style={{ color: "#b91c1c" }}>{csvImportResult.errors.slice(0, 8).map((er) => <li key={er}>{er}</li>)}</ul>
                )}
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
              <button type="button" className="admin-btn" onClick={() => setShowCsvImport(false)}>Close</button>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                disabled={!csvPreviewRows.length}
                onClick={async () => {
                  const res = await adminFetch("/api/admin/leads/import", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ rows: csvPreviewRows }),
                  });
                  if (res.ok) {
                    const j = (await res.json()) as { imported: number; errors: string[] };
                    setCsvImportResult(j);
                    await loadLeads();
                    notify(`Imported ${j.imported} leads`);
                  }
                }}
              >
                Run Import
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ADD / EDIT COLLEGE MODAL ==================== */}
      {(showAddCollege || editingCollege) && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) { setShowAddCollege(false); setEditingCollege(null); } }}>
          <form
            className="admin-modal"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const progs = collegeProgsDraft.split(",").map((s) => s.trim()).filter(Boolean);
              const isEdit = Boolean(editingCollege);
              const res = await adminFetch("/api/admin/colleges", {
                method: isEdit ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  id: editingCollege?.id,
                  bucketKey: collegeBucketDraft || "engineering",
                  name: fd.get("name"),
                  city: fd.get("city"),
                  state: fd.get("state"),
                  type: fd.get("type"),
                  category: fd.get("category"),
                  counselling: fd.get("counselling"),
                  fees: fd.get("fees"),
                  feePdfUrl: feePdfDraft.trim(),
                  logo: fd.get("logo"),
                  photo: fd.get("photo"),
                  note: fd.get("note"),
                  active: fd.get("active") === "on",
                  programmes: progs,
                }),
              });
              const j = (await res.json().catch(() => ({}))) as { error?: string };
              if (res.ok) {
                setShowAddCollege(false);
                setEditingCollege(null);
                await loadColleges();
                await loadOverview();
                notify(isEdit ? "College updated" : "College added");
              } else {
                notify(j.error || "Failed to save college", "err");
              }
            }}
          >
            <h3 style={{ marginTop: 0 }}>{editingCollege ? `Edit College${editingCollege.numericId ? ` (#${editingCollege.numericId})` : ""}` : "Add College"}</h3>
            <div className="admin-grid-2">
              <div className="admin-field"><label>Name *</label><input name="name" defaultValue={editingCollege?.name} required /></div>
              <div className="admin-field">
                <label>Primary Course Category *</label>
                <select value={collegeBucketDraft} onChange={(e) => setCollegeBucketDraft(e.target.value)} disabled={Boolean(editingCollege)}>
                  {data.courses.map((cr) => (
                    <option key={cr.slug} value={cr.slug}>{cr.name}</option>
                  ))}
                </select>
              </div>
              <div className="admin-field"><label>City *</label><input name="city" defaultValue={editingCollege?.city} required /></div>
              <div className="admin-field"><label>State</label><input name="state" defaultValue={editingCollege?.state ?? "Tamil Nadu"} /></div>
              <div className="admin-field">
                <label>Sector</label>
                <select name="type" defaultValue={editingCollege?.type ?? "Private"}>
                  <option>Government</option>
                  <option>Private</option>
                  <option>Deemed</option>
                </select>
              </div>
              <div className="admin-field"><label>Category</label><input name="category" defaultValue={editingCollege?.category} /></div>
              <div className="admin-field"><label>Counselling Body</label><input name="counselling" defaultValue={editingCollege?.counselling} /></div>
              <div className="admin-field"><label>Fees</label><input name="fees" defaultValue={editingCollege?.fees} placeholder="e.g., ₹1.5L / yr" /></div>
            </div>
            {(() => {
              const bucketCourse = data.courses.find((cr) => cr.slug === collegeBucketDraft);
              const presets = bucketCourse?.["sub-programmes"] ?? [];
              const selectedList = collegeProgsDraft.split(",").map((s) => s.trim()).filter(Boolean);
              if (!presets.length) return null;
              return (
                <div className="admin-field" style={{ marginBottom: 10 }}>
                  <label>Quick-pick Courses Provided ({bucketCourse?.name})</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                    {presets.map((sub) => {
                      const checked = selectedList.includes(sub);
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => {
                            const next = checked
                              ? selectedList.filter((x) => x !== sub)
                              : [...selectedList, sub];
                            setCollegeProgsDraft(next.join(", "));
                          }}
                          style={{
                            padding: "5px 10px",
                            borderRadius: 999,
                            border: checked ? "1px solid #1e6fd9" : "1px solid #cbd5e1",
                            background: checked ? "#dbeafe" : "#f8fafc",
                            color: checked ? "#1e40af" : "#334155",
                            fontSize: 12,
                            fontWeight: checked ? 600 : 500,
                            cursor: "pointer",
                          }}
                        >
                          {checked ? "✓ " : "+ "}{sub}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
            <div className="admin-field">
              <label>Courses Provided by College (comma-separated)</label>
              <textarea
                name="programmes"
                rows={2}
                value={collegeProgsDraft}
                onChange={(e) => setCollegeProgsDraft(e.target.value)}
                placeholder="e.g., B.E. CSE, B.E. ECE, B.Tech AI & DS"
              />
            </div>
            <div className="admin-grid-2">
              <div className="admin-field"><label>Logo URL</label><input name="logo" defaultValue={editingCollege?.logo} /></div>
              <div className="admin-field"><label>Campus Photo URL</label><input name="photo" defaultValue={editingCollege?.photo} /></div>
              <div className="admin-field">
                <label>Upload Fee Structure PDF (≤ 10 MB)</label>
                <input
                  type="file"
                  accept="application/pdf"
                  disabled={feePdfUploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setFeePdfUploading(true);
                    try {
                      const fd = new FormData();
                      fd.append("file", file);
                      const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
                      const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
                      if (res.ok && j.url) {
                        setFeePdfDraft(j.url);
                        notify("PDF uploaded — click Save College to apply");
                      } else {
                        notify(j.error || "PDF upload failed", "err");
                      }
                    } finally {
                      setFeePdfUploading(false);
                    }
                  }}
                />
              </div>
              <div className="admin-field">
                <label>Fee Structure PDF URL</label>
                <input
                  value={feePdfDraft}
                  onChange={(e) => setFeePdfDraft(e.target.value)}
                  placeholder="/api/media/... or https://..."
                />
              </div>
            </div>
            <div className="admin-field"><label>Description / Notes</label><textarea name="note" rows={2} defaultValue={editingCollege?.note} /></div>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 14 }}>
              <input type="checkbox" name="active" defaultChecked={editingCollege ? editingCollege.active !== false : true} />
              Active on public website
            </label>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="admin-btn" onClick={() => { setShowAddCollege(false); setEditingCollege(null); }}>Cancel</button>
              <button type="submit" className="admin-btn admin-btn-primary">Save College</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== COURSE -> COLLEGE ALLOCATION MODAL ==================== */}
      {allocCourse && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !allocSaving) setAllocCourse(null); }}>
          <div className="admin-modal" style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <h3 style={{ margin: 0 }}>Allocate Colleges — {allocCourse.name}</h3>
                <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "#64748b" }}>
                  {allocSelectedIds.length} college(s) assigned to <strong>/courses/{allocCourse.slug}</strong>
                </p>
              </div>
              <button type="button" className="admin-btn" onClick={() => setAllocCourse(null)}>Close</button>
            </div>

            <div className="admin-toolbar" style={{ marginBottom: 0 }}>
              <input
                type="search"
                placeholder="Search college, city, or state…"
                value={allocSearch}
                onChange={(e) => setAllocSearch(e.target.value)}
              />
              <select value={allocFilter} onChange={(e) => setAllocFilter(e.target.value as "all" | "assigned" | "unassigned")}>
                <option value="all">All Colleges ({allocColleges.length})</option>
                <option value="assigned">Assigned ({allocSelectedIds.length})</option>
                <option value="unassigned">Unassigned ({Math.max(0, allocColleges.length - allocSelectedIds.length)})</option>
              </select>
            </div>

            <div style={{ maxHeight: "52vh", overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: 10 }}>
              {allocColleges
                .filter((col) => {
                  const q = allocSearch.trim().toLowerCase();
                  if (q && !`${col.name} ${col.city} ${col.state}`.toLowerCase().includes(q)) return false;
                  const isAssigned = allocSelectedIds.includes(col.id);
                  if (allocFilter === "assigned") return isAssigned;
                  if (allocFilter === "unassigned") return !isAssigned;
                  return true;
                })
                .map((col) => {
                  const isPrimary = allocPrimaryIds.includes(col.id);
                  const checked = allocSelectedIds.includes(col.id);
                  return (
                    <label
                      key={col.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        padding: "9px 12px",
                        borderBottom: "1px solid #f1f5f9",
                        cursor: isPrimary ? "default" : "pointer",
                        background: checked ? "#f0f7ff" : "#ffffff",
                      }}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={isPrimary}
                          onChange={(e) => {
                            setAllocSelectedIds((prev) =>
                              e.target.checked ? [...prev, col.id] : prev.filter((x) => x !== col.id),
                            );
                          }}
                        />
                        <span>
                          <strong style={{ fontSize: 13, color: "#0f172a" }}>{col.name}</strong>
                          <div style={{ fontSize: 11.5, color: "#64748b" }}>
                            {col.city}, {col.state} · {col.sector}
                          </div>
                        </span>
                      </span>
                      <span className="admin-pill">
                        {isPrimary ? "Primary" : checked ? "Allocated" : col.course_slug}
                      </span>
                    </label>
                  );
                })}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="admin-btn" disabled={allocSaving} onClick={() => setAllocCourse(null)}>Cancel</button>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                disabled={allocSaving}
                onClick={async () => {
                  setAllocSaving(true);
                  try {
                    const res = await adminFetch("/api/admin/courses/allocate", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        courseSlug: allocCourse.slug,
                        collegeIds: allocSelectedIds,
                      }),
                    });
                    if (res.ok) {
                      setAllocCourse(null);
                      await loadOverview();
                      notify(`Updated college allocation for ${allocCourse.name}`);
                    } else {
                      notify("Failed to save allocation", "err");
                    }
                  } finally {
                    setAllocSaving(false);
                  }
                }}
              >
                {allocSaving ? "Saving..." : "Save Allocation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ADD COURSE MODAL ==================== */}
      {showAddCourse && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowAddCourse(false); }}>
          <form
            className="admin-modal"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const subs = String(fd.get("subProgrammes") ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
              const res = await adminFetch("/api/admin/courses", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  name: fd.get("name"),
                  category: fd.get("category"),
                  duration: fd.get("duration"),
                  eligibility: fd.get("eligibility"),
                  entrance: fd.get("entrance"),
                  summary: fd.get("summary"),
                  "sub-programmes": subs,
                }),
              });
              const j = (await res.json().catch(() => ({}))) as { error?: string };
              if (res.ok) {
                setShowAddCourse(false);
                await loadOverview();
                notify("Course added to website");
              } else {
                notify(j.error || "Failed to add course", "err");
              }
            }}
          >
            <h3 style={{ marginTop: 0 }}>Add New Course</h3>
            <div className="admin-grid-2">
              <div className="admin-field"><label>Course Name *</label><input name="name" placeholder="e.g. Physiotherapy" required /></div>
              <div className="admin-field"><label>Category *</label><input name="category" placeholder="e.g. Allied Health" required /></div>
              <div className="admin-field"><label>Duration</label><input name="duration" defaultValue="4 Years" /></div>
              <div className="admin-field"><label>Entrance</label><input name="entrance" defaultValue="Merit / Entrance Counselling" /></div>
            </div>
            <div className="admin-field"><label>Eligibility</label><input name="eligibility" defaultValue="10+2 with Physics, Chemistry & Biology / Mathematics" /></div>
            <div className="admin-field"><label>Summary</label><textarea name="summary" rows={2} placeholder="Short overview shown on the website..." /></div>
            <div className="admin-field"><label>Sub-programmes (one per line)</label><textarea name="subProgrammes" rows={4} placeholder="BPT (Bachelor of Physiotherapy)&#10;MPT Orthopaedics" /></div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="admin-btn" onClick={() => setShowAddCourse(false)}>Cancel</button>
              <button type="submit" className="admin-btn admin-btn-primary">Add Course</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== EDIT COURSE MODAL ==================== */}
      {editingCourse && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditingCourse(null); }}>
          <form
            className="admin-modal"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const subs = String(fd.get("subProgrammes") ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
              const res = await adminFetch("/api/admin/courses", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  slug: editingCourse.slug,
                  name: fd.get("name"),
                  category: fd.get("category"),
                  duration: fd.get("duration"),
                  eligibility: fd.get("eligibility"),
                  entrance: fd.get("entrance"),
                  summary: fd.get("summary"),
                  "sub-programmes": subs,
                }),
              });
              if (res.ok) {
                await adminFetch("/api/admin/settings", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    courseFeePdfs: {
                      [editingCourse.slug]: editingCoursePdfDraft.trim(),
                    },
                  }),
                });
                setEditingCourse(null);
                await loadOverview();
                notify("Course updated");
              }
            }}
          >
            <h3 style={{ marginTop: 0 }}>Edit Course — {editingCourse.name}</h3>
            <div className="admin-grid-2">
              <div className="admin-field"><label>Name</label><input name="name" defaultValue={editingCourse.name} required /></div>
              <div className="admin-field"><label>Category</label><input name="category" defaultValue={editingCourse.category} /></div>
              <div className="admin-field"><label>Duration</label><input name="duration" defaultValue={editingCourse.duration} /></div>
              <div className="admin-field"><label>Entrance</label><input name="entrance" defaultValue={editingCourse.entrance} /></div>
            </div>
            <div className="admin-field"><label>Eligibility</label><input name="eligibility" defaultValue={editingCourse.eligibility} /></div>
            <div className="admin-field"><label>Summary</label><textarea name="summary" rows={2} defaultValue={editingCourse.summary} /></div>
            <div className="admin-field"><label>Sub-programmes (one per line)</label><textarea name="subProgrammes" rows={4} defaultValue={editingCourse["sub-programmes"].join("\n")} /></div>
            <div className="admin-grid-2">
              <div className="admin-field">
                <label>Upload Course Fee Structure PDF (≤ 10 MB)</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("file", file);
                    const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
                    const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
                    if (res.ok && j.url) {
                      setEditingCoursePdfDraft(j.url);
                      notify("Course PDF uploaded — click Save Course to apply");
                    } else {
                      notify(j.error || "PDF upload failed", "err");
                    }
                  }}
                />
              </div>
              <div className="admin-field">
                <label>Course Fee Structure PDF URL</label>
                <input
                  value={editingCoursePdfDraft}
                  onChange={(e) => setEditingCoursePdfDraft(e.target.value)}
                  placeholder="/api/media/... or https://..."
                />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="admin-btn" onClick={() => setEditingCourse(null)}>Cancel</button>
              <button type="submit" className="admin-btn admin-btn-primary">Save Course</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== CHANGE OWN PASSWORD MODAL ==================== */}
      {showChangePassword && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowChangePassword(false); }}>
          <form
            className="admin-modal"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const res = await adminFetch("/api/admin/password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(fd.entries())),
              });
              const j = (await res.json().catch(() => ({}))) as { error?: string };
              if (res.ok) {
                setShowChangePassword(false);
                notify("Password updated");
              } else {
                notify(j.error || "Failed", "err");
              }
            }}
          >
            <h3 style={{ marginTop: 0 }}>Change My Password</h3>
            <div className="admin-field"><label>Current Password *</label><input name="currentPassword" type="password" required /></div>
            <div className="admin-field"><label>New Password (min 8 chars) *</label><input name="newPassword" type="password" minLength={8} required /></div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="admin-btn" onClick={() => setShowChangePassword(false)}>Cancel</button>
              <button type="submit" className="admin-btn admin-btn-primary">Update Password</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== CONFIRMATION DIALOG ==================== */}
      {confirmState && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal" style={{ maxWidth: 420 }}>
            <h3 style={{ marginTop: 0 }}>Confirm Action</h3>
            <p style={{ fontSize: 14, color: "#334155" }}>{confirmState.message}</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 }}>
              <button type="button" className="admin-btn" onClick={() => setConfirmState(null)}>Cancel</button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={async () => {
                  await confirmState.onConfirm();
                  setConfirmState(null);
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="admin-toast" role="status" style={toast.kind === "err" ? { background: "#b91c1c" } : undefined}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
