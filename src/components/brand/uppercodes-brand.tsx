import { Globe, Mail, Phone, ExternalLink } from "lucide-react";
import { UPPERCODES_BRAND } from "@/data/mock-data";
import { cn } from "cn";

export function UpperCodesLogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="9"
        fill="#221952"
        stroke="rgba(167,240,0,0.45)"
        strokeWidth="1.5"
      />
      {/* Upward architectural code chevrons — distinct from Rentora */}
      <path
        d="M11 19.5L18 12.5L25 19.5"
        stroke="#A7F000"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 24.5L18 19.5L23 24.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 13L7 15.5L9.5 18"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26.5 13L29 15.5L26.5 18"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function UpperCodesHeaderAttribution({ className }: { className?: string }) {
  return (
    <a
      href={UPPERCODES_BRAND.website}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#301078]/15 bg-[#F5F5F8] px-2.5 py-1 text-[11px] font-medium text-[#6B6680] transition-colors hover:border-[#301078]/35 hover:text-[#301078] dark:border-white/15 dark:bg-white/5 dark:text-white/70 dark:hover:border-[#A7F000]/50 dark:hover:text-[#A7F000]",
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-[#A7F000]" />
      <span>Powered by</span>
      <span className="font-semibold text-[#17113B] group-hover:text-[#301078] dark:text-white dark:group-hover:text-[#A7F000]">
        UpperCodes
      </span>
    </a>
  );
}

export function UpperCodesFooterSection() {
  return (
    <div className="rounded-xl border border-white/10 bg-[#1F1750]/80 px-5 py-4 backdrop-blur-xs">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Distinct Secondary Developer Brand Identity */}
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3.5">
          <div className="flex items-center gap-3">
            <UpperCodesLogoMark className="size-9" />
            <div>
              <p className="text-[11px] font-medium tracking-wider text-white/55 uppercase">
                Developed &amp; Maintained By
              </p>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <a
                  href={UPPERCODES_BRAND.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-heading text-sm font-bold tracking-tight text-white transition-colors hover:text-[#A7F000]"
                >
                  {UPPERCODES_BRAND.company}
                </a>
                <span className="text-xs font-medium text-[#A7F000]">
                  {UPPERCODES_BRAND.tagline}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Clickable Contact Info — stacks neatly on mobile */}
        <div className="flex flex-col gap-2 text-xs text-white/80 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2">
          <a
            href={UPPERCODES_BRAND.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#A7F000]"
          >
            <Globe className="size-3.5 text-[#A7F000]" />
            <span>{UPPERCODES_BRAND.websiteDisplay}</span>
            <ExternalLink className="size-3 opacity-60" />
          </a>
          <a
            href={UPPERCODES_BRAND.phoneHref}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#A7F000]"
          >
            <Phone className="size-3.5 text-[#A7F000]" />
            <span className="tabular-nums">{UPPERCODES_BRAND.phone}</span>
          </a>
          <a
            href={UPPERCODES_BRAND.emailHref}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#A7F000]"
          >
            <Mail className="size-3.5 text-[#A7F000]" />
            <span>{UPPERCODES_BRAND.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
