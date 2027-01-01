import type { Metadata } from "next";
import { ProfileSettingsView } from "@/components/dashboard/profile-settings-view";

export const instant = false;

export const metadata: Metadata = {
  title: "My Profile — Admin Dashboard",
  description:
    "Manage your Rentora Administrator profile details, avatar, phone, and address.",
};

export default function AdminProfilePage() {
  return <ProfileSettingsView />;
}
