# Future Step Admin Panel — Setup & Deployment Guide

## 1. Create Cloudflare D1 Database & R2 Bucket

```powershell
cd frontend
npx wrangler d1 create futurestep-db
npx wrangler r2 bucket create futurestep-media
```

Copy the returned `database_id` into `frontend/wrangler.jsonc` under `d1_databases[0].database_id`.

---

## 2. Run Migrations & Idempotent Seed

### Local Development (Miniflare)
```powershell
node backend/scripts/seed-d1.mjs
cd frontend
npx wrangler d1 migrations apply futurestep-db --local
```

### Production (Remote Cloudflare D1)
```powershell
npx wrangler d1 migrations apply futurestep-db --remote
```

*(Note: `migrations/0002_seed.sql` uses `INSERT OR IGNORE`, so it is safe to run again without duplicating rows.)*

---

## 3. Set Environment Secrets

Set these three secrets on your Cloudflare Worker (never commit them to Git):

```powershell
npx wrangler secret put ADMIN_USERNAME
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put ADMIN_SESSION_SECRET
```

- `ADMIN_SESSION_SECRET`: use a random 32+ character string.
- On the **first login** to `/admin` when the `admins` table is empty, the system automatically hashes `ADMIN_PASSWORD` with PBKDF2 (`SHA-256`, `210,000` iterations) and creates the initial `super_admin` account. Subsequent logins always verify against D1.

For local `npm run dev`, put those variables in `frontend/.dev.vars` (gitignored):
```ini
ADMIN_USERNAME=admin
ADMIN_PASSWORD=YourStrongLocalPassword123!
ADMIN_SESSION_SECRET=local-dev-secret-at-least-32-characters-long
```

---

## 4. Deploy to Cloudflare Workers (Windows)

On Windows, map a virtual drive (`subst X:`) to the **repo root** so Next.js standalone `.rsc` paths stay under Windows' 260-character limit while `../backend`, `../shared`, and `../node_modules` resolve cleanly:

```powershell
subst X: "C:\Users\BAHRATHRAJ M\OneDrive\Documents\NooSpace\futurestep"
Push-Location X:\frontend
if (Test-Path .next) { cmd /c rmdir /s /q .next 2>$null }
if (Test-Path .open-next) { cmd /c rmdir /s /q .open-next 2>$null }
npx opennextjs-cloudflare build
npx opennextjs-cloudflare deploy
Pop-Location
subst X: /d
```

---

## 5. Export / Backup D1 Database

You can download a full JSON backup directly from the `/admin` topbar (`Download Backup (JSON)` as `super_admin`), or export the entire D1 SQL database via Wrangler:

```powershell
npx wrangler d1 export futurestep-db --remote --output=futurestep-d1-backup.sql
```
