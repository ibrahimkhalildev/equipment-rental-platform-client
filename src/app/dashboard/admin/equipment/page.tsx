import type { Metadata } from "next";
import { AdminEquipmentView } from "@/components/dashboard/admin/admin-equipment-view";

export const instant = false;

export const metadata: Metadata = {
  title: "All Equipment Moderation — Admin Dashboard",
  description:
    "Approve, reject, update, and remove Rentora equipment listings across all six categories.",
};

export default function AdminEquipmentPage() {
  return <AdminEquipmentView />;
}
