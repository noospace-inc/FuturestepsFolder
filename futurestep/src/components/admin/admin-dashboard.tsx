"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { AdminSkeleton } from "@/components/skeletons";
import type {
  AdminBlogPost,
  AdminCollegeBucket,
  AdminCollegeItem,
  AdminCourse,
  AdminLead,
  AdminSiteSettings,
  LeadFollowup,
  LeadNote,
  LeadPriority,
} from "@/lib/admin-store";
import type { AdminRole } from "@/lib/admin-auth";
import "./admin.css";

type AdminTab =
  | "dashboard"
  | "leads"
  | "followups"
  | "colleges"
  | "courses"
  | "blog"
  | "media"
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

type AdminUserRow = {
  id: string;
  username: string;
  role: AdminRole;
  name: string;
  active: boolean;
  created_at: string;
  last_login_at: string | null;
};

type AuditRow = {
  id: string;
  admin_id: string;
  action: string;
  entity: string;
  entity_id: string;
  details: string;
  ip: string;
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

function renderMarkdownPreview(md: string): string {
  const escaped = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped
    .replace(/^### (.+)$/gm, "<h4>$1</h4>")
    .replace(/^## (.+)$/gm, "<h3>$1</h3>")
    .replace(/^# (.+)$/gm, "<h2>$1</h2>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br/>");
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
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Global Search
  const [globalQuery, setGlobalQuery] = useState("");
  const [globalResults, setGlobalResults] = useState<{
    leads: Array<{ id: string; name: string; phone: string; course: string; status: string }>;
    colleges: Array<{ id: string; course_slug: string; name: string; city: string }>;
    blogPosts: Array<{ slug: string; title: string; category: string }>;
  } | null>(null);

  // CRM Leads
  const [leadViewMode, setLeadViewMode] = useState<"table" | "kanban">("table");
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [leadsTotal, setLeadsTotal] = useState(0);
  const [leadPage, setLeadPage] = useState(1);
  const [leadTypeFilter, setLeadTypeFilter] = useState("all");
  const [leadStatusFilter, setLeadStatusFilter] = useState("All");
  const [leadPriorityFilter, setLeadPriorityFilter] = useState("All");
  const [leadCourseFilter, setLeadCourseFilter] = useState("All");
  const [leadCounsellorFilter, setLeadCounsellorFilter] = useState("All");
  const [leadSort, setLeadSort] = useState<"created_desc" | "created_asc">("created_desc");
  const [leadQuery, setLeadQuery] = useState("");
  const [duplicates, setDuplicates] = useState<{ phone: string; cnt: number }[]>([]);
  const [counsellors, setCounsellors] = useState<{ id: string; username: string; name: string }[]>([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [activeLead, setActiveLead] = useState<AdminLead | null>(null);
  const [leadNotes, setLeadNotes] = useState<LeadNote[]>([]);
  const [leadFollowups, setLeadFollowups] = useState<LeadFollowup[]>([]);
  const [dueFollowups, setDueFollowups] = useState<LeadFollowup[]>([]);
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
  const [collegeItems, setCollegeItems] = useState<(AdminCollegeItem & { bucketKey: string })[]>([]);
  const [collegeTotal, setCollegeTotal] = useState(0);
  const [showAddCollege, setShowAddCollege] = useState(false);
  const [editingCollege, setEditingCollege] = useState<(AdminCollegeItem & { bucketKey: string }) | null>(null);

  // Courses, Blog, Media, Users, Audit, Settings
  const [editingCourse, setEditingCourse] = useState<AdminCourse | null>(null);
  const [showAddBlog, setShowAddBlog] = useState(false);
  const [editingBlog, setEditingBlog] = useState<AdminBlogPost | null>(null);
  const [blogBodyDraft, setBlogBodyDraft] = useState("");
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [logoDraft, setLogoDraft] = useState("/images/Logo copy.png");
  const [emblemDraft, setEmblemDraft] = useState("/images/logo-emblem.png");

  const notify = (msg: string, kind: "ok" | "err" = "ok") => {
    setToast({ msg, kind });
    window.setTimeout(() => setToast(null), 3000);
  };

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
      }
      if (json.role === "content_editor" && (activeTab === "leads" || activeTab === "followups")) {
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
      pageSize: leadViewMode === "kanban" ? "100" : "25",
    });
    if (leadQuery.trim()) qs.set("q", leadQuery.trim());
    const res = await adminFetch(`/api/admin/leads?${qs.toString()}`, { cache: "no-store" });
    if (res.ok) {
      const j = (await res.json()) as {
        items: AdminLead[];
        total: number;
        duplicates: { phone: string; cnt: number }[];
        counsellors: { id: string; username: string; name: string }[];
      };
      setLeads(j.items);
      setLeadsTotal(j.total);
      setDuplicates(j.duplicates);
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
    leadViewMode,
  ]);

  const loadDueFollowups = useCallback(async () => {
    const res = await adminFetch("/api/admin/leads/followups?filter=due", { cache: "no-store" });
    if (res.ok) {
      const j = (await res.json()) as { items: LeadFollowup[] };
      setDueFollowups(j.items);
    }
  }, []);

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
    if (data.role !== "content_editor") {
      void loadDueFollowups();
    }
  }, [authenticated, data, loadAnalytics, loadDueFollowups]);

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

  async function openLeadDrawer(lead: AdminLead) {
    setActiveLead(lead);
    const [nRes, fRes] = await Promise.all([
      adminFetch(`/api/admin/leads/notes?leadId=${encodeURIComponent(lead.id)}`),
      adminFetch(`/api/admin/leads/followups?leadId=${encodeURIComponent(lead.id)}`),
    ]);
    if (nRes.ok) setLeadNotes(((await nRes.json()) as { items: LeadNote[] }).items);
    if (fRes.ok) setLeadFollowups(((await fRes.json()) as { items: LeadFollowup[] }).items);
  }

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

          <p className="admin-hint">
            Protected by 12-hour sliding HMAC sessions and 15-minute lockout after 5 failed attempts.
          </p>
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
    leads: "Leads & CRM Pipeline",
    followups: "Follow-up Reminders",
    colleges: "Colleges Directory",
    courses: "Courses & Sub-programmes",
    blog: "Blog & Admissions Guides",
    media: "Media Library (R2)",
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
              <span>{data.name} ({data.role})</span>
            </div>
          </div>

          <nav className="admin-nav" aria-label="Admin sections">
            <button type="button" className={activeTab === "dashboard" ? "is-active" : ""} onClick={() => { setActiveTab("dashboard"); setMobileNavOpen(false); }}>
              <span>Dashboard</span>
            </button>
            {canLeads && (
              <>
                <button type="button" className={activeTab === "leads" ? "is-active" : ""} onClick={() => { setActiveTab("leads"); setMobileNavOpen(false); }}>
                  <span>Leads / CRM</span>
                  <span className="admin-nav-badge">{analytics?.kpis.totalLeads ?? data.enquiries.length + data.partners.length}</span>
                </button>
                <button type="button" className={activeTab === "followups" ? "is-active" : ""} onClick={() => { setActiveTab("followups"); setMobileNavOpen(false); }}>
                  <span>Follow-ups</span>
                  <span className="admin-nav-badge">{dueFollowups.length}</span>
                </button>
              </>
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
                <button type="button" className={activeTab === "blog" ? "is-active" : ""} onClick={() => { setActiveTab("blog"); setMobileNavOpen(false); }}>
                  <span>Blog Posts</span>
                  <span className="admin-nav-badge">{data.blogPosts.length}</span>
                </button>
                <button type="button" className={activeTab === "media" ? "is-active" : ""} onClick={() => { setActiveTab("media"); setMobileNavOpen(false); }}>
                  <span>Media Library</span>
                </button>
              </>
            )}
            {isSuper && (
              <button type="button" className={activeTab === "settings" ? "is-active" : ""} onClick={() => { setActiveTab("settings"); setMobileNavOpen(false); }}>
                <span>Site Settings</span>
              </button>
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
                  {globalResults.blogPosts.map((b) => (
                    <button
                      key={b.slug}
                      type="button"
                      onClick={() => {
                        setActiveTab("blog");
                        setGlobalQuery("");
                      }}
                    >
                      <strong>Blog:</strong> {b.title}
                    </button>
                  ))}
                  {!globalResults.leads.length && !globalResults.colleges.length && !globalResults.blogPosts.length && (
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
              <div className="admin-panel" style={{ padding: "14px 20px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <strong style={{ fontSize: 13.5, color: "#0b1f4b" }}>Analytics Date Range</strong>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                    <label style={{ fontSize: 12 }}>
                      From{" "}
                      <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #d5deea" }}
                      />
                    </label>
                    <label style={{ fontSize: 12 }}>
                      To{" "}
                      <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #d5deea" }}
                      />
                    </label>
                    {(dateFrom || dateTo) && (
                      <button type="button" className="admin-btn" onClick={() => { setDateFrom(""); setDateTo(""); }}>
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <span>New Leads (Today / Week / Month)</span>
                  <strong>{analytics ? `${analytics.kpis.newToday} / ${analytics.kpis.newWeek} / ${analytics.kpis.newMonth}` : "—"}</strong>
                  <small>{analytics?.kpis.totalLeads ?? 0} total in selected range</small>
                </div>
                <div className="admin-kpi-card">
                  <span>Conversion Rate</span>
                  <strong>{analytics ? `${analytics.kpis.conversionRate}%` : "0%"}</strong>
                  <small>{analytics?.kpis.enrolledLeads ?? 0} enrolled</small>
                </div>
                <div className="admin-kpi-card">
                  <span>Overdue Follow-ups</span>
                  <strong>{analytics?.kpis.overdueFollowups ?? 0}</strong>
                  <small>Scheduled callbacks due</small>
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

              {canLeads && (
                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <h3>Today &amp; Overdue Follow-ups ({dueFollowups.length})</h3>
                    <button type="button" className="admin-btn" onClick={() => setActiveTab("followups")}>Manage Follow-ups</button>
                  </div>
                  {dueFollowups.length ? (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>Lead</th><th>Due</th><th>Note</th><th>Action</th></tr></thead>
                        <tbody>
                          {dueFollowups.slice(0, 6).map((f) => (
                            <tr key={f.id}>
                              <td><strong>{f.leadName}</strong> · {f.leadPhone}</td>
                              <td>{new Date(f.dueAt).toLocaleString()}</td>
                              <td>{f.note || "Callback scheduled"}</td>
                              <td>
                                <button
                                  type="button"
                                  className="admin-btn"
                                  onClick={async () => {
                                    await adminFetch("/api/admin/leads/followups", {
                                      method: "PATCH",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({ id: f.id, done: true }),
                                    });
                                    await loadDueFollowups();
                                    notify("Follow-up marked done");
                                  }}
                                >
                                  Mark Done
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>No overdue follow-ups for today.</p>
                  )}
                </div>
              )}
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
                      <th>
                        <input
                          type="checkbox"
                          aria-label="Select all"
                          checked={leads.length > 0 && selectedLeadIds.length === leads.length}
                          onChange={(e) => setSelectedLeadIds(e.target.checked ? leads.map((l) => l.id) : [])}
                        />
                      </th>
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
                      leads.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedLeadIds.includes(item.id)}
                              onChange={(e) =>
                                setSelectedLeadIds((prev) =>
                                  e.target.checked ? [...prev, item.id] : prev.filter((x) => x !== item.id),
                                )
                              }
                            />
                          </td>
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
                            <button
                              type="button"
                              className="admin-btn admin-btn-danger"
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
                              Delete
                            </button>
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

          {/* ==================== FOLLOW-UPS ==================== */}
          {activeTab === "followups" && canLeads && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Today &amp; Overdue Follow-ups ({dueFollowups.length})</h3>
              </div>
              {dueFollowups.length ? (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Lead</th><th>Phone</th><th>Due At</th><th>Note</th><th>Action</th></tr></thead>
                    <tbody>
                      {dueFollowups.map((f) => (
                        <tr key={f.id}>
                          <td><strong>{f.leadName}</strong></td>
                          <td>{f.leadPhone}</td>
                          <td>{new Date(f.dueAt).toLocaleString()}</td>
                          <td>{f.note}</td>
                          <td>
                            <button
                              type="button"
                              className="admin-btn admin-btn-primary"
                              onClick={async () => {
                                await adminFetch("/api/admin/leads/followups", {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ id: f.id, done: true }),
                                });
                                await loadDueFollowups();
                                notify("Follow-up completed");
                              }}
                            >
                              Mark Done
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={{ color: "#64748b", fontSize: 13 }}>All caught up! No overdue follow-ups.</p>
              )}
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
                  <button type="button" className="admin-btn admin-btn-primary" onClick={() => setShowAddCollege(true)}>+ Add College</button>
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
                  placeholder="Search college, city, or sub-programme…"
                  value={collegeQuery}
                  onChange={(e) => { setCollegeQuery(e.target.value); setCollegePage(1); }}
                />
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>College</th><th>Location</th><th>Sector</th><th>Courses</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {collegeItems.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <strong>{c.name}</strong>
                          <div style={{ fontSize: 11.5, color: "#64748b" }}>{c.counselling}</div>
                        </td>
                        <td>{c.city}, {c.state}</td>
                        <td>{c.type}</td>
                        <td><span className="admin-pill">{(c.programmes ?? []).length} courses</span></td>
                        <td>
                          <span className={`admin-pill ${c.active !== false ? "is-active" : "is-archived"}`}>
                            {c.active !== false ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button type="button" className="admin-btn" onClick={() => setEditingCollege(c)}>Edit</button>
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
                <button type="button" className="admin-btn" onClick={() => downloadFile("courses.json", JSON.stringify(data.courses, null, 2))}>
                  Export courses.json
                </button>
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
                        <td>{course["sub-programmes"].length} items</td>
                        <td><button type="button" className="admin-btn" onClick={() => setEditingCourse(course)}>Edit</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== BLOG ==================== */}
          {activeTab === "blog" && canContent && (
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Blog Posts ({data.blogPosts.length})</h3>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  onClick={() => { setBlogBodyDraft(""); setShowAddBlog(true); }}
                >
                  + New Article
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                  <tbody>
                    {data.blogPosts.map((post) => (
                      <tr key={post.slug}>
                        <td><strong>{post.title}</strong><div style={{ fontSize: 12, color: "#64748b" }}>{post.excerpt}</div></td>
                        <td><span className="admin-pill">{post.category}</span></td>
                        <td><span className={`admin-pill ${post.status === "draft" ? "is-pending" : "is-approved"}`}>{post.status || "published"}</span></td>
                        <td>{post.date}</td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button type="button" className="admin-btn" onClick={() => { setBlogBodyDraft(post.body); setEditingBlog(post); }}>Edit</button>
                            <button
                              type="button"
                              className="admin-btn admin-btn-danger"
                              onClick={() =>
                                setConfirmState({
                                  message: `Delete article "${post.title}"?`,
                                  onConfirm: async () => {
                                    await adminFetch(`/api/admin/blog?slug=${encodeURIComponent(post.slug)}`, { method: "DELETE" });
                                    await loadOverview();
                                    notify("Article deleted");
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
                  Upload Image (JPG/PNG/WEBP ≤ 2MB)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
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
                  {mediaAssets.map((m) => (
                    <div className="admin-media-card" key={m.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.url} alt={m.filename} />
                      <div style={{ padding: 10, display: "grid", gap: 6 }}>
                        <strong style={{ fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.filename}</strong>
                        <small style={{ color: "#64748b", fontSize: 11 }}>{Math.round(m.size / 1024)} KB</small>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            className="admin-btn"
                            style={{ flex: 1, padding: "5px 8px", fontSize: 11.5 }}
                            onClick={() => {
                              void navigator.clipboard.writeText(m.url);
                              notify("URL copied");
                            }}
                          >
                            Copy URL
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger"
                            style={{ padding: "5px 8px", fontSize: 11.5 }}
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
                            Del
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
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
                  await loadDueFollowups();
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
              const progs = String(fd.get("programmes") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
              const isEdit = Boolean(editingCollege);
              const res = await adminFetch("/api/admin/colleges", {
                method: isEdit ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  id: editingCollege?.id,
                  bucketKey: editingCollege?.bucketKey || (collegeBucketKey === "all" ? "engineering" : collegeBucketKey),
                  name: fd.get("name"),
                  city: fd.get("city"),
                  state: fd.get("state"),
                  type: fd.get("type"),
                  category: fd.get("category"),
                  counselling: fd.get("counselling"),
                  fees: fd.get("fees"),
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
            <h3 style={{ marginTop: 0 }}>{editingCollege ? "Edit College" : "Add College"}</h3>
            <div className="admin-grid-2">
              <div className="admin-field"><label>Name *</label><input name="name" defaultValue={editingCollege?.name} required /></div>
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
              <div className="admin-field"><label>Logo URL</label><input name="logo" defaultValue={editingCollege?.logo} /></div>
            </div>
            <div className="admin-field"><label>Campus Photo URL</label><input name="photo" defaultValue={editingCollege?.photo} /></div>
            <div className="admin-field"><label>Sub-programmes (comma-separated)</label><textarea name="programmes" rows={2} defaultValue={(editingCollege?.programmes ?? []).join(", ")} /></div>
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
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="admin-btn" onClick={() => setEditingCourse(null)}>Cancel</button>
              <button type="submit" className="admin-btn admin-btn-primary">Save Course</button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== BLOG MARKDOWN EDITOR MODAL ==================== */}
      {(showAddBlog || editingBlog) && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) { setShowAddBlog(false); setEditingBlog(null); } }}>
          <form
            className="admin-modal"
            style={{ maxWidth: 820 }}
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const isEdit = Boolean(editingBlog);
              const res = await adminFetch("/api/admin/blog", {
                method: isEdit ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  slug: editingBlog?.slug || fd.get("slug"),
                  title: fd.get("title"),
                  category: fd.get("category"),
                  status: fd.get("status"),
                  publishedAt: fd.get("publishedAt"),
                  coverImage: fd.get("coverImage"),
                  excerpt: fd.get("excerpt"),
                  body: blogBodyDraft,
                }),
              });
              if (res.ok) {
                setShowAddBlog(false);
                setEditingBlog(null);
                await loadOverview();
                notify(isEdit ? "Article updated" : "Article saved");
              }
            }}
          >
            <h3 style={{ marginTop: 0 }}>{editingBlog ? "Edit Article" : "New Blog Article"}</h3>
            <div className="admin-grid-2">
              <div className="admin-field"><label>Title *</label><input name="title" defaultValue={editingBlog?.title} required /></div>
              <div className="admin-field"><label>Slug (optional)</label><input name="slug" defaultValue={editingBlog?.slug} readOnly={Boolean(editingBlog)} /></div>
              <div className="admin-field"><label>Category</label><input name="category" defaultValue={editingBlog?.category ?? "Admissions"} /></div>
              <div className="admin-field">
                <label>Status</label>
                <select name="status" defaultValue={editingBlog?.status ?? "published"}>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="admin-field"><label>Publish Date</label><input name="publishedAt" defaultValue={editingBlog?.publishedAt ?? new Date().toISOString().slice(0, 10)} /></div>
              <div className="admin-field"><label>Cover Image URL</label><input name="coverImage" defaultValue={editingBlog?.coverImage} /></div>
            </div>
            <div className="admin-field"><label>Excerpt *</label><textarea name="excerpt" rows={2} defaultValue={editingBlog?.excerpt} required /></div>
            <div className="admin-field">
              <label>Markdown Body &amp; Live Preview *</label>
              <div className="admin-md-split">
                <textarea rows={9} value={blogBodyDraft} onChange={(e) => setBlogBodyDraft(e.target.value)} required />
                <div className="admin-md-preview" dangerouslySetInnerHTML={{ __html: `<p>${renderMarkdownPreview(blogBodyDraft)}</p>` }} />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="admin-btn" onClick={() => { setShowAddBlog(false); setEditingBlog(null); }}>Cancel</button>
              <button type="submit" className="admin-btn admin-btn-primary">Save Article</button>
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
