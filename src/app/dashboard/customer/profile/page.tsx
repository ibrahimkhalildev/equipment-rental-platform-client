import type { Metadata } from "next";
import { ProfileSettingsView } from "@/components/dashboard/profile-settings-view";

export const instant = false;

export const metadata: Metadata = {
  title: "My Profile — Customer Dashboard",
  description:
    "Update your Rentora account name, profile avatar, phone number, and default delivery address.",
};

export default function CustomerProfilePage() {
  return <ProfileSettingsView />;
}
