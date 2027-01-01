import type { Metadata } from "next";
import { OwnerRentalsView } from "@/components/dashboard/owner/owner-rentals-view";

export const instant = false;

export const metadata: Metadata = {
  title: "My Equipment Rental — Owner Dashboard",
  description:
    "Inspect customer bookings, site delivery details, BDT payments, and manage rental handover statuses.",
};

export default function OwnerRentalsPage() {
  return <OwnerRentalsView />;
}
