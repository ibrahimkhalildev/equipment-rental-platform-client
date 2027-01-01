import * as React from "react";
import { CustomerDashboardLayoutClient } from "@/components/dashboard/customer/customer-dashboard-layout-client";

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CustomerDashboardLayoutClient>{children}</CustomerDashboardLayoutClient>
  );
}
