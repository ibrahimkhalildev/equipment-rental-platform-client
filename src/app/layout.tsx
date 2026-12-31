import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { AppProviders } from "@/providers/app-providers";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Rentora — Rent Smart. Own Less. | Equipment Rental Marketplace",
    template: "%s | Rentora",
  },
  description:
    "Discover, compare, and book verified construction, photography, vehicle, agricultural, electronics, and event equipment with transparent pricing and Stripe checkout.",
  icons: {
    icon: [
      { url: "/images/brand/rentora-mark.png", type: "image/png" },
    ],
    shortcut: "/images/brand/rentora-mark.png",
    apple: "/images/brand/rentora-mark.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${inter.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
