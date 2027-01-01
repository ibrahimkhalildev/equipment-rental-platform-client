import * as React from "react";
import { AdminDashboardLayoutClient } from "@/components/dashboard/admin/admin-dashboard-layout-client";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminDashboardLayoutClient>{children}</AdminDashboardLayoutClient>;
}
