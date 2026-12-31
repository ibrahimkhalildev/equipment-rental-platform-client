"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  CreditCard,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

const STEPS = [
  {
    step: "01",
    icon: Search,
    title: "Search & Filter Fleet",
    description:
      "Filter verified equipment by category, city, daily/weekly/monthly rate, and live stock availability.",
  },
  {
    step: "02",
    icon: CalendarClock,
    title: "Pick Dates & Quantity",
    description:
      "Choose your rental start and end dates, required quantity, and delivery details with automatic cost calculation.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Pay via Stripe Checkout",
    description:
      "Complete payment securely with Stripe. Booking status and transaction receipts sync to your dashboard immediately.",
  },
  {
    step: "04",
    icon: Truck,
    title: "Deploy & Track On-Site",
    description:
      "Receive inspected machinery on schedule and manage active bookings, documents, and renewals online.",
  },
];

export function HowItWorksAndCaseStudy() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="py-16 sm:py-20">
      <div className="rentora-container space-y-16">
        {/* Extra Section 1: How It Works (True 4-Step Sequence) */}
        <div>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
                How Rentora Works
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Go from search to site-ready equipment in four clear steps—built
                for speed, transparency, and peace of mind.
              </p>
            </div>
            <Link
              href="/how-it-works"
              className={cn(
                buttonVariants({ variant: "outline-purple", size: "default" }),
                "w-fit rounded-xl"
              )}
            >
              Read Full Process
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-heading text-2xl font-extrabold text-[#301078]/20 tabular-nums dark:text-white/15">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Extra Section 2: Reference Section 08 Wide Split Case-Study Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-[#17113B] text-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Worksite Editorial Photo */}
            <div className="relative min-h-[260px] lg:col-span-5 lg:min-h-[340px]">
              <Image
                src="/images/hero/case-study-contractor.jpg"
                alt="Commercial project manager reviewing site schedules with Rentora equipment fleet"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#17113B]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#301078]/60" />
            </div>

            {/* Right Diagonal Purple Content Panel */}
            <div className="case-study-diagonal relative z-10 flex flex-col justify-center bg-gradient-to-br from-[#301078] via-[#2A0E6B] to-[#17113B] p-7 sm:p-10 lg:col-span-7 lg:-ml-10 lg:pl-16">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#A7F000] uppercase">
                <ShieldCheck className="size-3.5" />
                Trusted Fleet Highlight
              </span>

              <div className="mt-4 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-7">
                  <h3 className="font-heading text-2xl leading-tight font-extrabold sm:text-3xl">
                    How Commercial Teams Keep Tight Schedules Moving
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/80">
                    Instead of tying up capital in idle machines, verified teams
                    scale earthmoving, aerial access, and power gear on demand
                    with predictable weekly rates and direct owner support.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href="/equipment"
                      className={cn(
                        buttonVariants({ variant: "lime", size: "default" }),
                        "rounded-xl"
                      )}
                    >
                      Explore Verified Fleet
                      <ArrowRight className="size-4" />
                    </Link>
                    <Link
                      href="/register"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "default" }),
                        "rounded-xl border-white/30 bg-white/5 text-white hover:bg-white hover:text-[#17113B]"
                      )}
                    >
                      List Your Equipment
                    </Link>
                  </div>
                </div>

                {/* Right KPI Callouts */}
                <div className="space-y-4 border-t border-white/15 pt-5 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#A7F000]/15 text-[#A7F000]">
                      <BarChart3 className="size-5" />
                    </span>
                    <div>
                      <p className="font-heading text-2xl leading-none font-extrabold text-[#A7F000] tabular-nums">
                        30%
                      </p>
                      <p className="mt-1 text-xs font-medium text-white/85">
                        Faster dispatch turnaround vs. offline brokers
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#A7F000]/15 text-[#A7F000]">
                      <CalendarClock className="size-5" />
                    </span>
                    <div>
                      <p className="font-heading text-2xl leading-none font-extrabold text-[#A7F000] tabular-nums">
                        24/7
                      </p>
                      <p className="mt-1 text-xs font-medium text-white/85">
                        Online booking visibility &amp; Stripe receipts
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
