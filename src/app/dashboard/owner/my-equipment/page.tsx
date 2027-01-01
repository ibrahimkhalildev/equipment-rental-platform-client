import type { Metadata } from "next";
import { OwnerMyEquipmentView } from "@/components/dashboard/owner/owner-my-equipment-view";

export const instant = false;

export const metadata: Metadata = {
  title: "My Equipment — Owner Dashboard",
  description:
    "Manage your listed equipment rates, available quantities, and approval statuses in Rentora.",
};

export default function OwnerMyEquipmentPage() {
  return <OwnerMyEquipmentView />;
}
