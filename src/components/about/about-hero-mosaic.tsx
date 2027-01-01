"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

export function AboutHeroMosaic() {
  const prefersReduced = useReducedMotion();
  const heroRef = React.useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const leftCardY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const rightCardY = useTransform(scrollYProgress, [0, 1], [0, 24]);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[#17113B] text-white"
    >
      {/* Subtle Architectural Diagonal Accent & Blueprint Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-full bg-gradient-to-br from-[#301078]/85 via-[#230B5A]/70 to-[#17113B] lg:w-[58%]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 size-96 rounded-full bg-[#301078]/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-12 -bottom-28 size-80 rounded-full bg-[#A7F000]/12 blur-3xl"
      />

      <div className="rentora-container relative z-10 py-14 sm:py-18 lg:py-22">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Mission Manifesto */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-[#A7F000] backdrop-blur-xs">
              <Sparkles className="size-3.5" />
              <span>Rent Smart. Own Less.</span>
            </div>

            <h1 className="mt-6 font-heading text-4xl leading-[1.03] font-extrabold tracking-tight text-white uppercase sm:text-5xl lg:text-[54px]">
              Moving Heavy &amp; Creative Gear{" "}
              <span className="text-[#A7F000]">Out of Storage</span> and Onto
              Active Sites.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Rentora is a multi-role equipment rental marketplace connecting
              verified fleet owners with civil contractors, film crews,
              warehouses, farms, and event teams—backed by upfront pricing,
              admin moderation, and Stripe Checkout.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/equipment"
                className={cn(
                  buttonVariants({ variant: "lime", size: "lg" }),
                  "h-12 rounded-xl px-6 text-sm font-bold shadow-lg shadow-black/25"
                )}
              >
                Explore the Fleet
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/how-it-works"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 rounded-xl border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white hover:text-[#17113B]"
                )}
              >
                See How It Works
              </Link>
            </div>

            {/* Grounded Location & Verification Bar */}
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-white/15 pt-6 text-xs text-white/80">
              <span className="inline-flex items-center gap-2">
                <MapPin className="size-4 text-[#A7F000]" />
                Dhaka, Gazipur, Chattogram &amp; Regional Corridors
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-[#A7F000]" />
                Every listing reviewed before going live
              </span>
            </div>
          </motion.div>

          {/* Right Column: Asymmetric 3-Photo Editorial Mosaic with Scroll Parallax */}
          <div className="relative lg:col-span-6">
            <div className="grid grid-cols-12 gap-3.5 sm:gap-4">
              {/* Primary Tall Worksite Frame */}
              <motion.div
                style={{ y: prefersReduced ? 0 : leftCardY }}
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="col-span-7 flex flex-col gap-3.5 sm:gap-4"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/15 bg-[#230B5A] shadow-2xl">
                  <Image
                    src="/images/hero/case-study-contractor.jpg"
                    alt="Site lead inspecting active heavy equipment fleet deployed through Rentora"
                    fill
                    priority
                    sizes="(max-width: 1024px) 60vw, 340px"
                    className="object-cover object-center"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17113B]/85 via-transparent to-transparent" />
                  <div className="absolute right-3.5 bottom-3.5 left-3.5 rounded-2xl border border-white/15 bg-[#17113B]/80 p-3 backdrop-blur-md">
                    <p className="font-heading text-xs font-bold text-[#A7F000] uppercase">
                      Built for Real Deadlines
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-white/85">
                      Verified machinery from local depots straight to site gates.
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Stacked Secondary Frames + Floating Hub Pill */}
              <motion.div
                style={{ y: prefersReduced ? 0 : rightCardY }}
                initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="col-span-5 flex flex-col justify-between gap-3.5 sm:gap-4"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/15 bg-[#230B5A] shadow-xl">
                  <Image
                    src="/images/categories/photography.jpg"
                    alt="Calibrated cinema camera kit and lighting gear available on Rentora"
                    fill
                    sizes="(max-width: 1024px) 40vw, 240px"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17113B]/65 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-2.5 rounded-md bg-[#17113B]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Cinema &amp; Studio
                  </span>
                </div>

                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/15 bg-[#230B5A] shadow-xl">
                  <Image
                    src="/images/equipment/scissor-lift.jpg"
                    alt="Electric zero-emission scissor lift for warehouse and commercial sites"
                    fill
                    sizes="(max-width: 1024px) 40vw, 240px"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17113B]/65 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-2.5 rounded-md bg-[#17113B]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Zero-Emission Lifts
                  </span>
                </div>

                <a
                  href="#dispatch-network"
                  className="group flex items-center justify-between gap-2 rounded-2xl bg-[#A7F000] px-4 py-3 text-[#17113B] shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#b5ff0f]"
                >
                  <div className="min-w-0">
                    <p className="font-heading text-xs font-extrabold uppercase">
                      5 Regional Hubs
                    </p>
                    <p className="truncate text-[11px] font-medium text-[#17113B]/80">
                      Inspect coverage map
                    </p>
                  </div>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#17113B] text-[#A7F000] transition-transform group-hover:translate-x-0.5">
                    <Compass className="size-4" />
                  </span>
                </a>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
