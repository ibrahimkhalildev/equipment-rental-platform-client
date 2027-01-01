import type { Metadata } from "next";
import { AdminRentalsView } from "@/components/dashboard/admin/admin-rentals-view";

export const instant = false;

export const metadata: Metadata = {
  title: "All Rentals — Admin Dashboard",
  description:
    "Inspect platform-wide customer-to-owner equipment rentals, BDT payments, and booking statuses.",
};

export default function AdminRentalsPage() {
  return <AdminRentalsView />;
}
