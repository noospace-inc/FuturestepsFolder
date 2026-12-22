import { revalidatePath } from "next/cache";
import collegesSeed from "@data/colleges.json";
import coursesSeed from "@data/courses.json";
import blogPostsSeed from "@data/blog-posts.json";
import siteSeed from "@shared/data/site.json";
import { getDb, type D1DatabaseBinding } from "@backend/cloudflare/cf-env";
import { getCollegeById, type DetailedCollege } from "@shared/data/college-lookup";

export type EnquiryStatus =
  | "New"
  | "Contacted"
  | "Counselling"
  | "Shortlisted"
  | "Applied"
  | "Enrolled"
  | "Closed"
  | "Lost";

export type LeadPriority = "Low" | "Medium" | "High" | "Urgent";
export type PartnerStatus = "Pending" | "Approved" | "Active" | "Archived";

export type AdminLead = {
  id: string;
  type: "student" | "partner";
  name: string;
  phone: string;
  email: string;
  course: string;
  college: string;
  city: string;
  state: string;
  marks: string;
  organisation: string;
  partnerType: string;
  experience: string;
  message: string;
  sourcePage: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  status: string;
  lostReason: string;
  assignedTo: string;
  priority: LeadPriority;
  tags: string[];
  consent: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminEnquiry = AdminLead;
export type AdminPartner = AdminLead;

export type LeadNote = {
  id: string;
  leadId: string;
  adminId: string;
  adminName?: string;
  note: string;
  createdAt: string;
};

export type LeadFollowup = {
  id: string;
  leadId: string;
  leadName?: string;
  leadPhone?: string;
  dueAt: string;
  done: boolean;
  note: string;
  createdBy: string;
  createdAt: string;
};

export type AdminCollegeItem = {
  id: string;
  name: string;
  city: string;
  state: string;
  type: string;
  category: string;
  counselling: string;
  fees?: string;
  feePdfUrl?: string;
  programmes: string[];
  photo?: string;
  logo?: string;
  info?: string[];
  note?: string;
  active?: boolean;
};

export type AdminCollegeBucket = {
  programme: string;
  sourceStatus: string;
  colleges: AdminCollegeItem[];
};

export type AdminCourse = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  duration: string;
  eligibility: string;
  entrance: string;
  "sub-programmes": string[];
};

export type AdminBlogPost = {
  id?: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  body: string;
  coverImage?: string;
  status?: "draft" | "published";
  publishedAt?: string;
  updatedAt?: string;
};

export type HomeBannerSlide = {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  href?: string;
};

export type BranchItem = {
  id?: string;
  city: string;
  label?: string;
  address: string;
  phone?: string;
};

export type AdminSiteSettings = Omit<typeof siteSeed, "branches"> & {
  logoUrl?: string;
  emblemUrl?: string;
  aboutVideoUrl?: string;
  abroadCommonFeePdfUrl?: string;
  courseFeePdfs?: Record<string, string>;
  homeBanners?: HomeBannerSlide[];
  branches?: BranchItem[];
};

