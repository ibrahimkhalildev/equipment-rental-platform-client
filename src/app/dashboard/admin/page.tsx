import type { Metadata } from "next";
import { AdminAnalyticsView } from "@/components/dashboard/admin/admin-analytics-view";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Dashboard — Platform Analytics",
  description:
    "Platform-wide Rentora analytics covering users, equipment listings, pending approvals, completed rentals, and monthly BDT revenue trends.",
};

export default function AdminDashboardPage() {
  return <AdminAnalyticsView />;
}
