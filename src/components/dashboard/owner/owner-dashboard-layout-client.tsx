"use client";

import * as React from "react";
import {
  BarChart3,
  CalendarClock,
  Package,
  PlusCircle,
  User,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";
import { useAppStore } from "@/providers/app-store-provider";

export function OwnerDashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, equipment, bookings } = useAppStore();

  const myEquipmentCount = React.useMemo(() => {
    if (!user) return 0;
    const emailLower = user.email.toLowerCase();
    return equipment.filter(
      (eq) =>
        eq.owner.id === user.id ||
        eq.owner.email.toLowerCase() === emailLower
    ).length;
  }, [equipment, user]);

  const myRentalsCount = React.useMemo(() => {
    if (!user) return 0;
    const emailLower = user.email.toLowerCase();
    return bookings.filter(
      (bk) =>
        bk.ownerId === user.id ||
        bk.ownerEmail.toLowerCase() === emailLower
    ).length;
  }, [bookings, user]);

  const navItems: DashboardNavItem[] = [
    {
      href: "/dashboard/owner",
      label: "Analytics Overview",
      icon: BarChart3,
      exact: true,
    },
    {
      href: "/dashboard/owner/add-equipment",
      label: "Add Equipment",
      icon: PlusCircle,
    },
    {
      href: "/dashboard/owner/my-equipment",
      label: "My Equipment",
      icon: Package,
      badge: myEquipmentCount,
    },
    {
      href: "/dashboard/owner/rentals",
      label: "My Equipment Rental",
      icon: CalendarClock,
      badge: myRentalsCount,
    },
    {
      href: "/dashboard/owner/profile",
      label: "My Profile",
      icon: User,
    },
  ];

  return (
    <DashboardShell
      allowedRole="owner"
      portalTitle="Owner Dashboard"
      portalSubtitle="Monitor BDT fleet earnings, publish new equipment, and track customer rentals"
      navItems={navItems}
    >
      {children}
    </DashboardShell>
  );
}
