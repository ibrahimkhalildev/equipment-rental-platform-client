import type { Metadata } from "next";
import { CustomerRentalsView } from "@/components/dashboard/customer/customer-rentals-view";

export const instant = false;

export const metadata: Metadata = {
  title: "Customer Dashboard — My Rentals",
  description:
    "Track active equipment rentals, review rental schedules, inspect BDT receipts, and manage bookings in your Rentora Customer Dashboard.",
};

export default function CustomerDashboardPage() {
  return <CustomerRentalsView />;
}
