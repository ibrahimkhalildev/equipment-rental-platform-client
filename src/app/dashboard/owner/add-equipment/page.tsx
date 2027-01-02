import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { OwnerAddEquipmentView } from "@/components/dashboard/owner/owner-add-equipment-view";
import { fetchUserProfileServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "Add Equipment — Owner Dashboard",
  description:
    "Publish new commercial equipment with BDT rates, stock quantities, rental terms, and imgbb photos on Rentora.",
};

async function OwnerAddEquipmentServer() {
  const ctx = await requireRole("owner", "/dashboard/owner/add-equipment");
  const { profile } = await fetchUserProfileServer(ctx.token, ctx.user);

  return <OwnerAddEquipmentView user={profile ?? ctx.user} />;
}

export default function OwnerAddEquipmentPage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <OwnerAddEquipmentServer />
    </Suspense>
  );
}
