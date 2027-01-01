"use client";

import * as React from "react";
import {
  BarChart3,
  CalendarClock,
  Package,
  User,
  Users,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";
import { useAppStore } from "@/providers/app-store-provider";

export function AdminDashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { users, equipment, bookings } = useAppStore();

  const pendingApprovals = React.useMemo(
    () => equipment.filter((eq) => eq.status === "Pending").length,
    [equipment]
  );

  const navItems: DashboardNavItem[] = [
    {
      href: "/dashboard/admin",
      label: "Analytics Overview",
      icon: BarChart3,
      exact: true,
    },
    {
      href: "/dashboard/admin/users",
      label: "All Users",
      icon: Users,
      badge: users.length,
    },
    {
      href: "/dashboard/admin/equipment",
      label: "All Equipment",
      icon: Package,
      badge: pendingApprovals > 0 ? pendingApprovals : undefined,
    },
    {
      href: "/dashboard/admin/rentals",
      label: "All Rentals",
      icon: CalendarClock,
      badge: bookings.length,
    },
    {
      href: "/dashboard/admin/profile",
      label: "My Profile",
      icon: User,
    },
  ];

  return (
    <DashboardShell
      allowedRole="admin"
      portalTitle="Admin Dashboard"
      portalSubtitle="Platform-wide analytics, user role controls, listing moderation, and BDT booking oversight"
      navItems={navItems}
    >
      {children}
    </DashboardShell>
  );
}
