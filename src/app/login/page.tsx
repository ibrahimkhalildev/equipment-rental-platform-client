import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your Rentora account to manage equipment rentals, favorites, fleet listings, and analytics.",
};

function LoginFallback() {
  return (
    <div className="rentora-container py-14">
      <div className="mx-auto h-[540px] max-w-5xl animate-pulse rounded-3xl border border-border bg-card" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <PublicShell>
      <Suspense fallback={<LoginFallback />}>
        <LoginForm />
      </Suspense>
    </PublicShell>
  );
}
