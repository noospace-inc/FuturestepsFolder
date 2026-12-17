# Future Step Global Edu Services — Complete Project Documentation

## 1. Project Overview

**Future Step Global Edu Services (FSGES)** is a Next.js web platform and college admissions directory built for students and families exploring **MBBS, BDS, Engineering, Nursing, Allied Health Sciences, Pharmacy, Arts & Science, Management, Law, Agriculture, Veterinary, Architecture, Aviation, Marine, and Hotel Management** across **Tamil Nadu, Puducherry, and Bengaluru** (with extensible **Study in Abroad** pages).

The platform includes:
- A **public editorial website** with interactive search, 15 course directories, 355+ college profiles, fee comparison chart, EMI calculator, and WhatsApp-integrated enquiry/partner forms.
- A **protected Admin Panel (`/admin`)** backed by **Cloudflare D1** and **Cloudflare R2**, featuring role-based access control (`super_admin`, `counsellor`, `content_editor`), full CRM (table + drag-and-drop Kanban, follow-ups, duplicate merge, CSV import/export), college/course/blog CRUD, R2 media library, live logo/contact settings, date-range analytics, audit logging, and GDPR/backup tools.
- **Cloudflare Workers deployment** via `@opennextjs/cloudflare` and Wrangler.

---

## 2. Technology Stack

| Layer | Technology / Version |
| :--- | :--- |
| **Framework** | Next.js `16.5.1` (App Router, Turbopack) |
| **UI Library** | React `19.3.1`, React DOM `19.3.1` |
| **Language** | TypeScript `^5` |
| **Styling** | Tailwind CSS `4.3.3`, Custom CSS (`globals.css`, `site.css`, CSS Modules) |
| **Animations** | GSAP `^3.15.1` + CSS3 keyframes (`hero.css`, `preloader.module.css`) |
| **Validation** | Zod |
| **Database & Storage** | Cloudflare D1 (`DB` binding, SQLite) & Cloudflare R2 (`MEDIA` binding) |
| **Deployment** | Cloudflare Workers (`@opennextjs/cloudflare ^1.21.0`, `wrangler ^4.173.1`) |
| **Fonts** | `Space Grotesk` (display), `DM Sans` & `Noto Sans Tamil` (body) via `next/font/google` |

### Brand Color Tokens (`src/app/globals.css`)
- `--paper`: `#eef6ff` (soft ice-blue background)
- `--warm`: `#e4f0ff` (tinted section surface)
- `--navy`: `#1E6FD9` (primary brand blue)
- `--cyan`: `#4FD8E8` (sky cyan highlight)
- `--copper`: `#38BDF8` (secondary sky accent)
- `--ink`: `#0b0d10` (primary text)
- `--muted`: `#62666b` (secondary text)

---

## 3. Repository & Directory Structure

