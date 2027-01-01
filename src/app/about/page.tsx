import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
import { AboutView } from "@/components/about/about-view";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how Rentora connects verified equipment owners with contractors, studios, warehouses, and event teams across Bangladesh—engineered by UpperCodes IT Solution.",
};

export default function AboutPage() {
  return (
    <PublicShell>
      <AboutView />
    </PublicShell>
  );
}
