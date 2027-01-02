import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { CustomerRentalsView } from "@/components/dashboard/customer/customer-rentals-view";
import {
  fetchMyBookingsServer,
  fetchMyFavoritesServer,
  requireRole,
} from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "Customer Dashboard — My Rentals",
  description:
    "Track active equipment rentals, review rental schedules, inspect BDT receipts, and manage bookings in your Rentora Customer Dashboard.",
};

async function CustomerRentalsServer() {
  const ctx = await requireRole("customer", "/dashboard/customer");

  const [bookingsRes, favsRes] = await Promise.all([
    fetchMyBookingsServer(ctx.token, { limit: 100 }),
    fetchMyFavoritesServer(ctx.token),
  ]);

  return (
    <CustomerRentalsView
      user={ctx.user}
      bookings={bookingsRes.bookings}
      favoritesCount={favsRes.ids.length}
      apiError={bookingsRes.error}
    />
  );
}

export default function CustomerDashboardPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <CustomerRentalsServer />
    </Suspense>
  );
}
