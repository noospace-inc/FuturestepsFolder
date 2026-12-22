import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(scriptDir, "..");
const repoRoot = path.resolve(backendDir, "..");
const collegesData = JSON.parse(fs.readFileSync(path.join(backendDir, "data/colleges.json"), "utf8"));
const coursesData = JSON.parse(fs.readFileSync(path.join(backendDir, "data/courses.json"), "utf8"));
const blogData = JSON.parse(fs.readFileSync(path.join(backendDir, "data/blog-posts.json"), "utf8"));
const siteData = JSON.parse(fs.readFileSync(path.join(repoRoot, "shared/data/site.json"), "utf8"));

const esc = (v) => `'${String(v ?? "").replace(/'/g, "''")}'`;
const now = new Date().toISOString();
const lines = [
  "-- Migration 0002: Idempotent Seed Data (colleges, courses, blog_posts, site_settings)",
  "",
];

for (const c of coursesData) {
  lines.push(
    `INSERT OR IGNORE INTO courses (slug, name, category, duration, eligibility, entrance, summary, subprogrammes) VALUES (${esc(c.slug)}, ${esc(c.name)}, ${esc(c.category)}, ${esc(c.duration)}, ${esc(c.eligibility)}, ${esc(c.entrance)}, ${esc(c.summary)}, ${esc(JSON.stringify(c["sub-programmes"] ?? []))});`
  );
}

lines.push("");

for (const [bucketKey, bucket] of Object.entries(collegesData)) {
  const list = bucket.colleges || [];
  for (let i = 0; i < list.length; i += 1) {
    const col = list[i];
    const id = col.id || `${bucketKey}-${i + 1}`;
    const details = {
      programme: bucket.programme,
      category: col.category || "",
      counselling: col.counselling || "",
      zone: col.zone || "",
      info: col.info || [],
      note: col.note || "",
    };
    lines.push(
      `INSERT OR IGNORE INTO colleges (id, course_slug, name, sector, state, city, fees, logo, photo, details, subprogrammes, active, updated_at) VALUES (${esc(id)}, ${esc(bucketKey)}, ${esc(col.name)}, ${esc(col.type || "Private")}, ${esc(col.state || "Tamil Nadu")}, ${esc(col.city || "")}, ${esc(col.fees || "")}, ${esc(col.logo || "")}, ${esc(col.photo || "")}, ${esc(JSON.stringify(details))}, ${esc(JSON.stringify(col.programmes || []))}, 1, ${esc(now)});`
    );
  }
}

lines.push("");

for (let i = 0; i < blogData.length; i += 1) {
  const p = blogData[i];
  const id = `post-${p.slug}`;
  lines.push(
    `INSERT OR IGNORE INTO blog_posts (id, slug, title, category, excerpt, body, cover_image, status, published_at, updated_at) VALUES (${esc(id)}, ${esc(p.slug)}, ${esc(p.title)}, ${esc(p.category)}, ${esc(p.excerpt)}, ${esc(p.body)}, '', 'published', ${esc(p.date || now)}, ${esc(now)});`
  );
}

lines.push("");
const settingsPayload = {
  ...siteData,
  logoUrl: "/images/Logo copy.png",
  emblemUrl: "/images/logo-emblem.png",
};
lines.push(
  `INSERT OR IGNORE INTO site_settings (key, value) VALUES ('site_config', ${esc(JSON.stringify(settingsPayload))});`
);

const outPath = path.join(backendDir, "migrations/0002_seed.sql");
fs.writeFileSync(outPath, lines.join("\n") + "\n", "utf8");
console.log(`Generated ${outPath} with ${lines.length} lines.`);
