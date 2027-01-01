import type { Metadata } from "next";
import { CustomerFavoritesView } from "@/components/dashboard/customer/customer-favorites-view";

export const instant = false;

export const metadata: Metadata = {
  title: "Saved Favorites — Customer Dashboard",
  description:
    "Manage your saved Rentora equipment shortlist and jump directly to full details and booking.",
};

export default function CustomerFavoritesPage() {
  return <CustomerFavoritesView />;
}