```text
futurestep/
├── data/                              # JSON datasets
│   ├── colleges.json                  # 15 course buckets (355+ colleges, logos, photos, sub-programmes)
│   ├── courses.json                   # 15 course categories (duration, eligibility, entrance, sub-programmes)
│   ├── mbbs.json                      # Detailed MBBS directory records
│   ├── bds.json                       # Detailed BDS directory records
│   ├── engineering.json               # Detailed Engineering directory records
│   └── blog-posts.json                # 6 admissions guide articles
├── public/
│   ├── assets/                        # Core static assets (campus.jpg, student.png, Logo.png)
│   ├── college_photos/                # Campus photos for colleges
│   ├── course_photos/                 # 15 category hero photos (<slug>.jpg)
│   ├── images/
│   │   ├── destinations/              # Landmark photos (tamil-nadu.jpg, puducherry.jpg, bengaluru.jpg)
│   │   ├── services/                  # 6 custom Student Services images
│   │   ├── Logo copy.png              # Main header/footer logo
│   │   ├── logo-emblem.png            # Favicon & emblem icon
│   │   └── StoryExport.mp4            # Looping About video (~12.5 MiB H.264 MP4)
│   └── institution_logos/             # University/college emblems
├── src/
│   ├── app/                           # Next.js App Router pages & API routes
│   │   ├── admin/                     # Protected Admin Dashboard (/admin)
│   │   ├── api/                       # Form submission, site-settings & Admin CRUD APIs
│   │   ├── about-us/                  # About Us + stepping animation hero
│   │   ├── blog/                      # Blog listing & /blog/[slug]
│   │   ├── colleges/[id]/             # 355+ static-generated college detail pages
│   │   ├── contact-us/                # Contact details & enquiry form
│   │   ├── courses/                   # Course catalog & /courses/[slug] directories
│   │   ├── faqs/                      # Searchable FAQ accordion + JSON-LD
│   │   ├── partner-with-us/           # Partner tiers, benefits & registration form
│   │   ├── privacy-policy/            # Legal privacy document
│   │   ├── student-services/          # 6 editorial service blocks, checklist & EMI calculator
│   │   ├── study-abroad/[country]/    # 7 MBBS abroad destination pages
│   │   ├── study-in-india/            # Destinations overview & /study-in-india/[region]
│   │   ├── terms-and-conditions/      # 10-point Terms & Conditions
│   │   ├── thank-you/                 # Enquiry & Partner confirmation pages
│   │   ├── globals.css                # CSS variables, typography, skeleton shimmer
│   │   ├── site.css                   # Public site layout & responsive styles
│   │   ├── layout.tsx                 # Root layout, fonts, Preloader, SiteFrame, JSON-LD
│   │   └── loading.tsx                # HomeSkeleton route loader
│   ├── components/
│   │   ├── admin/                     # AdminDashboard & admin.css
│   │   ├── preloader/                 # Graduation Cap Preloader (Preloader.tsx + preloader.module.css)
│   │   ├── about-stepping-hero/       # About page stepping animation scene
│   │   ├── animated-hero.tsx          # Home hero with GSAP/CSS collage & mobile animation-first layout
│   │   ├── course-college-filter.tsx  # Government / Private / Deemed University tabs & Quick Preview
│   │   ├── course-directory.tsx       # /courses search & category filter
│   │   ├── emi-calculator.tsx         # Interactive education loan EMI estimator
│   │   ├── fee-comparison-chart.tsx   # Graphical MBBS/BDS/Engineering fee comparison chart
│   │   ├── foundation.tsx             # SectionHeader, StatRow, AdmissionTimeline, EnquiryForm, Breadcrumb
│   │   ├── home-interactions.tsx      # StudySearch (linked to colleges.json), CourseScroller, TestimonialCarousel
│   │   ├── partner-with-us.tsx        # Partner audiences tabs & registration form
│   │   ├── region-directory.tsx       # Study in India regional college table & filters
│   │   ├── skeletons.tsx              # HomeSkeleton, PageSkeleton, DirectorySkeleton, CollegeDetailSkeleton, AdminSkeleton
│   │   ├── site-frame.tsx             # Shell wrapper (hides header/footer on /admin) + Web Audio click feedback
│   │   └── site-shell.tsx             # Header, Study in India mega-menu, Footer, Floating Actions, EnquiryDrawer
│   ├── data/
│   │   ├── abroad.ts                  # 7 Study Abroad destinations (Russia, Georgia, Uzbekistan, Kazakhstan, Kyrgyzstan, Tajikistan, Philippines)
│   │   ├── college-lookup.ts          # Unified lookup & enrichment for /colleges/[id]
│   │   ├── regions.ts                 # Tamil Nadu, Puducherry, Bengaluru metadata & landmark photos
│   │   ├── seo.ts                     # Shared metadata helper
│   │   └── site.json                  # Brand, contact, phone, WhatsApp, social links, destinations
│   └── lib/
│       ├── admin-auth.ts              # D1-backed auth, 12h sliding HMAC cookie, RBAC, CSRF, rate-limit & audit log
│       ├── admin-store.ts             # Cloudflare D1 queries & public-page D1 readers with static fallback
│       ├── cf-env.ts                  # Cloudflare Workers D1, R2 & secret bindings helper
│       ├── validation.ts              # Zod input schemas for admin & public intake routes
│       └── whatsapp.ts                # Builds pre-filled https://wa.me/... redirect URLs
├── migrations/                        # Numbered Cloudflare D1 SQL migrations (0001_initial.sql, 0002_seed.sql)
├── scripts/
│   └── seed-d1.mjs                    # Generates idempotent D1 seed SQL from data/*.json
├── ADMIN_SETUP.md                     # D1, R2, secrets & Cloudflare deployment guide
├── next.config.ts                     # Next.js config (security headers, noindex /admin, OpenNext dev)
├── open-next.config.ts                # OpenNext Cloudflare adapter config
└── wrangler.jsonc                     # Cloudflare Workers deployment config
```

