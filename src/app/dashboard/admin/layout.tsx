import * as React from "react";
import { Suspense } from "react";
import { DashboardLoadingSkeleton } from "@/components/dashboard/dashboard-skeleton";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";
import { fetchAdminAnalyticsServer, requireRole } from "@/lib/server-auth";

async function AdminDashboardShellServer({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("admin", "/dashboard/admin");
  const analyticsRes = await fetchAdminAnalyticsServer(ctx.token);
  const analytics = analyticsRes.analytics;

  const navItems: DashboardNavItem[] = [
    {
      href: "/dashboard/admin",
      label: "Analytics Overview",
      icon: "bar-chart",
      exact: true,
    },
    {
      href: "/dashboard/admin/users",
      label: "All Users",
      icon: "users",
      badge: analytics?.totalUsers,
    },
    {
      href: "/dashboard/admin/equipment",
      label: "All Equipment",
      icon: "package",
      badge:
        analytics && analytics.pendingApprovals > 0
          ? analytics.pendingApprovals
          : undefined,
    },
    {
      href: "/dashboard/admin/rentals",
      label: "All Rentals",
      icon: "calendar-clock",
      badge: analytics?.totalBookings,
    },
    {
      href: "/dashboard/admin/profile",
      label: "My Profile",
      icon: "user",
    },
  ];

  return (
    <DashboardShell
      user={ctx.user}
      allowedRole="admin"
      portalTitle="Admin Dashboard"
      portalSubtitle="Platform-wide analytics, user role controls, listing moderation, and BDT booking oversight"
      navItems={navItems}
      backendAuthError={ctx.backendAuthError}
    >
      {children}
    </DashboardShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <AdminDashboardShellServer>{children}</AdminDashboardShellServer>
    </Suspense>
  );
}
