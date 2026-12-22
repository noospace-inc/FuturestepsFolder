import { requireAdminSession } from "@backend/auth/admin-auth";
import { getDb } from "@backend/cloudflare/cf-env";

export async function GET(request: Request) {
  const session = await requireAdminSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  if (q.length < 2) return Response.json({ leads: [], colleges: [], blogPosts: [] });

  const db = await getDb();
  if (!db) return Response.json({ leads: [], colleges: [], blogPosts: [] });

  const like = `%${q}%`;
  const canLeads = session.role === "super_admin" || session.role === "counsellor";
  const canContent = session.role === "super_admin" || session.role === "content_editor";

  const [leadsRes, collegesRes, blogRes] = await Promise.all([
    canLeads
      ? db
          .prepare("SELECT id, name, phone, course, status FROM leads WHERE LOWER(name) LIKE ? OR LOWER(phone) LIKE ? OR LOWER(email) LIKE ? LIMIT 8")
          .bind(like, like, like)
          .all()
      : Promise.resolve({ results: [] }),
    canContent
      ? db
          .prepare("SELECT id, course_slug, name, city FROM colleges WHERE LOWER(name) LIKE ? OR LOWER(city) LIKE ? LIMIT 8")
          .bind(like, like)
          .all()
      : Promise.resolve({ results: [] }),
    canContent
      ? db
          .prepare("SELECT slug, title, category, status FROM blog_posts WHERE LOWER(title) LIKE ? OR LOWER(excerpt) LIKE ? LIMIT 8")
          .bind(like, like)
          .all()
      : Promise.resolve({ results: [] }),
  ]);

  return Response.json({
    leads: leadsRes.results ?? [],
    colleges: collegesRes.results ?? [],
    blogPosts: blogRes.results ?? [],
  });
}
