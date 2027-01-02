import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSectionSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ProfileSettingsView } from "@/components/dashboard/profile-settings-view";
import { fetchUserProfileServer, requireRole } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "My Profile — Admin Dashboard",
  description:
    "Manage your Rentora Administrator profile details, avatar, phone, and address.",
};

async function AdminProfileServer() {
  const ctx = await requireRole("admin", "/dashboard/admin/profile");
  const { profile } = await fetchUserProfileServer(ctx.token, ctx.user);

  return <ProfileSettingsView initialProfile={profile ?? ctx.user} />;
}

export default function AdminProfilePage() {
  return (
    <Suspense fallback={<DashboardSectionSkeleton />}>
      <AdminProfileServer />
    </Suspense>
  );
}
