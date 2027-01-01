import type { Metadata } from "next";
import { OwnerAnalyticsView } from "@/components/dashboard/owner/owner-analytics-view";

export const instant = false;

export const metadata: Metadata = {
  title: "Owner Dashboard — Analytics Overview",
  description:
    "Track total listed equipment, completed rentals, total BDT earnings, and monthly performance charts in your Rentora Owner Dashboard.",
};

export default function OwnerDashboardPage() {
  return <OwnerAnalyticsView />;
}
