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
    title: "Find Verified Equipment",
    description:
      "Filter the Rentora catalog by category, city, rental duration, budget range, and live stock availability.",
  },
  {
    step: "02",
    icon: CalendarClock,
    title: "Review Specs & Terms",
    description:
      "Inspect condition grades, verified owner profiles, and rental terms—and bookmark top options to your Favorites.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Book & Pay on Stripe",
    description:
      "Choose your dates and quantity for instant cost calculation, then settle securely through Stripe Checkout.",
  },
  {
    step: "04",
    icon: Truck,
    title: "Receive & Manage Online",
    description:
      "Coordinate handover on site while tracking payment status, rental periods, and receipts inside your dashboard.",
  },
];

export function HowItWorksAndCaseStudy() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="py-16 sm:py-20">
      <div className="rentora-container space-y-16">
        {/* How Rentora Works (4-Step Sequence) */}
        <div>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
                From Search to Site in Four Steps
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                A straightforward rental workflow crafted so your crew spends
                less time sourcing gear and more time delivering work.
              </p>
            </div>
            <Link
              href="/how-it-works"
              className={cn(
                buttonVariants({ variant: "outline-purple", size: "default" }),
                "w-fit rounded-xl"
              )}
            >
              See Full Guide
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

        {/* Wide Split Showcase Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-[#17113B] text-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Worksite Editorial Photo */}
            <div className="relative z-0 min-h-[260px] lg:col-span-5 lg:-mr-24 lg:min-h-[340px]">
              <Image
                src="/images/hero/case-study-contractor.jpg"
                alt="Site supervisor coordinating active Rentora fleet deployment"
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
                Rentora Field Impact
              </span>

              <div className="mt-4 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-7">
                  <h3 className="font-heading text-2xl leading-tight font-extrabold sm:text-3xl">
                    Built for High-Output Crews &amp; Growing Fleet Owners
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/80">
                    Rentora connects idle industrial assets with active project
                    timelines—helping renters avoid heavy upfront purchases
                    while fleet owners earn predictable recurring income.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href="/equipment"
                      className={cn(
                        buttonVariants({ variant: "lime", size: "default" }),
                        "rounded-xl"
                      )}
                    >
                      Browse Marketplace
                      <ArrowRight className="size-4" />
                    </Link>
                    <Link
                      href="/register"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "default" }),
                        "rounded-xl border-white/30 bg-white/5 text-white hover:bg-white hover:text-[#17113B]"
                      )}
                    >
                      Become an Owner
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
                        3x
                      </p>
                      <p className="mt-1 text-xs font-medium text-white/85">
                        Faster gear sourcing compared to manual rental brokers
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#A7F000]/15 text-[#A7F000]">
                      <CalendarClock className="size-5" />
                    </span>
                    <div>
                      <p className="font-heading text-2xl leading-none font-extrabold text-[#A7F000] tabular-nums">
                        100%
                      </p>
                      <p className="mt-1 text-xs font-medium text-white/85">
                        Verified booking records &amp; Stripe payment trails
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
