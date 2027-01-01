import type { Metadata } from "next";
import { ProfileSettingsView } from "@/components/dashboard/profile-settings-view";

export const instant = false;

export const metadata: Metadata = {
  title: "My Profile — Owner Dashboard",
  description:
    "View and update your Rentora Owner account profile, avatar, phone number, and depot address.",
};

export default function OwnerProfilePage() {
  return <ProfileSettingsView />;
}
