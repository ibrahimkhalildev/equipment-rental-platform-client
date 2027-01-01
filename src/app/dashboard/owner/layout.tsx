import * as React from "react";
import { OwnerDashboardLayoutClient } from "@/components/dashboard/owner/owner-dashboard-layout-client";

export default function OwnerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OwnerDashboardLayoutClient>{children}</OwnerDashboardLayoutClient>;
}
