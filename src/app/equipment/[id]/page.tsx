import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, ArrowLeft, Package } from "lucide-react";
import { cn } from "cn";
import { PublicShell } from "@/components/layout/public-shell";
import {
  EquipmentDetailSkeleton,
  EquipmentDetailView,
} from "@/components/equipment/equipment-detail-view";
import { buttonVariants } from "@/components/ui/button";
import { fetchEquipmentList } from "@/lib/api-server";
import {
  fetchEquipmentByIdServer,
  fetchMyFavoritesServer,
  requireAuth,
} from "@/lib/server-auth";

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
  const equipmentId = decodeURIComponent(id);

  // Private route guard enforced server-side (never bounces authenticated users on reload)
  const authCtx = await requireAuth(`/equipment/${encodeURIComponent(equipmentId)}`);

  const [detailRes, favs] = await Promise.all([
    fetchEquipmentByIdServer(equipmentId, authCtx.token),
    fetchMyFavoritesServer(authCtx.token),
  ]);

  if (!detailRes.item) {
    const isAuthBridgeIssue = Boolean(authCtx.backendAuthError);
    return (
      <section className="py-20">
        <div className="rentora-container">
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
            <span className="mx-auto flex size-13 items-center justify-center rounded-2xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
              {isAuthBridgeIssue ? (
                <AlertTriangle className="size-6" />
              ) : (
                <Package className="size-6" />
              )}
            </span>
            <h1 className="mt-4 font-heading text-2xl font-extrabold text-foreground">
              {isAuthBridgeIssue
                ? "Backend Authorization Unavailable"
                : "Equipment Listing Not Found"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {isAuthBridgeIssue ? (
                authCtx.backendAuthError
              ) : (
                <>
                  We couldn&apos;t load equipment with ID{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold text-foreground">
                    {equipmentId}
                  </code>
                  . {detailRes.error || "It may have been removed or moved."}
                </>
              )}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/equipment"
                className={cn(
                  buttonVariants({ variant: "lime", size: "default" }),
                  "rounded-xl font-bold"
                )}
              >
                <ArrowLeft className="size-4" />
                Back to All Equipment
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const relatedRes = await fetchEquipmentList({
    category: detailRes.item.category,
    limit: 4,
  });
  const relatedItems = relatedRes.items
    .filter((eq) => eq.id !== detailRes.item!.id)
    .slice(0, 3);

  return (
    <EquipmentDetailView
      item={detailRes.item}
      user={authCtx.user!}
      initialFavorited={favs.ids.includes(detailRes.item.id)}
      relatedItems={relatedItems}
    />
  );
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
