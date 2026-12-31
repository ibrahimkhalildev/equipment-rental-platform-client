"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

interface HeroSlide {
  id: string;
  category: string;
  href: string;
  eyebrow: string;
  headlinePrimary: string;
  headlineAccent: string;
  description: string;
  image: string;
  imageAlt: string;
  spotlightTitle: string;
  spotlightSubtitle: string;
  imagePosition: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "construction",
    category: "Construction Equipment",
    href: `/equipment?category=${encodeURIComponent("Construction Equipment")}`,
    eyebrow: "Rentora Construction Fleet • Rent Smart. Own Less.",
    headlinePrimary: "Equip Every Site.",
    headlineAccent: "Own Nothing Idle.",
    description:
      "Source inspected excavators, wheel loaders, and earthmoving machines directly from verified owners—priced upfront and protected by Stripe.",
    image: "/images/categories/construction.jpg",
    imageAlt:
      "Yellow hydraulic excavator and compact wheel loader staged on a commercial construction pad",
    spotlightTitle: "Heavy Fleet Spotlight",
    spotlightSubtitle: "Excavators, loaders & site machines ready today",
    imagePosition: "object-center",
  },
  {
    id: "electric-lift",
    category: "Electric Equipment",
    href: `/equipment?search=${encodeURIComponent("Electric")}`,
    eyebrow: "Rentora Electric Fleet • Zero-Emission Power.",
    headlinePrimary: "Go Zero-Emission.",
    headlineAccent: "Work at Full Height.",
    description:
      "Deploy battery-electric scissor lifts, whisper-quiet indoor access machines, and lithium power stations with overnight 220V charging.",
    image: "/images/equipment/scissor-lift.jpg",
    imageAlt:
      "Vibrant orange battery-powered electric scissor lift raised inside a modern industrial facility",
    spotlightTitle: "Zero-Emission Electric Gear",
    spotlightSubtitle: "Battery scissor lifts & electric equipment on demand",
    imagePosition: "object-center",
  },
  {
    id: "electronics",
    category: "Electronics",
    href: `/equipment?category=${encodeURIComponent("Electronics")}`,
    eyebrow: "Rentora Electric & Aerial Tech • Precision Gear.",
    headlinePrimary: "Fly Electric Precision.",
    headlineAccent: "Capture Every Frame.",
    description:
      "Reserve heavy-lift brushless electric drones, portable field power packs, and commercial electronics tested before every handover.",
    image: "/images/equipment/cinema-drone.jpg",
    imageAlt:
      "Carbon-fiber 8-rotor electric heavy-lift cinema drone resting on a protective flight case",
    spotlightTitle: "Electric Aerial & Tech",
    spotlightSubtitle: "8-rotor electric drones & commercial electronics",
    imagePosition: "object-center",
  },
  {
    id: "photography",
    category: "Photography Equipment",
    href: `/equipment?category=${encodeURIComponent("Photography Equipment")}`,
    eyebrow: "Rentora Cinema & Studio • Rent Smart. Own Less.",
    headlinePrimary: "Shoot Like a Studio.",
    headlineAccent: "Pay Per Production.",
    description:
      "Book calibrated 6K cinema camera rigs, prime lens kits, and bi-color LED softboxes without locking capital in idle studio gear.",
    image: "/images/categories/photography.jpg",
    imageAlt:
      "Professional 6K cinema camera rig with matte box, prime lenses, and studio LED softbox",
    spotlightTitle: "Cinema & Studio Kits",
    spotlightSubtitle: "6K cameras, prime lenses & LED rigs ready now",
    imagePosition: "object-[48%_center]",
  },
  {
    id: "agriculture",
    category: "Agriculture Equipment",
    href: `/equipment?category=${encodeURIComponent("Agriculture Equipment")}`,
    eyebrow: "Rentora Agri Fleet • Seasonal Power on Tap.",
    headlinePrimary: "Power Every Harvest.",
    headlineAccent: "Scale Every Season.",
    description:
      "Reserve high-torque 4WD utility tractors and seasonal farm machinery with flexible weekly or monthly Rentora contracts.",
    image: "/images/categories/agriculture.jpg",
    imageAlt:
      "Modern high-horsepower emerald-green agricultural tractor on a sunlit farmland track",
    spotlightTitle: "Modern Agri Machinery",
    spotlightSubtitle: "High-torque tractors & field attachments ready",
    imagePosition: "object-center",
  },
];

