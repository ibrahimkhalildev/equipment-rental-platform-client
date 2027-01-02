import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { AboutView } from "@/components/about/about-view";
import { fetchCategories } from "@/lib/api-server";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how Rentora connects verified equipment owners with contractors, studios, warehouses, and event teams across Bangladesh—engineered by UpperCodes IT Solution.",
};

async function AboutServer() {
  const categories = await fetchCategories();
  return <AboutView categories={categories} />;
}

export default function AboutPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="min-h-screen animate-pulse bg-muted/20" />}>
        <AboutServer />
      </Suspense>
    </PublicShell>
  );
}
