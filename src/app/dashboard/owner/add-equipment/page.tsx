import type { Metadata } from "next";
import { OwnerAddEquipmentView } from "@/components/dashboard/owner/owner-add-equipment-view";

export const instant = false;

export const metadata: Metadata = {
  title: "Add Equipment — Owner Dashboard",
  description:
    "Publish new commercial equipment with BDT rates, stock quantities, rental terms, and imgbb photos on Rentora.",
};

export default function OwnerAddEquipmentPage() {
  return <OwnerAddEquipmentView />;
}
