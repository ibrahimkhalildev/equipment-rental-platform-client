"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  CreditCard,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

const HERO_BENEFITS = [
  { icon: Truck, label: "Scheduled Site Handover" },
  { icon: Wrench, label: "Inspected Before Dispatch" },
  { icon: ShieldCheck, label: "Vetted Equipment Owners" },
  { icon: CreditCard, label: "Stripe Buyer Protection" },
];

export function HeroBanner() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#17113B] text-white">
      {/* Full-Bleed Right Worksite Visual */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero/hero-excavator.jpg"
          alt="Heavy hydraulic excavator ready for commercial deployment through Rentora"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center lg:object-[72%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#301078] via-[#301078]/85 to-[#17113B]/20 lg:hidden" />
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#301078] via-[#301078]/40 to-transparent" />
      </div>

      {/* Desktop Diagonal Purple Brand Panel */}
      <div
        aria-hidden="true"
        className="hero-diagonal-panel pointer-events-none absolute inset-y-0 left-0 hidden w-[61%] bg-gradient-to-br from-[#230B5A] via-[#301078] to-[#3B1691] lg:block"
      />

      {/* Foreground Content Grid */}
      <div className="rentora-container relative z-10 py-14 sm:py-18 lg:py-22">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          {/* Left Column: Primary Rentora Copy & Actions */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#A7F000] backdrop-blur-xs">
              <span className="size-1.5 rounded-full bg-[#A7F000]" />
              Rentora Marketplace &bull; Rent Smart. Own Less.
            </span>

            <h1 className="mt-5 font-heading text-4xl leading-[1.04] font-extrabold tracking-tight text-white uppercase sm:text-5xl lg:text-[54px]">
              Equip Every Site.{" "}
              <span className="text-[#A7F000]">Own Nothing Idle.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              Source inspected construction machinery, cinema rigs, transport
              vehicles, farm tractors, and event setups directly from verified
              owners—priced upfront and protected by Stripe.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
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
            <div className="mt-10 grid grid-cols-2 gap-3.5 border-t border-white/15 pt-6 sm:grid-cols-4">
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
          </motion.div>

          {/* Right Column: Floating Lime Highlight Card */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="flex justify-start lg:col-span-5 lg:justify-end"
          >
            <Link
              href={`/equipment?category=${encodeURIComponent("Construction Equipment")}`}
              className="group inline-flex items-center gap-4 rounded-2xl bg-[#A7F000] px-5 py-4 text-[#17113B] shadow-2xl shadow-black/30 transition-transform duration-200 hover:-translate-y-1 hover:bg-[#b5ff0f]"
            >
              <div>
                <p className="font-heading text-sm font-extrabold tracking-wide uppercase">
                  Heavy Fleet Spotlight
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#17113B]/80">
                  Excavators, lifts &amp; loaders ready to book today
                </p>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#17113B] text-[#A7F000] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="size-4" />
              </span>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
