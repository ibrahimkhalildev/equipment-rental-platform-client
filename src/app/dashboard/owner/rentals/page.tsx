import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { OwnerRentalsView } from "@/components/dashboard/owner/owner-rentals-view";
import { fetchOwnerBookingsServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "My Equipment Rental — Owner Dashboard",
  description:
    "Inspect customer bookings, site delivery details, BDT payments, and manage rental handover statuses.",
};

async function OwnerRentalsServer() {
  const ctx = await requireRole("owner", "/dashboard/owner/rentals");
  const res = await fetchOwnerBookingsServer(ctx.token, { limit: 100 });

  return (
    <OwnerRentalsView initialBookings={res.bookings} apiError={res.error} />
  );
}

export default function OwnerRentalsPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <OwnerRentalsServer />
    </Suspense>
  );
}
