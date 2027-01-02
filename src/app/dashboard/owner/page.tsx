import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { OwnerAnalyticsView } from "@/components/dashboard/owner/owner-analytics-view";
import {
  fetchOwnerAnalyticsServer,
  fetchOwnerBookingsServer,
  fetchOwnerEquipmentServer,
  requireRole,
} from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "Owner Dashboard — Analytics Overview",
  description:
    "Track total listed equipment, completed rentals, total BDT earnings, and monthly performance charts in your Rentora Owner Dashboard.",
};

async function OwnerAnalyticsServer() {
  const ctx = await requireRole("owner", "/dashboard/owner");

  const [analyticsRes, equipRes, bookingsRes] = await Promise.all([
    fetchOwnerAnalyticsServer(ctx.token),
    fetchOwnerEquipmentServer(ctx.token, { limit: 100 }),
    fetchOwnerBookingsServer(ctx.token, { limit: 10 }),
  ]);

  return (
    <OwnerAnalyticsView
      user={ctx.user}
      analytics={analyticsRes.analytics}
      myEquipment={equipRes.items}
      recentOrders={bookingsRes.bookings.slice(0, 5)}
      totalBookingsCount={bookingsRes.pagination.total}
      apiError={analyticsRes.error ?? equipRes.error ?? bookingsRes.error}
    />
  );
}

export default function OwnerDashboardPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <OwnerAnalyticsServer />
    </Suspense>
  );
}
