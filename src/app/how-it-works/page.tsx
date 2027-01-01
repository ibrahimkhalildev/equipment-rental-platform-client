import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
import { HowItWorksView } from "@/components/how-it-works/how-it-works-view";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "See step-by-step how Rentora works for renters and equipment owners—from verified search and live stock checks to Stripe Checkout and fleet analytics.",
};

export default function HowItWorksPage() {
  return (
    <PublicShell>
      <HowItWorksView />
    </PublicShell>
  );
}