export type AdminState = {
  enquiries: AdminLead[];
  partners: AdminLead[];
  colleges: Record<string, AdminCollegeBucket>;
  courses: AdminCourse[];
  blogPosts: AdminBlogPost[];
  settings: AdminSiteSettings;
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export function revalidatePublicPages() {
  try {
    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath("/courses/[slug]", "page");
    revalidatePath("/colleges/[id]", "page");
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    revalidatePath("/study-in-india");
    revalidatePath("/study-in-india/[region]", "page");
    revalidatePath("/study-abroad/[country]", "page");
  } catch {
    // Ignore outside request context
  }
}

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const seedDoneSet = new WeakSet<object>();

export async function ensureSeeded(db: D1DatabaseBinding): Promise<void> {
  if (seedDoneSet.has(db)) return;
  const row = await db.prepare("SELECT COUNT(*) as cnt FROM courses").first<{ cnt: number }>();
  if ((row?.cnt ?? 0) > 0) {
    seedDoneSet.add(db);
    return;
  }

  const now = new Date().toISOString();
  const stmts = [];

  for (const c of coursesSeed as AdminCourse[]) {
    stmts.push(
      db
        .prepare(
          "INSERT OR IGNORE INTO courses (slug, name, category, duration, eligibility, entrance, summary, subprogrammes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        )
        .bind(
          c.slug,
          c.name,
          c.category,
          c.duration,
          c.eligibility,
          c.entrance,
          c.summary,
          JSON.stringify(c["sub-programmes"] ?? []),
        ),
    );
  }

  for (const [bucketKey, bucket] of Object.entries(
    collegesSeed as unknown as Record<string, AdminCollegeBucket>,
  )) {
    const list = bucket.colleges ?? [];
    for (let i = 0; i < list.length; i += 1) {
      const col = list[i];
      const id = col.id || `${bucketKey}-${i + 1}`;
      const details = {
        programme: bucket.programme,
        category: col.category ?? "",
        counselling: col.counselling ?? "",
        info: col.info ?? [],
        note: col.note ?? "",
      };
      stmts.push(
        db
          .prepare(
            "INSERT OR IGNORE INTO colleges (id, course_slug, name, sector, state, city, fees, logo, photo, details, subprogrammes, active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)",
          )
          .bind(
            id,
            bucketKey,
            col.name,
            col.type || "Private",
            col.state || "Tamil Nadu",
            col.city || "",
            col.fees || "",
            col.logo || "",
            col.photo || "",
            JSON.stringify(details),
            JSON.stringify(col.programmes ?? []),
            now,
          ),
      );
    }
  }

  for (const p of blogPostsSeed as AdminBlogPost[]) {
    stmts.push(
      db
        .prepare(
          "INSERT OR IGNORE INTO blog_posts (id, slug, title, category, excerpt, body, cover_image, status, published_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, '', 'published', ?, ?)",
        )
        .bind(`post-${p.slug}`, p.slug, p.title, p.category, p.excerpt, p.body, p.date || now, now),
    );
  }

  stmts.push(
    db
      .prepare("INSERT OR IGNORE INTO site_settings (key, value) VALUES ('site_config', ?)")
      .bind(
        JSON.stringify({
          ...siteSeed,
          logoUrl: "/images/Logo copy.png",
          emblemUrl: "/images/logo-emblem.png",
        }),
      ),
  );

  // Batch in chunks of 50 for D1 limits
  for (let i = 0; i < stmts.length; i += 50) {
    await db.batch(stmts.slice(i, i + 50));
  }
  seedDoneSet.add(db);
}

type RawLeadRow = {
  id: string;
  type: "student" | "partner";
  name: string;
  phone: string;
  email: string;
  course: string;
  college: string;
  city: string;
  state: string;
  marks: string;
  organisation: string;
  partner_type: string;
  experience: string;
  message: string;
  source_page: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  status: string;
  lost_reason: string;
  assigned_to: string;
  priority: LeadPriority;
  tags: string;
  consent: number;
  created_at: string;
  updated_at: string;
};

export function mapLeadRow(r: RawLeadRow): AdminLead {
  return {
    id: r.id,
    type: r.type,
    name: r.name,
    phone: r.phone,
    email: r.email,
    course: r.course,
    college: r.college,
    city: r.city,
    state: r.state,
    marks: r.marks,
    organisation: r.organisation,
    partnerType: r.partner_type,
    experience: r.experience,
    message: r.message,
    sourcePage: r.source_page,
    utmSource: r.utm_source,
    utmMedium: r.utm_medium,
    utmCampaign: r.utm_campaign,
    status: r.status,
    lostReason: r.lost_reason,
    assignedTo: r.assigned_to,
    priority: (r.priority || "Medium") as LeadPriority,
    tags: parseJson<string[]>(r.tags, []),
    consent: r.consent === 1,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

type RawCollegeRow = {
  id: string;
  course_slug: string;
  name: string;
  sector: string;
  state: string;
  city: string;
  fees: string;
  logo: string;
  photo: string;
  details: string;
  subprogrammes: string;
  active: number;
  updated_at: string;
};

export function mapCollegeRow(r: RawCollegeRow): AdminCollegeItem {
  const details = parseJson<{
    category?: string;
    counselling?: string;
    info?: string[];
    note?: string;
    feePdfUrl?: string;
  }>(r.details, {});
  return {
    id: r.id,
    name: r.name,
    city: r.city,
    state: r.state,
    type: r.sector,
    category: details.category || "",
    counselling: details.counselling || "",
    fees: r.fees || "",
    feePdfUrl: details.feePdfUrl || undefined,
    logo: r.logo || undefined,
    photo: r.photo || undefined,
    info: details.info?.length ? details.info : undefined,
    note: details.note || undefined,
    programmes: parseJson<string[]>(r.subprogrammes, []),
    active: r.active === 1,
  };
}

export async function getAdminState(): Promise<AdminState> {
  const db = await getDb();
  if (!db) {
    return {
      enquiries: [],
      partners: [],
      colleges: structuredClone(collegesSeed as unknown as Record<string, AdminCollegeBucket>),
      courses: structuredClone(coursesSeed as AdminCourse[]),
      blogPosts: structuredClone(blogPostsSeed as AdminBlogPost[]),
      settings: {
        ...structuredClone(siteSeed),
        logoUrl: "/images/Logo copy.png",
        emblemUrl: "/images/logo-emblem.png",
      },
    };
  }

  await ensureSeeded(db);

  const [leadsRes, coursesRes, collegesRes, blogRes, settingsRow] = await Promise.all([
    db.prepare("SELECT * FROM leads ORDER BY created_at DESC LIMIT 500").all<RawLeadRow>(),
    db.prepare("SELECT * FROM courses").all<{
      slug: string;
      name: string;
      category: string;
      duration: string;
      eligibility: string;
      entrance: string;
      summary: string;
      subprogrammes: string;
    }>(),
    db.prepare("SELECT * FROM colleges ORDER BY updated_at DESC").all<RawCollegeRow>(),
    db.prepare("SELECT * FROM blog_posts ORDER BY updated_at DESC").all<{
      id: string;
      slug: string;
      title: string;
      category: string;
      excerpt: string;
      body: string;
      cover_image: string;
      status: "draft" | "published";
      published_at: string;
      updated_at: string;
    }>(),
    db.prepare("SELECT value FROM site_settings WHERE key = 'site_config'").first<{ value: string }>(),
  ]);

  const allLeads = (leadsRes.results ?? []).map(mapLeadRow);
  const enquiries = allLeads.filter((l) => l.type === "student");
  const partners = allLeads.filter((l) => l.type === "partner");

  const courses: AdminCourse[] = (coursesRes.results ?? []).map((c) => ({
    slug: c.slug,
    name: c.name,
    category: c.category,
    duration: c.duration,
    eligibility: c.eligibility,
    entrance: c.entrance,
    summary: c.summary,
    "sub-programmes": parseJson<string[]>(c.subprogrammes, []),
  }));

  const colleges: Record<string, AdminCollegeBucket> = {};
  for (const c of courses) {
    colleges[c.slug] = {
      programme: c.name,
      sourceStatus: "D1 database",
      colleges: [],
    };
  }
  for (const row of collegesRes.results ?? []) {
    if (!colleges[row.course_slug]) {
      colleges[row.course_slug] = {
        programme: row.course_slug,
        sourceStatus: "D1 database",
        colleges: [],
      };
    }
    colleges[row.course_slug].colleges.push(mapCollegeRow(row));
  }

  const blogPosts: AdminBlogPost[] = (blogRes.results ?? []).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    date: p.published_at,
    excerpt: p.excerpt,
    body: p.body,
    coverImage: p.cover_image,
    status: p.status,
    publishedAt: p.published_at,
    updatedAt: p.updated_at,
  }));

  const settings = parseJson<AdminSiteSettings>(settingsRow?.value, {
    ...siteSeed,
    logoUrl: "/images/Logo copy.png",
    emblemUrl: "/images/logo-emblem.png",
  });

  return { enquiries, partners, colleges, courses, blogPosts, settings };
}

export async function addEnquiryLead(input: {
  name: string;
  phone: string;
  email?: string;
  course?: string;
  college?: string;
  city?: string;
  state?: string;
  marks?: string;
  message?: string;
  sourcePage?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  consent?: boolean;
}): Promise<AdminLead> {
  const now = new Date().toISOString();
  const entry: AdminLead = {
    id: `enq-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`,
    type: "student",
    name: input.name,
    phone: input.phone,
    email: input.email ?? "",
    course: input.course ?? "",
    college: input.college ?? "",
    city: input.city ?? "",
    state: input.state ?? "",
    marks: input.marks ?? "",
    organisation: "",
    partnerType: "",
    experience: "",
    message: input.message ?? "",
    sourcePage: input.sourcePage ?? "",
    utmSource: input.utmSource ?? "",
    utmMedium: input.utmMedium ?? "",
    utmCampaign: input.utmCampaign ?? "",
    status: "New",
    lostReason: "",
    assignedTo: "",
    priority: "Medium",
    tags: [],
    consent: input.consent !== false,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDb();
  if (db) {
    await db
      .prepare(
        `INSERT INTO leads (id, type, name, phone, email, course, college, city, state, marks, organisation, partner_type, experience, message, source_page, utm_source, utm_medium, utm_campaign, status, lost_reason, assigned_to, priority, tags, consent, created_at, updated_at)
         VALUES (?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, '', '', '', ?, ?, ?, ?, ?, 'New', '', '', 'Medium', '[]', ?, ?, ?)`,
      )
      .bind(
        entry.id,
        entry.name,
        entry.phone,
        entry.email,
        entry.course,
        entry.college,
        entry.city,
        entry.state,
        entry.marks,
        entry.message,
        entry.sourcePage,
        entry.utmSource,
        entry.utmMedium,
        entry.utmCampaign,
        entry.consent ? 1 : 0,
        now,
        now,
      )
      .run();
  }

  return entry;
}

export async function addPartnerLead(input: {
  name: string;
  organisation?: string;
  partnerType: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  experience?: string;
  message?: string;
  sourcePage?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}): Promise<AdminLead> {
  const now = new Date().toISOString();
  const entry: AdminLead = {
    id: `prt-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`,
    type: "partner",
    name: input.name,
    phone: input.phone,
    email: input.email,
    course: "",
    college: "",
    city: input.city,
    state: input.state,
    marks: "",
    organisation: input.organisation ?? "",
    partnerType: input.partnerType,
    experience: input.experience ?? "",
    message: input.message ?? "",
    sourcePage: input.sourcePage ?? "",
    utmSource: input.utmSource ?? "",
    utmMedium: input.utmMedium ?? "",
    utmCampaign: input.utmCampaign ?? "",
    status: "New",
    lostReason: "",
    assignedTo: "",
    priority: "Medium",
    tags: ["Partner"],
    consent: true,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDb();
  if (db) {
    await db
      .prepare(
        `INSERT INTO leads (id, type, name, phone, email, course, college, city, state, marks, organisation, partner_type, experience, message, source_page, utm_source, utm_medium, utm_campaign, status, lost_reason, assigned_to, priority, tags, consent, created_at, updated_at)
         VALUES (?, 'partner', ?, ?, ?, '', '', ?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', '', 'Medium', '["Partner"]', 1, ?, ?)`,
      )
      .bind(
        entry.id,
        entry.name,
        entry.phone,
        entry.email,
        entry.city,
        entry.state,
        entry.organisation,
        entry.partnerType,
        entry.experience,
        entry.message,
        entry.sourcePage,
        entry.utmSource,
        entry.utmMedium,
        entry.utmCampaign,
        now,
        now,
      )
      .run();
  }

  return entry;
}

// ---------- Public Page Readers (D1-backed with safe static seed fallback) ----------

export async function getPublicCourses(): Promise<AdminCourse[]> {
  try {
    const db = await getDb();
    if (!db) return coursesSeed as AdminCourse[];
    await ensureSeeded(db);
    const res = await db.prepare("SELECT * FROM courses").all<{
      slug: string;
      name: string;
      category: string;
      duration: string;
      eligibility: string;
      entrance: string;
      summary: string;
      subprogrammes: string;
    }>();
    if (!res.results?.length) return coursesSeed as AdminCourse[];
    return res.results.map((c) => ({
      slug: c.slug,
      name: c.name,
      category: c.category,
      duration: c.duration,
      eligibility: c.eligibility,
      entrance: c.entrance,
      summary: c.summary,
      "sub-programmes": parseJson<string[]>(c.subprogrammes, []),
    }));
  } catch {
    return coursesSeed as AdminCourse[];
  }
}

export async function getPublicCourseColleges(courseSlug: string): Promise<AdminCollegeItem[]> {
  try {
    const db = await getDb();
    if (!db) {
      const bucket = (collegesSeed as unknown as Record<string, AdminCollegeBucket>)[courseSlug];
      return bucket?.colleges ?? [];
    }
    await ensureSeeded(db);
    await db
      .prepare(
        "CREATE TABLE IF NOT EXISTS college_courses (college_id TEXT NOT NULL, course_slug TEXT NOT NULL, PRIMARY KEY (college_id, course_slug))",
      )
      .run();
    const res = await db
      .prepare(
        "SELECT * FROM colleges WHERE active = 1 AND (course_slug = ? OR id IN (SELECT college_id FROM college_courses WHERE course_slug = ?)) ORDER BY name ASC",
      )
      .bind(courseSlug, courseSlug)
      .all<RawCollegeRow>();
    return (res.results ?? []).map(mapCollegeRow);
  } catch {
    const bucket = (collegesSeed as unknown as Record<string, AdminCollegeBucket>)[courseSlug];
    return bucket?.colleges ?? [];
  }
}

export async function getPublicBlogPosts(): Promise<AdminBlogPost[]> {
  try {
    const db = await getDb();
    if (!db) return blogPostsSeed as AdminBlogPost[];
    await ensureSeeded(db);
    const res = await db
      .prepare("SELECT * FROM blog_posts WHERE status = 'published' ORDER BY updated_at DESC")
      .all<{
        id: string;
        slug: string;
        title: string;
        category: string;
        excerpt: string;
        body: string;
        cover_image: string;
        status: "draft" | "published";
        published_at: string;
        updated_at: string;
      }>();
    if (!res.results?.length) return blogPostsSeed as AdminBlogPost[];
    return res.results.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      category: p.category,
      date: p.published_at,
      excerpt: p.excerpt,
      body: p.body,
      coverImage: p.cover_image,
      status: p.status,
      publishedAt: p.published_at,
      updatedAt: p.updated_at,
    }));
  } catch {
    return blogPostsSeed as AdminBlogPost[];
  }
}

