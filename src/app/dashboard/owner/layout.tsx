import * as React from "react";
import { Suspense } from "react";
import { DashboardLoadingSkeleton } from "@/components/dashboard/dashboard-skeleton";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";
import {
  fetchOwnerBookingsServer,
  fetchOwnerEquipmentServer,
  requireRole,
} from "@/lib/server-auth";

async function OwnerDashboardShellServer({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("owner", "/dashboard/owner");

  const [equipRes, bookingsRes] = await Promise.all([
    fetchOwnerEquipmentServer(ctx.token, { limit: 1 }),
    fetchOwnerBookingsServer(ctx.token, { limit: 1 }),
  ]);

  const navItems: DashboardNavItem[] = [
    {
      href: "/dashboard/owner",
      label: "Analytics Overview",
      icon: "bar-chart",
      exact: true,
    },
    {
      href: "/dashboard/owner/add-equipment",
      label: "Add Equipment",
      icon: "plus-circle",
    },
    {
      href: "/dashboard/owner/my-equipment",
      label: "My Equipment",
      icon: "package",
      badge: equipRes.pagination.total,
    },
    {
      href: "/dashboard/owner/rentals",
      label: "My Equipment Rental",
      icon: "calendar-clock",
      badge: bookingsRes.pagination.total,
    },
    {
      href: "/dashboard/owner/profile",
      label: "My Profile",
      icon: "user",
    },
  ];

  return (
    <DashboardShell
      user={ctx.user}
      allowedRole="owner"
      portalTitle="Owner Dashboard"
      portalSubtitle="Monitor BDT fleet earnings, publish new equipment, and track customer rentals"
      navItems={navItems}
      backendAuthError={ctx.backendAuthError}
    >
      {children}
    </DashboardShell>
  );
}

export default function OwnerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <OwnerDashboardShellServer>{children}</OwnerDashboardShellServer>
    </Suspense>
  );
}
