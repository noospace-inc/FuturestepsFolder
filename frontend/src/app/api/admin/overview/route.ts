import { requireAdminSession } from "@backend/auth/admin-auth";
import { getAdminState } from "@backend/db/admin-store";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const state = await getAdminState();
  const isContentOnly = session.role === "content_editor";
  const isCounsellor = session.role === "counsellor";

  return Response.json({
    id: session.id,
    username: session.username,
    name: session.name,
    role: session.role,
    enquiries: isContentOnly ? [] : state.enquiries,
    partners: isContentOnly ? [] : state.partners,
    colleges: isCounsellor ? {} : state.colleges,
    courses: isCounsellor ? [] : state.courses,
    blogPosts: isCounsellor ? [] : state.blogPosts,
    settings: session.role === "super_admin" ? state.settings : null,
  });
}
