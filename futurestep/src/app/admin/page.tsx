import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { AdminSkeleton } from "@/components/skeletons";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  const session = await getAdminSession();
  return <AdminDashboard initialAuthenticated={Boolean(session)} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <AdminGate />
    </Suspense>
  );
}
