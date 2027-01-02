import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { OwnerMyEquipmentView } from "@/components/dashboard/owner/owner-my-equipment-view";
import { fetchOwnerEquipmentServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "My Equipment — Owner Dashboard",
  description:
    "Manage your listed equipment rates, available quantities, and approval statuses in Rentora.",
};

async function OwnerMyEquipmentServer() {
  const ctx = await requireRole("owner", "/dashboard/owner/my-equipment");
  const res = await fetchOwnerEquipmentServer(ctx.token, { limit: 100 });

  return (
    <OwnerMyEquipmentView initialItems={res.items} apiError={res.error} />
  );
}

export default function OwnerMyEquipmentPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <OwnerMyEquipmentServer />
    </Suspense>
  );
}
