import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ProfileSettingsView } from "@/components/dashboard/profile-settings-view";
import { fetchUserProfileServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "My Profile — Customer Dashboard",
  description:
    "Update your Rentora account name, profile avatar, phone number, and default delivery address.",
};

async function CustomerProfileServer() {
  const ctx = await requireRole("customer", "/dashboard/customer/profile");
  const { profile } = await fetchUserProfileServer(ctx.token, ctx.user);

  return <ProfileSettingsView initialProfile={profile ?? ctx.user} />;
}

export default function CustomerProfilePage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <CustomerProfileServer />
    </Suspense>
  );
}