export async function getPublicSiteSettings(): Promise<AdminSiteSettings> {
  try {
    const db = await getDb();
    if (!db) {
      return {
        ...siteSeed,
        logoUrl: "/images/Logo copy.png",
        emblemUrl: "/images/logo-emblem.png",
      };
    }
    await ensureSeeded(db);
    const row = await db
      .prepare("SELECT value FROM site_settings WHERE key = 'site_config'")
      .first<{ value: string }>();
    return parseJson<AdminSiteSettings>(row?.value, {
      ...siteSeed,
      logoUrl: "/images/Logo copy.png",
      emblemUrl: "/images/logo-emblem.png",
    });
  } catch {
    return {
      ...siteSeed,
      logoUrl: "/images/Logo copy.png",
      emblemUrl: "/images/logo-emblem.png",
    };
  }
}

export async function getPublicCollegeById(id: string): Promise<DetailedCollege | undefined> {
  const staticMatch = getCollegeById(id);
  try {
    const db = await getDb();
    if (!db) return staticMatch;
    await ensureSeeded(db);
    const row = await db
      .prepare("SELECT * FROM colleges WHERE id = ? AND active = 1 LIMIT 1")
      .bind(id)
      .first<RawCollegeRow>();
    if (!row) return staticMatch;

    const mapped = mapCollegeRow(row);
    if (staticMatch) {
      return {
        ...staticMatch,
        name: mapped.name,
        city: mapped.city,
        state: mapped.state,
        type: mapped.type,
        category: mapped.category || staticMatch.category,
        counselling: mapped.counselling || staticMatch.counselling,
        photo: mapped.photo ?? staticMatch.photo,
        logo: mapped.logo ?? staticMatch.logo,
        programmes: mapped.programmes?.length ? mapped.programmes : staticMatch.programmes,
        fees: mapped.fees ?? staticMatch.fees,
        feePdfUrl: mapped.feePdfUrl ?? staticMatch.feePdfUrl,
        note: mapped.note ?? staticMatch.note,
        info: mapped.info?.length ? mapped.info : staticMatch.info,
      };
    }

    const courseRow = await db
      .prepare("SELECT * FROM courses WHERE slug = ? LIMIT 1")
      .bind(row.course_slug)
      .first<{ slug: string; name: string; duration: string; eligibility: string; entrance: string; summary: string }>();

    const courseName = courseRow?.name || row.course_slug.toUpperCase();
    return {
      id: mapped.id,
      name: mapped.name,
      city: mapped.city,
      state: mapped.state,
      type: mapped.type,
      category: mapped.category || courseName,
      counselling: mapped.counselling || "State & Institutional Counselling",
      region: mapped.state,
      photo: mapped.photo,
      logo: mapped.logo,
      programmes: mapped.programmes,
      note: mapped.note,
      info: mapped.info,
      programme: courseName,
      courseHref: `/courses/${row.course_slug}`,
      degree: courseName,
      duration: courseRow?.duration || "As per university norms",
      eligibility: courseRow?.eligibility || "10+2 or equivalent",
      recognition: "Recognised by respective statutory council / university",
      entrance: courseRow?.entrance || "Merit / Entrance Counselling",
      fees: mapped.fees,
      feePdfUrl: mapped.feePdfUrl,
      overviewText: mapped.note || `${mapped.name} in ${mapped.city}, ${mapped.state} offers ${courseName} admissions with Future Step guidance.`,
      quickFactsText: `${mapped.type} institution in ${mapped.city}, ${mapped.state} offering ${courseName}.`,
    };
  } catch {
    return staticMatch;
  }
}
