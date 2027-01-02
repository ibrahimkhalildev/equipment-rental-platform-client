import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ProfileSettingsView } from "@/components/dashboard/profile-settings-view";
import { fetchUserProfileServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "My Profile — Owner Dashboard",
  description:
    "View and update your Rentora Owner account profile, avatar, phone number, and depot address.",
};

async function OwnerProfileServer() {
  const ctx = await requireRole("owner", "/dashboard/owner/profile");
  const { profile } = await fetchUserProfileServer(ctx.token, ctx.user);

  return <ProfileSettingsView initialProfile={profile ?? ctx.user} />;
}

export default function OwnerProfilePage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <OwnerProfileServer />
    </Suspense>
  );
}
