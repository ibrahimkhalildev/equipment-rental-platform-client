import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { RentoraLogo } from "@/components/brand/rentora-logo";
import { UpperCodesFooterSection } from "@/components/brand/uppercodes-brand";
import { XSocialIcon } from "@/components/brand/x-icon";
import { EQUIPMENT_CATEGORIES } from "@/data/mock-data";

export function SiteFooter() {
  return (
    <footer className="bg-[#17113B] text-white">
      <div className="rentora-container py-14">
        {/* Primary Rentora Footer Columns */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Rentora Primary Identity */}
          <div className="space-y-4">
            <RentoraLogo variant="dark" showSubtitle size="md" />
            <p className="max-w-xs text-sm leading-relaxed text-white/75">
              Rent Smart. Own Less. Verified commercial, industrial, media, and
              event equipment with transparent pricing and Stripe-protected
              booking.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rentora on X"
                className="flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/85 transition-colors hover:border-[#A7F000] hover:bg-[#A7F000] hover:text-[#17113B]"
              >
                <XSocialIcon className="size-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rentora on LinkedIn"
                className="flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/85 transition-colors hover:border-[#A7F000] hover:bg-[#A7F000] hover:text-[#17113B]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rentora on YouTube"
                className="flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/85 transition-colors hover:border-[#A7F000] hover:bg-[#A7F000] hover:text-[#17113B]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rentora on Facebook"
                className="flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/85 transition-colors hover:border-[#A7F000] hover:bg-[#A7F000] hover:text-[#17113B]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold tracking-wide text-white uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/" className="transition-colors hover:text-[#A7F000]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/equipment" className="transition-colors hover:text-[#A7F000]">
                  All Equipment Catalog
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="transition-colors hover:text-[#A7F000]">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-[#A7F000]">
                  About Rentora
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[#A7F000]">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Equipment Categories */}
          <div>
            <h3 className="font-heading text-sm font-bold tracking-wide text-white uppercase">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              {EQUIPMENT_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/equipment?category=${encodeURIComponent(category)}`}
                    className="transition-colors hover:text-[#A7F000]"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Marketplace Contact */}
          <div>
            <h3 className="font-heading text-sm font-bold tracking-wide text-white uppercase">
              Rentora Dispatch
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-[#A7F000]" />
                <a
                  href="tel:+8801932878112"
                  className="tabular-nums transition-colors hover:text-[#A7F000]"
                >
                  +880 1932-878112
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-[#A7F000]" />
                <a
                  href="mailto:rentals@rentora.com"
                  className="transition-colors hover:text-[#A7F000]"
                >
                  rentals@rentora.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#A7F000]" />
                <span>Serving Dhaka, Chattogram, Gazipur &amp; Major Industrial Zones</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Dedicated UpperCodes IT Solution Attribution Block */}
        <div className="mt-10 border-t border-white/10 pt-8">
          <UpperCodesFooterSection />
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-xs text-white/55 sm:flex-row">
          <p>&copy; 2026 Rentora Equipment Rental Platform. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/equipment" className="hover:text-white">
              Browse Fleet
            </Link>
            <Link href="/login" className="hover:text-white">
              Client Portal
            </Link>
            <Link href="/register" className="hover:text-white">
              List Your Equipment
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
