import * as React from "react";
import { Suspense } from "react";
import { DashboardLoadingSkeleton } from "@/components/dashboard/dashboard-skeleton";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";
import {
  fetchMyBookingsServer,
  fetchMyFavoritesServer,
  requireRole,
} from "@/lib/server-auth";

async function CustomerDashboardShellServer({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("customer", "/dashboard/customer");

  const [bookingsRes, favoritesRes] = await Promise.all([
    fetchMyBookingsServer(ctx.token, { limit: 1 }),
    fetchMyFavoritesServer(ctx.token),
  ]);

  const navItems: DashboardNavItem[] = [
    {
      href: "/dashboard/customer",
      label: "My Rentals",
      icon: "calendar-check",
      badge: bookingsRes.pagination.total,
      exact: true,
    },
    {
      href: "/dashboard/customer/favorites",
      label: "Favorites",
      icon: "heart",
      badge: favoritesRes.ids.length,
    },
    {
      href: "/dashboard/customer/profile",
      label: "My Profile",
      icon: "user",
    },
  ];

  return (
    <DashboardShell
      user={ctx.user}
      allowedRole="customer"
      portalTitle="Customer Dashboard"
      portalSubtitle="Manage active rentals, BDT receipts, saved favorites, and account details"
      navItems={navItems}
      backendAuthError={ctx.backendAuthError}
    >
      {children}
    </DashboardShell>
  );
}

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <CustomerDashboardShellServer>{children}</CustomerDashboardShellServer>
    </Suspense>
  );
}
