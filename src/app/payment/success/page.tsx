import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { PaymentSuccessView } from "@/components/payment/payment-success-view";

export const metadata: Metadata = {
  title: "Payment Confirmed",
  description:
    "Your Rentora equipment rental booking has been paid via Stripe Checkout and recorded in your account.",
};

function PaymentSuccessFallback() {
  return (
    <div className="rentora-container py-20">
      <div className="mx-auto h-96 max-w-2xl animate-pulse rounded-3xl border border-border bg-card" />
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <PublicShell>
      <Suspense fallback={<PaymentSuccessFallback />}>
        <PaymentSuccessView />
      </Suspense>
    </PublicShell>
  );
}
