"use client";

import * as React from "react";
import { CalendarCheck2, Heart, User } from "lucide-react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";
import { useAppStore } from "@/providers/app-store-provider";

export function CustomerDashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, bookings, favoriteIds } = useAppStore();

  const myRentalsCount = React.useMemo(() => {
    if (!user) return 0;
    const emailLower = user.email.toLowerCase();
    return bookings.filter(
      (bk) =>
        bk.customerId === user.id ||
        bk.customerEmail.toLowerCase() === emailLower
    ).length;
  }, [bookings, user]);

  const navItems: DashboardNavItem[] = [
    {
      href: "/dashboard/customer",
      label: "My Rentals",
      icon: CalendarCheck2,
      badge: myRentalsCount,
      exact: true,
    },
    {
      href: "/dashboard/customer/favorites",
      label: "Favorites",
      icon: Heart,
      badge: favoriteIds.length,
    },
    {
      href: "/dashboard/customer/profile",
      label: "My Profile",
      icon: User,
    },
  ];

  return (
    <DashboardShell
      allowedRole="customer"
      portalTitle="Customer Dashboard"
      portalSubtitle="Manage active rentals, BDT receipts, saved favorites, and account details"
      navItems={navItems}
    >
      {children}
    </DashboardShell>
  );
}
