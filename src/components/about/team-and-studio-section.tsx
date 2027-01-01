"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Globe,
  LayoutDashboard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { cn } from "cn";
import { RentoraLogo } from "@/components/brand/rentora-logo";
import { UpperCodesLogoMark } from "@/components/brand/uppercodes-brand";
import { buttonVariants } from "@/components/ui/button";
import { UPPERCODES_BRAND } from "@/data/mock-data";
import {
  ABOUT_CTA_SLIDES,
  STEWARD_PROFILES,
} from "@/components/about/about-data";
import {
  getDashboardPathForRole,
  useAppStore,
} from "@/providers/app-store-provider";

const CTA_SLIDE_MS = 4500;

const ENGINEERING_PILLARS = [
  "Next.js App Router & React 19",
  "BetterAuth + JWT RBAC Guards",
  "MongoDB + Express REST API",
  "Stripe Checkout & Payments Ledger",
  "imgbb Hosted Equipment Media",
  "Responsive Light & Dark Workspaces",
];

export function TeamAndStudioSection() {
  const prefersReduced = useReducedMotion();
  const { isAuthenticated, isHydrated, user } = useAppStore();
  const [slideIdx, setSlideIdx] = React.useState(0);
  const [direction, setDirection] = React.useState(1);
  const [isPaused, setIsPaused] = React.useState(false);

  const activeSlide = ABOUT_CTA_SLIDES[slideIdx] ?? ABOUT_CTA_SLIDES[0];

  React.useEffect(() => {
    if (prefersReduced || isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setSlideIdx((prev) => (prev + 1) % ABOUT_CTA_SLIDES.length);
    }, CTA_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [prefersReduced, isPaused]);

  const goPrev = () => {
    setDirection(-1);
    setSlideIdx(
      (prev) => (prev - 1 + ABOUT_CTA_SLIDES.length) % ABOUT_CTA_SLIDES.length
    );
  };

  const goNext = () => {
    setDirection(1);
    setSlideIdx((prev) => (prev + 1) % ABOUT_CTA_SLIDES.length);
  };

  const goTo = (idx: number) => {
    setDirection(idx >= slideIdx ? 1 : -1);
    setSlideIdx(idx);
  };

  const dashboardHref = user
    ? getDashboardPathForRole(user.role)
    : "/dashboard/customer";

  return (
    <section className="py-16 sm:py-22">
      <div className="rentora-container space-y-16">
        {/* Part 1: Marketplace Stewardship */}
        <div>
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
              People Behind the Marketplace
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Rentora brings together platform engineers and experienced fleet
              partners so every workflow reflects real jobsite and studio needs.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEWARD_PROFILES.map((person, idx) => (
              <motion.article
                key={person.name}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: idx * 0.07 }}
                className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-[#301078]/35 dark:hover:border-[#A7F000]/40"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#301078] font-heading text-sm font-extrabold text-[#A7F000] shadow-xs">
                      {person.initials}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-heading text-base font-bold text-foreground">
                        {person.name}
                      </h3>
                      <p className="truncate text-xs font-semibold text-[#301078] dark:text-[#A7F000]">
                        {person.role}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {person.focus}
                  </p>
                </div>

                <p className="mt-5 flex items-center gap-1.5 border-t border-border/80 pt-3.5 text-xs text-muted-foreground">
                  <MapPin className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                  {person.location}
                </p>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Part 2: Engineered by UpperCodes IT Solution Panel */}
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Studio Brand Block */}
            <div className="flex flex-col justify-between bg-[#17113B] p-7 text-white sm:p-9 lg:col-span-5">
              <div>
                <div className="flex items-center gap-3">
                  <UpperCodesLogoMark className="size-11" />
                  <div>
                    <p className="text-[11px] font-medium text-white/60">
                      Engineered &amp; Maintained By
                    </p>
                    <p className="font-heading text-lg font-extrabold text-white">
                      {UPPERCODES_BRAND.company}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-white/80">
                  Built end to end by UpperCodes IT Solution ({UPPERCODES_BRAND.tagline})
                  with strict role-based security, predictable server-side
                  search, and Stripe-verified booking workflows tailored for
                  growing rental ecosystems.
                </p>
              </div>

              <div className="mt-7 space-y-2.5 border-t border-white/12 pt-5 text-xs text-white/85">
                <a
                  href={UPPERCODES_BRAND.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 transition-colors hover:text-[#A7F000]"
                >
                  <Globe className="size-4 text-[#A7F000]" />
                  <span>{UPPERCODES_BRAND.websiteDisplay}</span>
                  <ExternalLink className="size-3 opacity-60" />
                </a>
                <a
                  href={UPPERCODES_BRAND.phoneHref}
                  className="flex items-center gap-2 tabular-nums transition-colors hover:text-[#A7F000]"
                >
                  <Phone className="size-4 text-[#A7F000]" />
                  <span>{UPPERCODES_BRAND.phone}</span>
                </a>
                <a
                  href={UPPERCODES_BRAND.emailHref}
                  className="flex items-center gap-2 transition-colors hover:text-[#A7F000]"
                >
                  <Mail className="size-4 text-[#A7F000]" />
                  <span>{UPPERCODES_BRAND.email}</span>
                </a>
              </div>
            </div>

            {/* Right Platform Architecture Highlights */}
            <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Code2 className="size-5 text-[#301078] dark:text-[#A7F000]" />
                    <h3 className="font-heading text-xl font-extrabold text-foreground uppercase">
                      Built for Speed &amp; Accountability
                    </h3>
                  </div>
                  <RentoraLogo size="sm" href="" />
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  From instant catalog filtering to reload-safe role sessions
                  and live owner earnings charts, every layer of Rentora is
                  crafted for dependable daily operations on desktop and mobile.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ENGINEERING_PILLARS.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 rounded-xl border border-border bg-[#F5F5F8]/80 px-3.5 py-2.5 text-xs font-semibold text-foreground dark:bg-[#1A1340]/75"
                    >
                      <span className="size-2 shrink-0 rounded-full bg-[#A7F000] ring-2 ring-[#301078]/30 dark:ring-[#A7F000]/30" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <p className="text-xs text-muted-foreground">
                  Have a custom fleet partnership or enterprise requirement?
                </p>
                <Link
                  href="/contact"
                  className={cn(
                    buttonVariants({ variant: "outline-purple", size: "sm" }),
                    "rounded-lg"
                  )}
                >
                  Contact Our Team
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Part 3: Final Split Diagonal CTA Banner with Seamless 4-Photo Slider */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative overflow-hidden rounded-3xl bg-[#301078] text-white shadow-xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Multi-Image Equipment Slider (extended past diagonal cut, zero dark gap) */}
            <div
              aria-roledescription="carousel"
              aria-label="Rentora marketplace equipment highlights"
              className="relative z-0 min-h-[260px] overflow-hidden bg-[#17113B] lg:col-span-5 lg:-mr-24 lg:min-h-[340px]"
            >
              <AnimatePresence initial={false} mode="sync">
                <motion.div
                  key={activeSlide.id}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * 32, scale: 1.05 }
                  }
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 1, x: 0, scale: 1 }
                  }
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * -24, scale: 0.99 }
                  }
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <motion.div
                    initial={prefersReduced ? false : { scale: 1 }}
                    animate={prefersReduced ? false : { scale: 1.05 }}
                    transition={{
                      duration: CTA_SLIDE_MS / 1000,
                      ease: "linear",
                    }}
                    className="relative size-full"
                  >
                    <Image
                      src={activeSlide.src}
                      alt={activeSlide.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover object-center"
                    />
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#17113B]/80 via-[#17113B]/25 to-transparent" />

              {/* Top-Left Active Slide Caption */}
              <div className="absolute top-4 left-4 z-10 max-w-[calc(100%-2rem)] lg:max-w-[calc(100%-7.5rem)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSlide.id}
                    initial={
                      prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }
                    }
                    transition={{ duration: 0.24 }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#17113B]/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md"
                  >
                    <span className="size-1.5 rounded-full bg-[#A7F000]" />
                    <span className="truncate">{activeSlide.label}</span>
                    <span className="text-white/60">&bull;</span>
                    <span className="shrink-0 text-[#A7F000]">
                      {activeSlide.category}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom-Left Compact Slider Controls */}
              <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-full border border-white/20 bg-[#17113B]/80 px-2.5 py-1.5 shadow-lg backdrop-blur-md">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous fleet photo"
                  className="flex size-6.5 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-[#A7F000]"
                >
                  <ChevronLeft className="size-3.5" />
                </button>

                <div
                  role="tablist"
                  aria-label="Choose fleet preview slide"
                  className="flex items-center gap-1.5"
                >
                  {ABOUT_CTA_SLIDES.map((slide, idx) => {
                    const isActive = idx === slideIdx;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Show ${slide.label}`}
                        onClick={() => goTo(idx)}
                        className={cn(
                          "relative h-1.5 cursor-pointer overflow-hidden rounded-full transition-all duration-300",
                          isActive
                            ? "w-7 bg-white/30"
                            : "w-1.5 bg-white/50 hover:bg-white/80"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            key={`${slide.id}-${isPaused ? "paused" : "play"}`}
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                              duration:
                                isPaused || prefersReduced
                                  ? 0.2
                                  : CTA_SLIDE_MS / 1000,
                              ease: "linear",
                            }}
                            className="absolute inset-y-0 left-0 rounded-full bg-[#A7F000]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next fleet photo"
                  className="flex size-6.5 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-[#A7F000]"
                >
                  <ChevronRight className="size-3.5" />
                </button>

                <span className="border-l border-white/15 pl-2 font-heading text-[10px] font-bold text-white/85 tabular-nums">
                  0{slideIdx + 1}/0{ABOUT_CTA_SLIDES.length}
                </span>
              </div>
            </div>

            {/* Right Diagonal Purple Content Panel */}
            <div className="case-study-diagonal relative z-10 flex flex-col justify-center bg-gradient-to-br from-[#301078] via-[#2A0E6B] to-[#17113B] p-7 sm:p-10 lg:col-span-7 lg:-ml-10 lg:pl-16">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#A7F000] uppercase">
                <ShieldCheck className="size-3.5" />
                Join Rentora
              </span>

              <h3 className="mt-4 max-w-xl font-heading text-2xl leading-tight font-extrabold sm:text-3xl">
                Ready to Rent Smarter—or Grow Recurring Revenue from Your Fleet?
              </h3>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80">
                Browse admin-verified equipment across six categories or launch
                your workspace to start booking and listing today.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/equipment"
                  className={cn(
                    buttonVariants({ variant: "lime", size: "lg" }),
                    "rounded-xl font-bold"
                  )}
                >
                  Explore All Equipment
                  <ArrowRight className="size-4" />
                </Link>

                {isHydrated && isAuthenticated ? (
                  <Link
                    href={dashboardHref}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "rounded-xl border-white/30 bg-white/8 text-white hover:bg-white hover:text-[#17113B]"
                    )}
                  >
                    <LayoutDashboard className="size-4" />
                    Open My Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "rounded-xl border-white/30 bg-white/8 text-white hover:bg-white hover:text-[#17113B]"
                    )}
                  >
                    Create Free Account
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
