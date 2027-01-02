import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { CustomerFavoritesView } from "@/components/dashboard/customer/customer-favorites-view";
import { fetchMyFavoritesServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "Saved Favorites — Customer Dashboard",
  description:
    "Manage your saved Rentora equipment shortlist and jump directly to full details and booking.",
};

async function CustomerFavoritesServer() {
  const ctx = await requireRole("customer", "/dashboard/customer/favorites");
  const favs = await fetchMyFavoritesServer(ctx.token);

  return (
    <CustomerFavoritesView initialItems={favs.items} apiError={favs.error} />
  );
}

export default function CustomerFavoritesPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <CustomerFavoritesServer />
    </Suspense>
  );
}