const HERO_BENEFITS = [
  { icon: Truck, label: "Scheduled Site Handover" },
  { icon: Wrench, label: "Inspected Before Dispatch" },
  { icon: ShieldCheck, label: "Vetted Equipment Owners" },
  { icon: CreditCard, label: "Stripe Buyer Protection" },
];

const SLIDE_DURATION_MS = 5500;

export function HeroBanner() {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(1);
  const [isPaused, setIsPaused] = React.useState(false);

  const slide = HERO_SLIDES[activeIndex];

  const goToSlide = React.useCallback(
    (nextIndex: number) => {
      const normalized =
        ((nextIndex % HERO_SLIDES.length) + HERO_SLIDES.length) %
        HERO_SLIDES.length;
      setDirection(nextIndex >= activeIndex ? 1 : -1);
      setActiveIndex(normalized);
    },
    [activeIndex]
  );

  const goNext = React.useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const goPrev = React.useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  React.useEffect(() => {
    if (prefersReduced || isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [prefersReduced, isPaused, activeIndex]);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured Rentora equipment showcase"
      className="relative flex min-h-[650px] flex-col justify-center overflow-hidden bg-[#17113B] text-white lg:h-[650px]"
    >
      {/* Uniform 1280x800 Product Stage Scoped to Right Half on Desktop */}
      <div className="absolute inset-0 overflow-hidden bg-[#17113B] lg:left-[48%]">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={slide.id}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.06, x: direction * 36 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, scale: 1.0, x: 0 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.98, x: direction * -28 }
            }
            transition={{
              duration: 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0"
          >
            <motion.div
              initial={prefersReduced ? false : { scale: 1 }}
              animate={prefersReduced ? false : { scale: 1.04 }}
              transition={{
                duration: SLIDE_DURATION_MS / 1000,
                ease: "linear",
              }}
              className="relative size-full"
            >
              <Image
                src={slide.image}
                alt={slide.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className={cn("object-cover", slide.imagePosition)}
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Mobile Readability Wash + Subtle Desktop Bottom Scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#301078] via-[#301078]/88 to-[#17113B]/45 lg:hidden" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#17113B]/75 via-[#17113B]/20 to-transparent" />
      </div>

      {/* Desktop Diagonal Purple Brand Panel + Crisp Lime Accent Seam */}
      <div
        aria-hidden="true"
        className="hero-diagonal-panel pointer-events-none absolute inset-y-0 left-0 hidden w-[56.4%] bg-[#A7F000]/80 lg:block"
      />
      <div
        aria-hidden="true"
        className="hero-diagonal-panel pointer-events-none absolute inset-y-0 left-0 hidden w-[56%] bg-gradient-to-br from-[#230B5A] via-[#301078] to-[#3B1691] lg:block"
      />

      {/* Foreground Content Grid */}
      <div className="rentora-container relative z-10 flex h-full flex-col justify-center py-12 sm:py-14 lg:py-0">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          {/* Left Column: Synchronized Animated Rentora Branding Copy */}
          <div className="lg:col-span-6">
            <div className="min-h-[245px] sm:min-h-[260px] lg:min-h-[275px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }
                  }
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#A7F000] backdrop-blur-xs">
                    <span className="size-1.5 rounded-full bg-[#A7F000]" />
                    {slide.eyebrow}
                  </span>

                  <h1 className="mt-5 font-heading text-4xl leading-[1.04] font-extrabold tracking-tight text-white uppercase sm:text-5xl lg:text-[52px]">
                    {slide.headlinePrimary}{" "}
                    <span className="text-[#A7F000]">
                      {slide.headlineAccent}
                    </span>
                  </h1>

                  <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">
                    {slide.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Rock-Steady Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Link
                href="/equipment"
                className={cn(
                  buttonVariants({ variant: "lime", size: "lg" }),
                  "h-12 rounded-xl px-6 text-sm font-bold shadow-lg shadow-black/20"
                )}
              >
                <CalendarCheck className="size-4.5" />
                Explore Available Gear
              </Link>
              <a
                href="#rentora-request"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 rounded-xl border-white/35 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white hover:text-[#17113B]"
                )}
              >
                Request Fleet Pricing
              </a>
            </div>

            {/* 4-Icon Trust Strip */}
            <div className="mt-9 grid grid-cols-2 gap-3.5 border-t border-white/15 pt-6 sm:grid-cols-4">
              {HERO_BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div key={benefit.label} className="flex items-center gap-2.5">
                    <span className="flex size-8.5 shrink-0 items-center justify-center rounded-lg bg-white/12 text-[#A7F000]">
                      <Icon className="size-4" />
                    </span>
                    <span className="text-xs leading-tight font-medium text-white/90">
                      {benefit.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Compact Floating Lime Spotlight Card */}
          <div className="flex flex-col items-start lg:col-span-6 lg:items-end lg:pb-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 14, scale: 0.96 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: -10, scale: 0.97 }
                }
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-sm lg:w-auto"
              >
                <Link
                  href={slide.href}
                  className="group inline-flex w-full items-center justify-between gap-4 rounded-2xl bg-[#A7F000] px-5 py-3.5 text-[#17113B] shadow-2xl shadow-black/40 transition-transform duration-200 hover:-translate-y-1 hover:bg-[#b5ff0f] lg:w-auto"
                >
                  <div>
                    <p className="font-heading text-sm font-extrabold tracking-wide uppercase">
                      {slide.spotlightTitle}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#17113B]/80">
                      {slide.spotlightSubtitle}
                    </p>
                  </div>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#17113B] text-[#A7F000] transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight className="size-4" />
                  </span>
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Slider Controls Anchored Along Bottom Edge of Right Visual Stage */}
      <div className="relative z-20 flex justify-center pb-5 lg:pointer-events-none lg:absolute lg:right-0 lg:bottom-4 lg:left-[50%] lg:pb-0">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/20 bg-[#17113B]/80 px-3.5 py-1.5 shadow-lg backdrop-blur-md">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous equipment slide"
            className="flex size-7 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-[#A7F000]"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div
            role="tablist"
            aria-label="Choose hero equipment showcase"
            className="flex items-center gap-2"
          >
            {HERO_SLIDES.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${item.category}`}
                  onClick={() => goToSlide(idx)}
                  className={cn(
                    "relative h-2 cursor-pointer overflow-hidden rounded-full transition-all duration-300",
                    isActive
                      ? "w-10 bg-white/25"
                      : "w-2 bg-white/45 hover:bg-white/75"
                  )}
                >
                  {isActive && (
                    <motion.span
                      key={`${item.id}-${isPaused ? "paused" : "playing"}`}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{
                        duration:
                          isPaused || prefersReduced
                            ? 0.25
                            : SLIDE_DURATION_MS / 1000,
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
            aria-label="Next equipment slide"
            className="flex size-7 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-[#A7F000]"
          >
            <ChevronRight className="size-4" />
          </button>

          <span className="border-l border-white/15 pl-2.5 font-heading text-[11px] font-bold tracking-wider text-white/85 tabular-nums">
            0{activeIndex + 1} / 0{HERO_SLIDES.length}
          </span>
        </div>
      </div>
    </section>
  );
}
