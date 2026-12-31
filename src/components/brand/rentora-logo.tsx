import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";

interface RentoraLogoProps {
  variant?: "auto" | "light" | "dark";
  showSubtitle?: boolean;
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
}

function LimeGearO({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn("inline-block shrink-0", className)}
    >
      <path
        d="M14 2.2l1.8 2.4a8.9 8.9 0 0 1 2.9 1.2l2.8-.8 1.5 2.6-1.9 2.2c.4 1 .7 2 .8 3.1l2.5 1.4v3l-2.5 1.4c-.1 1.1-.4 2.1-.8 3.1l1.9 2.2-1.5 2.6-2.8-.8c-.9.6-1.9 1-2.9 1.2L14 25.8l-1.8-2.4a8.9 8.9 0 0 1-2.9-1.2l-2.8.8-1.5-2.6 1.9-2.2a9 9 0 0 1-.8-3.1l-2.5-1.4v-3l2.5-1.4c.1-1.1.4-2.1.8-3.1L5 7.6 6.5 5l2.8.8c.9-.6 1.9-1 2.9-1.2L14 2.2z"
        fill="#A7F000"
      />
      <circle cx="14" cy="14" r="4.6" className="fill-[#17113B]" />
    </svg>
  );
}

export function RentoraLogo({
  variant = "auto",
  showSubtitle = false,
  size = "md",
  href = "/",
  className,
}: RentoraLogoProps) {
  const heightClass =
    size === "sm" ? "h-7" : size === "lg" ? "h-10" : "h-8.5";
  const markBox =
    size === "sm" ? "size-7" : size === "lg" ? "size-10" : "size-8.5";
  const textClass =
    size === "sm"
      ? "text-xl"
      : size === "lg"
      ? "text-[26px]"
      : "text-[23px]";
  const gearSize =
    size === "sm" ? "size-4" : size === "lg" ? "size-5" : "size-[18px]";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      {variant === "light" ? (
        <span className="flex flex-col">
          <Image
            src="/images/brand/rentora-logo.png"
            alt="Rentora Equipment Rental Marketplace"
            width={160}
            height={38}
            priority
            className={cn("w-auto object-contain", heightClass)}
          />
          {showSubtitle && (
            <span className="mt-0.5 text-[9px] font-semibold tracking-[0.16em] text-[#6B6680] uppercase">
              Equipment Rental Marketplace
            </span>
          )}
        </span>
      ) : variant === "dark" ? (
        <span className="inline-flex items-center gap-2.5">
          <span
            className={cn(
              "inline-flex items-center justify-center rounded-lg bg-white/95 p-1 shadow-xs",
              markBox
            )}
          >
            <Image
              src="/images/brand/rentora-mark.png"
              alt="Rentora icon"
              width={40}
              height={40}
              className="size-full object-contain"
            />
          </span>
          <span className="flex flex-col leading-none">
            <span
              className={cn(
                "inline-flex items-center font-heading font-extrabold tracking-tight text-white",
                textClass
              )}
            >
              Rent
              <LimeGearO className={cn("mx-[0.5px] translate-y-[1px]", gearSize)} />
              ra
            </span>
            {showSubtitle && (
              <span className="mt-1 text-[9px] font-medium tracking-[0.15em] text-white/65 uppercase">
                Equipment Rental Marketplace
              </span>
            )}
          </span>
        </span>
      ) : (
        <>
          {/* Light mode official horizontal PNG */}
          <span className="flex flex-col dark:hidden">
            <Image
              src="/images/brand/rentora-logo.png"
              alt="Rentora Equipment Rental Marketplace"
              width={160}
              height={38}
              priority
              className={cn("w-auto object-contain", heightClass)}
            />
            {showSubtitle && (
              <span className="mt-0.5 text-[9px] font-semibold tracking-[0.16em] text-[#6B6680] uppercase">
                Equipment Rental Marketplace
              </span>
            )}
          </span>
          {/* Dark mode high-contrast Rentora mark + white/lime wordmark */}
          <span className="hidden items-center gap-2.5 dark:inline-flex">
            <span
              className={cn(
                "inline-flex items-center justify-center rounded-lg bg-white/95 p-1 shadow-xs",
                markBox
              )}
            >
              <Image
                src="/images/brand/rentora-mark.png"
                alt="Rentora icon"
                width={40}
                height={40}
                className="size-full object-contain"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span
                className={cn(
                  "inline-flex items-center font-heading font-extrabold tracking-tight text-white",
                  textClass
                )}
              >
                Rent
                <LimeGearO className={cn("mx-[0.5px] translate-y-[1px]", gearSize)} />
                ra
              </span>
              {showSubtitle && (
                <span className="mt-1 text-[9px] font-medium tracking-[0.15em] text-white/65 uppercase">
                  Equipment Rental Marketplace
                </span>
              )}
            </span>
          </span>
        </>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      aria-label="Rentora Home"
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7F000] rounded-lg"
    >
      {content}
    </Link>
  );
}
