"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  type FaqCategory,
} from "@/components/how-it-works/how-it-works-data";
import {
  getDashboardPathForRole,
  useAppStore,
} from "@/providers/app-store-provider";

const CTA_SLIDE_DURATION_MS = 4500;

const CTA_SLIDES = [
  {
    id: "excavator",
    src: "/images/hero/hero-excavator.jpg",
    alt: "Rentora commercial excavator staged on an active construction site",
    label: "CAT 320GC Excavator",
    category: "Construction",
  },
  {
    id: "scissor-lift",
    src: "/images/equipment/scissor-lift.jpg",
    alt: "Battery-powered electric scissor lift inside a modern industrial facility",
    label: "Genie 26ft Electric Lift",
    category: "Electric Access",
  },
  {
    id: "photography",
    src: "/images/categories/photography.jpg",
    alt: "Professional 6K cinema camera rig with prime lenses and LED softbox",
    label: "6K Cinema & LED Rig",
    category: "Photography",
  },
  {
    id: "telehandler",
    src: "/images/equipment/telehandler.jpg",
    alt: "JCB telescopic handler ready for commercial site dispatch",
    label: "JCB 540 Telehandler",
    category: "Vehicles & Lift",
  },
];

export function HowItWorksFaq() {
  const prefersReduced = useReducedMotion();
  const { isAuthenticated, isHydrated, user } = useAppStore();
  const [activeCategory, setActiveCategory] = React.useState<FaqCategory>("All");
  const [openId, setOpenId] = React.useState<string>(FAQ_ITEMS[0].id);
  const [ctaSlideIdx, setCtaSlideIdx] = React.useState(0);
  const [ctaDirection, setCtaDirection] = React.useState(1);
  const [isCtaPaused, setIsCtaPaused] = React.useState(false);

  const activeCtaSlide = CTA_SLIDES[ctaSlideIdx] ?? CTA_SLIDES[0];

  React.useEffect(() => {
    if (prefersReduced || isCtaPaused) return;
    const timer = window.setInterval(() => {
      setCtaDirection(1);
      setCtaSlideIdx((prev) => (prev + 1) % CTA_SLIDES.length);
    }, CTA_SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [prefersReduced, isCtaPaused]);

  const goCtaPrev = () => {
    setCtaDirection(-1);
    setCtaSlideIdx(
      (prev) => (prev - 1 + CTA_SLIDES.length) % CTA_SLIDES.length
    );
  };

  const goCtaNext = () => {
    setCtaDirection(1);
    setCtaSlideIdx((prev) => (prev + 1) % CTA_SLIDES.length);
  };

  const goCtaTo = (idx: number) => {
    setCtaDirection(idx >= ctaSlideIdx ? 1 : -1);
    setCtaSlideIdx(idx);
  };

  const visibleFaqs = React.useMemo(
    () =>
      activeCategory === "All"
        ? FAQ_ITEMS
        : FAQ_ITEMS.filter((faq) => faq.category === activeCategory),
    [activeCategory]
  );

  const handleCategorySelect = (category: FaqCategory) => {
    setActiveCategory(category);
    const firstMatch =
      category === "All"
        ? FAQ_ITEMS[0]
        : FAQ_ITEMS.find((faq) => faq.category === category);
    if (firstMatch) {
      setOpenId(firstMatch.id);
    }
  };

  const dashboardHref = user
    ? getDashboardPathForRole(user.role)
    : "/dashboard/customer";

  return (
    <section className="py-16 sm:py-22">
      <div className="rentora-container space-y-16">
        {/* Interactive Categorized FAQ */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Sticky Header & Filter Pills */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                <HelpCircle className="size-5" />
              </span>
              <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
                Common Questions
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                Straight answers about accounts, pricing math, Stripe Checkout,
                admin moderation, and site handover.
              </p>

              {/* Animated Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter FAQ by topic"
                className="mt-6 flex flex-wrap gap-2"
              >
                {FAQ_CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleCategorySelect(category)}
                      className={cn(
                        "relative cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-colors",
                        isActive
                          ? "text-white dark:text-[#17113B]"
                          : "border border-border bg-card text-muted-foreground hover:border-[#301078]/40 hover:text-foreground"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="faqCategoryPill"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-xl bg-[#301078] dark:bg-[#A7F000]"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Animated Accordion Stack */}
          <div className="space-y-3 lg:col-span-8">
            <AnimatePresence mode="popLayout" initial={false}>
              {visibleFaqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <motion.div
                    key={faq.id}
                    layout={!prefersReduced}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className={cn(
                      "overflow-hidden rounded-2xl border bg-card transition-colors",
                      isOpen
                        ? "border-[#301078]/45 shadow-sm dark:border-[#A7F000]/45"
                        : "border-border hover:border-[#301078]/25 dark:hover:border-[#A7F000]/25"
                    )}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.id}`}
                      onClick={() => setOpenId(isOpen ? "" : faq.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="text-[11px] font-semibold text-[#301078] dark:text-[#A7F000]">
                          {faq.category}
                        </span>
                        <span className="font-heading text-base font-bold text-foreground sm:text-lg">
                          {faq.question}
                        </span>
                      </div>

                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: prefersReduced ? 0 : 0.22 }}
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isOpen
                            ? "border-[#301078] bg-[#301078] text-[#A7F000] dark:border-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
                            : "border-border bg-background text-muted-foreground"
                        )}
                      >
                        <ChevronDown className="size-4" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${faq.id}`}
                          initial={
                            prefersReduced
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: "auto", opacity: 1 }}
                          exit={
                            prefersReduced
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{
                            duration: 0.26,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-border/70 px-5 pt-3.5 pb-5 text-sm leading-relaxed text-muted-foreground sm:px-6 sm:pb-6">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Final Rentora Split Diagonal CTA Banner */}
        <div
          onMouseEnter={() => setIsCtaPaused(true)}
          onMouseLeave={() => setIsCtaPaused(false)}
          className="relative overflow-hidden rounded-3xl bg-[#301078] text-white shadow-xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Multi-Image Equipment Slider (extended past diagonal cut to eliminate any gap) */}
            <div
              aria-roledescription="carousel"
              aria-label="Rentora deployable fleet showcase"
              className="relative z-0 min-h-[260px] overflow-hidden bg-[#17113B] lg:col-span-5 lg:-mr-24 lg:min-h-[340px]"
            >
              <AnimatePresence initial={false} mode="sync">
                <motion.div
                  key={activeCtaSlide.id}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: ctaDirection * 32, scale: 1.05 }
                  }
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 1, x: 0, scale: 1 }
                  }
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: ctaDirection * -24, scale: 0.99 }
                  }
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <motion.div
                    initial={prefersReduced ? false : { scale: 1 }}
                    animate={prefersReduced ? false : { scale: 1.05 }}
                    transition={{
                      duration: CTA_SLIDE_DURATION_MS / 1000,
                      ease: "linear",
                    }}
                    className="relative size-full"
                  >
                    <Image
                      src={activeCtaSlide.src}
                      alt={activeCtaSlide.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover object-center"
                    />
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {/* Soft Bottom Readability Scrim for Controls */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#17113B]/80 via-[#17113B]/25 to-transparent" />

              {/* Top-Left Active Slide Badge */}
              <div className="absolute top-4 left-4 z-10 max-w-[calc(100%-2rem)] lg:max-w-[calc(100%-7.5rem)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCtaSlide.id}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#17113B]/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md"
                  >
                    <span className="size-1.5 rounded-full bg-[#A7F000]" />
                    <span className="truncate">{activeCtaSlide.label}</span>
                    <span className="text-white/60">&bull;</span>
                    <span className="shrink-0 text-[#A7F000]">
                      {activeCtaSlide.category}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom-Left Compact Slider Controls */}
              <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-full border border-white/20 bg-[#17113B]/80 px-2.5 py-1.5 shadow-lg backdrop-blur-md">
                <button
                  type="button"
                  onClick={goCtaPrev}
                  aria-label="Previous equipment photo"
                  className="flex size-6.5 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-[#A7F000]"
                >
                  <ChevronLeft className="size-3.5" />
                </button>

                <div
                  role="tablist"
                  aria-label="Select banner fleet slide"
                  className="flex items-center gap-1.5"
                >
                  {CTA_SLIDES.map((slide, idx) => {
                    const isActive = idx === ctaSlideIdx;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Show ${slide.label}`}
                        onClick={() => goCtaTo(idx)}
                        className={cn(
                          "relative h-1.5 cursor-pointer overflow-hidden rounded-full transition-all duration-300",
                          isActive
                            ? "w-7 bg-white/30"
                            : "w-1.5 bg-white/50 hover:bg-white/80"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            key={`${slide.id}-${isCtaPaused ? "paused" : "play"}`}
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                              duration:
                                isCtaPaused || prefersReduced
                                  ? 0.2
                                  : CTA_SLIDE_DURATION_MS / 1000,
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
                  onClick={goCtaNext}
                  aria-label="Next equipment photo"
                  className="flex size-6.5 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-[#A7F000]"
                >
                  <ChevronRight className="size-3.5" />
                </button>

                <span className="border-l border-white/15 pl-2 font-heading text-[10px] font-bold text-white/85 tabular-nums">
                  0{ctaSlideIdx + 1}/0{CTA_SLIDES.length}
                </span>
              </div>
            </div>

            {/* Right Diagonal Purple Content Panel */}
            <div className="case-study-diagonal relative z-10 flex flex-col justify-center bg-gradient-to-br from-[#301078] via-[#2A0E6B] to-[#17113B] p-7 sm:p-10 lg:col-span-7 lg:-ml-10 lg:pl-16">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#A7F000] uppercase">
                <ShieldCheck className="size-3.5" />
                Ready to Deploy
              </span>

              <h3 className="mt-4 max-w-xl font-heading text-2xl leading-tight font-extrabold sm:text-3xl">
                Book Verified Equipment Today—or Put Your Idle Fleet to Work
              </h3>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80">
                Explore real-time availability across six equipment categories
                with transparent pricing and Stripe-protected bookings.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/equipment"
                  className={cn(
                    buttonVariants({ variant: "lime", size: "lg" }),
                    "rounded-xl font-bold"
                  )}
                >
                  Browse All Equipment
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
                    href="/login"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "rounded-xl border-white/30 bg-white/8 text-white hover:bg-white hover:text-[#17113B]"
                    )}
                  >
                    Sign In to Rentora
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
