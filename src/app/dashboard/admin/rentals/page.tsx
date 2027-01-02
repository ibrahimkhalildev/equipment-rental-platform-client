import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { AdminRentalsView } from "@/components/dashboard/admin/admin-rentals-view";
import { fetchAdminRentalsServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "All Rentals — Admin Dashboard",
  description:
    "Inspect platform-wide customer-to-owner equipment rentals, BDT payments, and booking statuses.",
};

async function AdminRentalsServer() {
  const ctx = await requireRole("admin", "/dashboard/admin/rentals");
  const res = await fetchAdminRentalsServer(ctx.token, { limit: 100 });

  return (
    <AdminRentalsView initialBookings={res.bookings} apiError={res.error} />
  );
}

export default function AdminRentalsPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <AdminRentalsServer />
    </Suspense>
  );
}
