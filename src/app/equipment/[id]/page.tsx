import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import {
  EquipmentDetailSkeleton,
  EquipmentDetailView,
} from "@/components/equipment/equipment-detail-view";

export const metadata: Metadata = {
  title: "Equipment Details",
  description:
    "Inspect full equipment specifications, available stock, verified owner details, and rental terms, or book securely via Stripe Checkout on Rentora.",
};

async function EquipmentDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EquipmentDetailView equipmentId={decodeURIComponent(id)} />;
}

export default function EquipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<EquipmentDetailSkeleton />}>
        <EquipmentDetailLoader params={params} />
      </Suspense>
    </PublicShell>
  );
}
