# Project Structure & Layer Boundaries

Future Step is organized into top-level **`frontend/`**, **`backend/`**, and **`shared/`** folders, deployed as a single **Cloudflare Worker** via `@opennextjs/cloudflare` with **Cloudflare D1** (including chunked D1 fallback storage for uploaded images/PDFs while R2 is unavailable).

---

## Directory Layout

```text
. (repo root)
├── frontend/                      # Next.js 16 UI + thin /api/* routes + Worker entry (@frontend/*)
│   ├── public/                    # Static assets served by Cloudflare Workers Assets
│   ├── src/
│   │   ├── app/                   # Next.js App Router (pages + thin /api/* route handlers)
│   │   │   ├── api/               # Thin HTTP route handlers → delegate to @backend/*
│   │   │   ├── admin/             # Admin portal page → renders @frontend/components/admin/*
│   │   │   ├── (public routes)/   # Home, courses, colleges, study-in-india, study-abroad, blog, etc.
│   │   │   ├── globals.css
│   │   │   └── site.css
│   │   └── components/            # Public & admin UI components + co-located CSS/JS
│   │       ├── about-stepping-hero/
│   │       ├── admin/             # AdminDashboard & admin.css
│   │       ├── preloader/         # Preloader component & CSS module
│   │       └── *.tsx / *.css / *.ts
│   ├── .dev.vars                  # Local secrets (gitignored)
│   ├── .env.local                 # Local env (gitignored)
│   ├── eslint.config.mjs
│   ├── next.config.ts             # Points outputFileTracingRoot & turbopack.root at repo root
│   ├── open-next.config.ts
│   ├── package.json               # App dependencies & scripts
│   ├── tsconfig.json              # @frontend/*, @backend/*, @shared/*, @data/*
│   └── wrangler.jsonc             # migrations_dir: "../backend/migrations"
├── backend/                       # Server-only logic, D1 migrations, seed data & scripts (@backend/*)
│   ├── auth/                      # Session tokens, cookies, CSRF, login rate limits (admin-auth.ts)
│   ├── cloudflare/                # D1, R2, and Worker env accessors (cf-env.ts)
│   ├── db/                        # D1 queries, seeding, public readers & media fallback
│   │   ├── admin-store.ts
│   │   └── media-fallback.ts
│   ├── data/                      # Raw JSON seed datasets (@data/*)
│   │   ├── bds.json
│   │   ├── blog-posts.json
│   │   ├── colleges.json
│   │   ├── courses.json
│   │   ├── engineering.json
│   │   └── mbbs.json
│   ├── migrations/                # Ordered Cloudflare D1 SQL migrations
│   │   ├── 0001_initial.sql
│   │   ├── 0002_seed.sql
│   │   ├── 0003_college_courses.sql
│   │   └── 0004_media_chunks.sql
│   └── scripts/                   # Maintenance scripts
│       └── seed-d1.mjs
├── shared/                        # Runtime-agnostic code & static metadata (@shared/*)
│   ├── data/                      # abroad.ts, banners.ts, college-lookup.ts, regions.ts, site.json
│   ├── seo.ts                     # Shared Next.js Metadata helper
│   ├── validation.ts              # Zod schemas shared by forms & API routes
│   └── whatsapp.ts                # WhatsApp deep-link builders
├── package.json                   # Root workspace scripts (dev, build, lint, cf:build, cf:deploy, db:seed)
├── package-lock.json
├── ADMIN_SETUP.md
├── PROJECT_DOCUMENTATION.md
├── README.md
└── STRUCTURE.md
```

---

## Path Aliases (`frontend/tsconfig.json`)

| Alias | Resolves To | Purpose |
| :--- | :--- | :--- |
| `@frontend/*` | `frontend/src/*` | UI components, client helpers, App Router |
| `@backend/*` | `backend/*` | Server-only Cloudflare bindings, auth, D1 data access |
| `@shared/*` | `shared/*` | Validation, banner defaults, WhatsApp helpers, static metadata |
| `@data/*` | `backend/data/*` | Raw JSON seed datasets |
| `@/*` | `frontend/src/*` | Fallback root alias |

---

## Import Boundary Rules

- **`frontend/**`**
  - May import from `@frontend/*` and `@shared/*` (and **type-only** `import type` from `@backend/*`).
  - `frontend/src/app/**` connects `@backend/*` server loaders and API handlers to `@frontend/components/*`.
- **`backend/**`**
  - May import from `@backend/*`, `@shared/*`, and `@data/*`.
  - Must **not** import from `@frontend/*`.
- **`shared/**`**
  - May import from `@shared/*` and `@data/*` (plus `import type` only).
  - Must stay runtime-agnostic (no Cloudflare bindings, no `next/headers`, no React DOM hooks).

---

## Common Commands (run from repo root)

```powershell
npm run dev         # Start local Next.js dev server
npm run lint        # Run ESLint in frontend/
npm run build       # Build Next.js production bundle
npm run db:seed     # Regenerate backend/migrations/0002_seed.sql
npm run cf:build    # Build OpenNext Cloudflare Worker bundle
npm run cf:deploy   # Deploy Worker to Cloudflare
```

### Windows OneDrive Deploy (path-length workaround)

Map `X:` to the **repo root** (not `frontend/`) so `../backend`, `../shared`, and `../node_modules` resolve under `X:\`:

```powershell
subst X: "C:\Users\BAHRATHRAJ M\OneDrive\Documents\NooSpace\futurestep"
Push-Location X:\frontend
npx opennextjs-cloudflare build
npx opennextjs-cloudflare deploy
Pop-Location
subst X: /d
```
