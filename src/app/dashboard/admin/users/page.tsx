import type { Metadata } from "next";
import { AdminUsersView } from "@/components/dashboard/admin/admin-users-view";

export const instant = false;

export const metadata: Metadata = {
  title: "All Users — Admin Dashboard",
  description:
    "Manage Rentora user accounts, update roles between customer, owner, and admin, and oversee access.",
};

export default function AdminUsersPage() {
  return <AdminUsersView />;
}
