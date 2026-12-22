import type { Metadata } from "next";
import { AdminDashboard } from "@frontend/components/admin/admin-dashboard";
import { getAdminSession } from "@backend/auth/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  return <AdminDashboard initialAuthenticated={Boolean(session)} />;
}
