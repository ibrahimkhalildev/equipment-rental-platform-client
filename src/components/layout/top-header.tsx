import { Mail, Phone } from "lucide-react";
import { XSocialIcon } from "@/components/brand/x-icon";

const SOCIAL_LINKS = [
  {
    name: "X",
    href: "https://x.com",
    icon: <XSocialIcon className="size-3.5" />,
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://facebook.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5" aria-hidden="true">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
      </svg>
    ),
  },
];

export function TopHeader() {
  return (
    <div className="border-b border-white/10 bg-[#17113B] text-white">
      <div className="rentora-container flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2 text-xs">
        {/* Left: Phone Number & Email */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href="tel:+8801932878112"
            className="inline-flex items-center gap-1.5 text-white/90 transition-colors hover:text-[#A7F000]"
          >
            <Phone className="size-3.5 text-[#A7F000]" />
            <span className="font-medium tabular-nums">+880 1932-878112</span>
          </a>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-white/20 sm:inline-block"
          />
          <a
            href="mailto:rentals@rentora.com"
            className="inline-flex items-center gap-1.5 text-white/90 transition-colors hover:text-[#A7F000]"
          >
            <Mail className="size-3.5 text-[#A7F000]" />
            <span className="font-medium">rentals@rentora.com</span>
          </a>
        </div>

        {/* Right: Social Icons */}
        <div className="flex items-center gap-1.5">
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Rentora on ${social.name}`}
              className="flex size-7 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-[#A7F000]"
            >
              {social.icon}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
