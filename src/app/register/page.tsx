import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create your Rentora account with email or Google to browse equipment specs, save favorites, book rentals, and pay securely via Stripe Checkout.",
};

function RegisterFallback() {
  return (
    <div className="rentora-container py-14">
      <div className="mx-auto h-[620px] max-w-5xl animate-pulse rounded-3xl border border-border bg-card" />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <PublicShell>
      <Suspense fallback={<RegisterFallback />}>
        <RegisterForm />
      </Suspense>
    </PublicShell>
  );
}
