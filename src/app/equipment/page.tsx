import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { EquipmentCatalogView } from "@/components/equipment/equipment-catalog-view";

export const metadata: Metadata = {
  title: "All Equipment Catalog",
  description:
    "Browse verified construction, photography, vehicle, agricultural, electronics, and event equipment available for daily, weekly, or monthly rental on Rentora.",
};

function CatalogFallback() {
  return (
    <div className="rentora-container py-12">
      <div className="h-32 animate-pulse rounded-2xl bg-muted" />
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-96 animate-pulse rounded-2xl border border-border bg-card"
          />
        ))}
      </div>
    </div>
  );
}

export default function AllEquipmentPage() {
  return (
    <PublicShell>
      <Suspense fallback={<CatalogFallback />}>
        <EquipmentCatalogView />
      </Suspense>
    </PublicShell>
  );
}
