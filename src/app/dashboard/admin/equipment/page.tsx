import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { AdminEquipmentView } from "@/components/dashboard/admin/admin-equipment-view";
import { fetchAdminEquipmentServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "All Equipment Moderation — Admin Dashboard",
  description:
    "Approve, reject, update, and remove Rentora equipment listings across all six categories.",
};

async function AdminEquipmentServer() {
  const ctx = await requireRole("admin", "/dashboard/admin/equipment");
  const res = await fetchAdminEquipmentServer(ctx.token, { limit: 100 });

  return (
    <AdminEquipmentView initialItems={res.items} apiError={res.error} />
  );
}

export default function AdminEquipmentPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <AdminEquipmentServer />
    </Suspense>
  );
}