---

## 4. Public Website Routes & Features

| Route | Description |
| :--- | :--- |
| `/` | Home page: `AnimatedHero` (desktop collage / mobile animation-first), `StudySearch` with live college suggestions, Tie-up Colleges logo marquee, About section with looping `StoryExport.mp4`, Services overview, `FeeComparisonChart`, `AdmissionTimeline`, `Study in India` landmark panels (`tamil-nadu.jpg`, `puducherry.jpg`, `bengaluru.jpg`), FAQs, and `EnquiryForm`. |
| `/courses` | Searchable directory of all 15 course categories with dynamic category filter. |
| `/courses/[slug]` | Course detail page with hero photo, 3-tab institution directory (**Government**, **Private**, **Deemed University**), expandable **Quick Preview** cards (description followed by sub-programme pills), `?state=` URL filtering, admission timeline, and FAQs. |
| `/colleges/[id]` | 355+ static-generated college profile pages with logo, campus photo, particulars table, counselling body, and direct enquiry action. |
| `/study-in-india` & `/study-in-india/[region]` | Regional overview and interactive directory for **Tamil Nadu**, **Puducherry**, and **Bengaluru**. |
| `/study-abroad/[country]` | Dedicated MBBS abroad pages for Russia, Georgia, Uzbekistan, Kazakhstan, Kyrgyzstan, Tajikistan, and Philippines (currently commented out in `navItems` in `src/components/site-shell.tsx`). |
| `/student-services` | 6 editorial service sections with custom generated photography, document checklist, and interactive `EMICalculator`. |
| `/about-us` | Stepping animation hero, counselling story, and gallery. |
| `/partner-with-us` | Partner audience tabs (Educational Consultants, College Representatives, Freelancers, Referral Partners) and registration form. |
| `/blog` & `/blog/[slug]` | Admissions guides with category filtering. |
| `/faqs` | Searchable FAQ accordion with `FAQPage` JSON-LD schema. |
| `/contact-us` | Office address (R.S. Puram, Coimbatore), phone, WhatsApp, social links, and `EnquiryForm`. |
| `/privacy-policy` & `/terms-and-conditions` | Legal policy and 10-point Terms & Conditions pages. |

### Navigation, Forms & UX Highlights
- **Study in India Mega-Menu:** Displays **MBBS**, **BDS**, and **Engineering**; hovering or clicking each opens right-aligned sub-options for **Tamil Nadu**, **Puducherry**, and **Bengaluru**.
- **WhatsApp Lead Redirection (`src/lib/whatsapp.ts`):** All enquiry forms (`EnquiryForm`, `EnquiryDrawer`) and partner registration forms validate via `/api/enquiry` or `/api/partner-registration`, record the lead into the Admin store, and redirect to `https://wa.me/918838534071?text=...` with the submitted details pre-filled.
- **Mobile Experience:** Bottom action bar and mobile utility bar are removed; quick actions (**WhatsApp**, **Enquire Now**, **Instagram**) appear as a compact floating pill on the right edge.
- **Preloader & Skeleton Loaders:**
  - `Preloader` (`src/components/preloader/Preloader.tsx`): Lightweight centered `160px` card with an inline SVG graduation cap (3D `rotateY` coin flip, swinging `#C98B4A` tassel, `#4FD8E8` glow edge, orbiting arc, `"Loading..."`), min display `800ms`, `300ms` exit fade/scale, and `8s` safety timeout.
  - Skeleton Loaders (`src/components/skeletons.tsx`): `HomeSkeleton`, `PageSkeleton`, `DirectorySkeleton`, `CollegeDetailSkeleton`, and `AdminSkeleton` wired via Next.js `loading.tsx` and `<Suspense>` boundaries.

