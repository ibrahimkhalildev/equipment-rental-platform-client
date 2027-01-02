import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { AdminUsersView } from "@/components/dashboard/admin/admin-users-view";
import { fetchAdminUsersServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "All Users — Admin Dashboard",
  description:
    "Manage Rentora user accounts, update roles between customer, owner, and admin, and oversee access.",
};

async function AdminUsersServer() {
  const ctx = await requireRole("admin", "/dashboard/admin/users");
  const res = await fetchAdminUsersServer(ctx.token, { limit: 100 });

  return (
    <AdminUsersView
      currentAdminId={ctx.user.id}
      initialUsers={res.users}
      apiError={res.error}
    />
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <AdminUsersServer />
    </Suspense>
  );
}
