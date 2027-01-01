import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/public-shell";
import { ContactView } from "@/components/contact/contact-view";

export const metadata: Metadata = {
  title: "Contact & Dispatch Support",
  description:
    "Contact Rentora's dispatch and support desk for active booking help, multi-unit equipment quotes, owner onboarding, or Stripe billing support.",
};

export default function ContactPage() {
  return (
    <PublicShell>
      <ContactView />
    </PublicShell>
  );
}