---

## 5. Admin Panel (`/admin`)

The Admin Panel is a dedicated portal (`src/app/admin/page.tsx`, `src/components/admin/admin-dashboard.tsx`) styled to match the site's light blue/royal blue theme without the public header/footer, indexed with `X-Robots-Tag: noindex, nofollow`.

### Authentication & Security
- **Endpoints:** `POST /api/admin/login` & `POST /api/admin/logout`
- **Session:** HMAC-SHA256 signed `HttpOnly`, `SameSite=Strict`, `Secure` (in production) cookie (`fs_admin_session`, 12-hour TTL with sliding refresh) using Web Crypto API (`src/lib/admin-auth.ts`).
- **Admin Bootstrap:** No hardcoded demo credentials exist. On first run (when the D1 `admins` table is empty), the first `super_admin` is automatically created from `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment secrets.
- **Role-Based Access Control (RBAC):** Enforced server-side on every `/api/admin/*` route:
  - `super_admin`: Full access including Users, Audit Log, Backup, and Privacy tools.
  - `counsellor`: Leads CRM, notes, follow-ups, and own password change.
  - `content_editor`: Colleges, Courses, Blog Posts, and R2 Media Library.
- **Hardening:** 15-minute lockout after 5 failed login attempts (`login_attempts` in D1), `Origin` CSRF verification on mutating requests, Zod schema validation (`src/lib/validation.ts`), security headers in `next.config.ts`, and `audit_log` tracking for logins, failed attempts, CRUD actions, and exports.

### Dashboard Tabs & Capabilities
1. **Overview & Analytics:** Date-range KPI cards (today / this week / this month leads, conversion rate, overdue follow-ups, active colleges), SVG charts (leads per day, leads by course, leads by source page, status funnel), counsellor performance table, and Today / Overdue follow-up reminders.
2. **Leads CRM & Kanban:** Server-side paginated/filtered/sorted table + drag-and-drop 8-stage Kanban board (`New`, `Contacted`, `Counselling`, `Shortlisted`, `Applied`, `Enrolled`, `Closed`, `Lost` with lost reason), lead detail drawer (timeline, notes, counsellor assignment, priority, tags, scheduled follow-ups, one-click WhatsApp/Call), phone duplicate detection + merge, bulk actions, CSV export, and CSV import with preview & error report.
3. **Colleges:** Searchable, paginated directory across all 15 course categories (`355+` colleges) with add/edit/delete, active/inactive toggle, duplicate check, and `colleges.json` export.
4. **Courses:** Edit course metadata (duration, eligibility, entrance, summary, sub-programmes) and export `courses.json`.
5. **Blog Posts:** Markdown editor with live preview, `draft` / `published` / scheduled publishing states, auto-slug generation, category, cover image, and `blog-posts.json` export.
6. **Media Library (Cloudflare R2):** Upload JPG/PNG/WEBP images (up to 2 MB) to R2 with safe filenames, copy `/api/media/...` URLs, and delete assets for college logos, campus photos, blog covers, and site branding.
7. **Site Settings:** Edit brand name, phone, WhatsApp, email, website, Instagram, Facebook, office address, and live Website Logo / Admin Emblem (synced to public pages via `/api/site-settings` and D1).
8. **Users, Privacy, Audit & Backup (`super_admin`):** Create/deactivate admin users, assign roles, reset passwords, view audit logs, GDPR delete/anonymise old leads, and download full JSON backup.

---

## 6. API Endpoints

| Endpoint | Methods | Purpose |
| :--- | :--- | :--- |
| `/api/enquiry` | `POST` | Validates student enquiry (honeypot, consent, per-IP rate limit, UTM/sourcePage) and saves to D1. |
| `/api/partner-registration` | `POST` | Validates partner application and saves to D1. |
| `/api/site-settings` | `GET` | Returns active brand name, logo URLs (`logoUrl`, `emblemUrl`), and contact details from D1. |
| `/api/media/[...key]` | `GET` | Streams uploaded media assets from Cloudflare R2. |
| `/api/admin/login` / `logout` | `POST` | Authenticates with D1 + rate limiting, sets/clears `fs_admin_session` cookie. |
| `/api/admin/overview` / `analytics` | `GET` | Dashboard KPIs, date-range analytics, charts, and follow-up reminders. |
| `/api/admin/leads` | `GET`, `POST`, `PATCH`, `DELETE` | Paginated/filtered CRM leads, status/pipeline updates, duplicate merge, delete. |
| `/api/admin/leads/notes` & `followups` | `GET`, `POST`, `PATCH`, `DELETE` | Lead timeline notes and scheduled follow-up reminders. |
| `/api/admin/leads/bulk`, `import`, `privacy` | `POST` | Bulk status/assign/delete, CSV import, and GDPR delete/anonymisation. |
| `/api/admin/enquiries` & `partners` | `GET`, `POST`, `PATCH`, `DELETE` | Legacy-compatible student and partner lead endpoints backed by D1. |
| `/api/admin/colleges`, `courses`, `blog` | `GET`, `POST`, `PATCH`, `DELETE` | Content CRUD in D1 with automatic public page revalidation. |
| `/api/admin/media` | `GET`, `POST`, `DELETE` | Upload, list, and delete images in Cloudflare R2 (`MEDIA` bucket). |
| `/api/admin/settings` | `PATCH` | Update brand details, contact info, and logo/emblem URLs in D1. |
| `/api/admin/users` & `password` | `GET`, `POST`, `PATCH` | Super-admin user management and self-service password updates. |
| `/api/admin/audit`, `search`, `backup` | `GET` | Audit log viewer, global search, and full JSON backup export. |

---

## 7. Local Development, Build & Cloudflare Deployment

### Local Development
```powershell
cd futurestep
npm install
npm run dev
# Opens on http://localhost:3000 (Admin at http://localhost:3000/admin)
```

### Type-Check & Production Build
```powershell
npx tsc --noEmit
npm run build
```

### Cloudflare Workers Deployment (Windows)
> [!IMPORTANT]
> On Windows inside OneDrive paths, Next.js standalone `.rsc` paths can exceed Windows' 260-character path limit during OpenNext bundling. Always map a virtual drive (`subst X:`) before building/deploying, and ensure all static assets in `public/` remain under Cloudflare Workers' **25 MiB** per-file limit.

```powershell
subst X: "C:\Users\BAHRATHRAJ M\OneDrive\Documents\NoSpace\futurestep\futurestep"
Push-Location X:\
if (Test-Path .next) { cmd /c rmdir /s /q .next 2>$null }
if (Test-Path .open-next) { cmd /c rmdir /s /q .open-next 2>$null }
npx opennextjs-cloudflare build
npx opennextjs-cloudflare deploy
Pop-Location
subst X: /d
```

- **Live Worker URL:** `https://futurestep-global-edu.futurestep.workers.dev/`
- **GitHub Repository:** `https://github.com/noospace-inc/FuturestepsFolder.git` (branch: `frontend`)

---

## 8. Production Deployment Checklist
See [ADMIN_SETUP.md](./ADMIN_SETUP.md) for full step-by-step commands:
1. **Cloudflare D1 & R2:** Create the remote `futurestep-db` D1 database and `futurestep-media` R2 bucket, update `database_id` in `wrangler.jsonc`, and apply migrations (`npx wrangler d1 migrations apply futurestep-db --remote`).
2. **Environment Secrets:** Set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` via `npx wrangler secret put`.
3. **Deploy:** Build and deploy with the Windows `subst X:` workflow above (`npx opennextjs-cloudflare build` and `npx opennextjs-cloudflare deploy`).
