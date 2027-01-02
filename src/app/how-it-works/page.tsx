import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { HowItWorksView } from "@/components/how-it-works/how-it-works-view";
import { fetchFeaturedEquipment } from "@/lib/api-server";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "See step-by-step how Rentora works for renters and equipment owners—from verified search and live stock checks to Stripe Checkout and fleet analytics.",
};

async function HowItWorksServer() {
  const featured = await fetchFeaturedEquipment();
  return <HowItWorksView equipment={featured} />;
}

export default function HowItWorksPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="min-h-screen animate-pulse bg-muted/20" />}>
        <HowItWorksServer />
      </Suspense>
    </PublicShell>
  );
}
