import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { AdminAnalyticsView } from "@/components/dashboard/admin/admin-analytics-view";
import {
  fetchAdminAnalyticsServer,
  fetchAdminEquipmentServer,
  fetchAdminUsersServer,
  requireRole,
} from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "Admin Dashboard — Platform Analytics",
  description:
    "Platform-wide Rentora analytics covering users, equipment listings, pending approvals, completed rentals, and monthly BDT revenue trends.",
};

async function AdminAnalyticsServer() {
  const ctx = await requireRole("admin", "/dashboard/admin");

  const [analyticsRes, pendingEquipRes, usersRes] = await Promise.all([
    fetchAdminAnalyticsServer(ctx.token),
    fetchAdminEquipmentServer(ctx.token, { status: "Pending", limit: 20 }),
    fetchAdminUsersServer(ctx.token, { limit: 100 }),
  ]);

  return (
    <AdminAnalyticsView
      analytics={analyticsRes.analytics}
      initialPendingItems={pendingEquipRes.items}
      users={usersRes.users}
      apiError={analyticsRes.error ?? pendingEquipRes.error ?? usersRes.error}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <AdminAnalyticsServer />
    </Suspense>
  );
}
