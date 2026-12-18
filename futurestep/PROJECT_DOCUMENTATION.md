# Future Step Global Edu Services — Complete Project Documentation

## 1. Project Overview

**Future Step Global Edu Services (FSGES)** is a Next.js web platform and college admissions directory built for students and families exploring **MBBS, BDS, Engineering, Nursing, Allied Health Sciences, Pharmacy, Arts & Science, Management, Law, Agriculture, Veterinary, Architecture, Aviation, Marine, and Hotel Management** across **Tamil Nadu, Puducherry, and Bengaluru** (with extensible **Study in Abroad** pages).

The platform includes:
- A **public editorial website** with interactive search, 15 course directories, 355+ college profiles, fee comparison chart, EMI calculator, and WhatsApp-integrated enquiry/partner forms.
- A **protected Admin Panel (`/admin`)** with CRM lead tracking, partner management, college/course/blog CRUD, live logo/contact settings, graphical analytics, and JSON/CSV exports.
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
│       ├── admin-auth.ts              # HMAC-SHA256 HttpOnly cookie session auth (Web Crypto API)
│       ├── admin-store.ts             # In-memory Admin state seeded from JSON + lead capture helpers
│       └── whatsapp.ts                # Builds pre-filled https://wa.me/... redirect URLs
├── next.config.ts                     # Next.js config (unoptimized images, Turbopack CSS rules)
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

The Admin Panel is a dedicated portal (`src/app/admin/page.tsx`, `src/components/admin/admin-dashboard.tsx`) styled to match the site's light blue/royal blue theme without the public header/footer.

### Authentication
- **Endpoint:** `POST /api/admin/login` & `POST /api/admin/logout`
- **Session:** HMAC-SHA256 signed `HttpOnly` cookie (`fs_admin_session`, 7-day TTL) using Web Crypto API (`src/lib/admin-auth.ts`).
- **Default Credentials (Demo):** Username `admin` / Password `FutureStep@2026`.
- **Production Environment Variables:** Set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in Cloudflare Worker environment variables.

### Dashboard Tabs & Capabilities
1. **Dashboard:** KPI cards (Student Enquiries, Partner Requests, Tie-up Colleges, Course Categories), **Colleges by Category** vertical SVG bar chart, **Institution Sector Breakdown** SVG donut chart (Government / Private / Deemed), and Recent Student Enquiries table.
2. **Enquiries (CRM):** Search, filter by status (`New`, `Contacted`, `Counselling`, `Enrolled`, `Closed`), update status & counsellor notes, one-click WhatsApp follow-up, add/delete enquiries, and export CSV.
3. **Partners:** Search, filter by status (`Pending`, `Approved`, `Active`, `Archived`), update status & notes, delete, and export CSV.
4. **Colleges:** Browse all 15 course buckets (`355+` colleges), filter by sector and search, add/edit/delete colleges & sub-programmes, and export `colleges.json`.
5. **Courses:** Edit course metadata (duration, eligibility, entrance, summary, sub-programmes) and export `courses.json`.
6. **Blog Posts:** Create, edit, and delete blog articles, and export `blog-posts.json`.
7. **Site Settings:** Edit brand name, phone, WhatsApp, email, website, Instagram, Facebook, office address, and **upload/replace the Main Website Logo & Admin Emblem** (synced live via `/api/site-settings`), plus export `site.json` or a full JSON backup.

---

## 6. API Endpoints

| Endpoint | Methods | Purpose |
| :--- | :--- | :--- |
| `/api/enquiry` | `POST` | Validates student enquiry (with honeypot & consent check) and stores lead in `admin-store.ts`. |
| `/api/partner-registration` | `POST` | Validates partner application and stores lead in `admin-store.ts`. |
| `/api/site-settings` | `GET` | Returns active brand name, logo URLs (`logoUrl`, `emblemUrl`), and contact details. |
| `/api/admin/login` | `POST` | Authenticates admin credentials and sets `fs_admin_session` cookie. |
| `/api/admin/logout` | `POST` | Clears `fs_admin_session` cookie. |
| `/api/admin/overview` | `GET` | Returns full admin state (requires valid admin session). |
| `/api/admin/enquiries` | `POST`, `PATCH`, `DELETE` | Create, update status/notes, or delete student enquiries. |
| `/api/admin/partners` | `POST`, `PATCH`, `DELETE` | Create, update status/notes, or delete partner applications. |
| `/api/admin/colleges` | `POST`, `PATCH`, `DELETE` | Add, edit, or remove colleges within a course bucket. |
| `/api/admin/courses` | `POST`, `PATCH` | Add or edit course categories and sub-programmes. |
| `/api/admin/blog` | `POST`, `PATCH`, `DELETE` | Publish, edit, or delete blog articles. |
| `/api/admin/settings` | `PATCH` | Update brand details, contact info, and uploaded logos. |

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

## 8. Recommended Production Next Steps
1. **Persistent Database:** Bind a **Cloudflare D1** database or **KV namespace** to `src/lib/admin-store.ts` so enquiries, partners, and logo/settings edits persist permanently across Worker cold starts.
2. **Environment Secrets:** Configure `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in Cloudflare Workers Secrets.
3. **Security Headers:** Add `poweredByHeader: false` and HTTP security headers (`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Referrer-Policy`) in `next.config.ts`.
