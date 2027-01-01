"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BadgeDollarSign,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { cn } from "cn";
import {
  COMPARISON_ROWS,
  OPERATING_PRINCIPLES,
} from "@/components/about/about-data";

const PRINCIPLE_ICONS = {
  "inspected-first": ShieldCheck,
  "transparent-math": BadgeDollarSign,
  "dual-sided": Users,
  "reliable-access": Layers,
} as const;

type ComparisonFocus = "rentora" | "traditional";

export function StoryAndComparison() {
  const prefersReduced = useReducedMotion();
  const [focusView, setFocusView] = React.useState<ComparisonFocus>("rentora");

  return (
    <section className="py-16 sm:py-22">
      <div className="rentora-container space-y-18">
        {/* Part 1: Why Rentora Exists + Interactive Comparison Table */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Narrative */}
          <div className="lg:col-span-5">
            <h2 className="font-heading text-3xl leading-tight font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
              Why We Built Rentora
            </h2>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              <p>
                Across construction pads, film sets, logistics warehouses,
                farms, and live event venues, teams face the same recurring
                bottleneck: buying specialized machinery locks up working
                capital, yet renting through informal brokers wastes days on
                opaque quotes and uncertain stock.
              </p>
              <p>
                At the same time, fleet owners and studio houses hold millions
                in reliable equipment sitting idle between contracts. Rentora
                closes that gap with one transparent marketplace where every
                listing is verified by platform admins, stock counts stay
                accurate, and payments run through Stripe Checkout.
              </p>
            </div>

            {/* Concrete Mission Pull Block */}
            <div className="mt-6 rounded-2xl border-l-4 border-[#A7F000] bg-[#17113B] p-5 text-white shadow-md">
              <p className="font-heading text-base leading-snug font-bold sm:text-lg">
                &ldquo;Rent Smart. Own Less.&rdquo;
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                Equip projects on demand for days, weeks, or months—while
                verified owners turn downtime into predictable earnings.
              </p>
            </div>
          </div>

          {/* Right Interactive Comparison Board */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              {/* Header Bar with Animated Perspective Switch */}
              <div className="flex flex-col justify-between gap-4 border-b border-border bg-[#F5F5F8]/80 px-5 py-4 sm:flex-row sm:items-center sm:px-6 dark:bg-[#1A1340]/80">
                <div>
                  <h3 className="font-heading text-base font-extrabold text-foreground uppercase sm:text-lg">
                    How Rentora Replaces Friction
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Switch views to compare broker rentals against Rentora
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Compare traditional rental vs Rentora"
                  className="inline-flex w-fit items-center rounded-xl border border-border bg-card p-1"
                >
                  {(
                    [
                      { id: "rentora", label: "With Rentora" },
                      { id: "traditional", label: "Old Broker Way" },
                    ] as const
                  ).map((tab) => {
                    const active = focusView === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFocusView(tab.id)}
                        className={cn(
                          "relative cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                          active
                            ? "text-white dark:text-[#17113B]"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="aboutComparePill"
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 400, damping: 30 }
                            }
                            className={cn(
                              "absolute inset-0 rounded-lg",
                              tab.id === "rentora"
                                ? "bg-[#301078] dark:bg-[#A7F000]"
                                : "bg-[#6B6680] dark:bg-white/80"
                            )}
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated Comparison Rows */}
              <div className="divide-y divide-border/80">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.topic}
                    className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-6"
                  >
                    <div className="sm:col-span-4">
                      <p className="font-heading text-sm font-bold text-foreground">
                        {row.topic}
                      </p>
                    </div>
                    <div className="sm:col-span-8">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${row.topic}-${focusView}`}
                          initial={
                            prefersReduced
                              ? { opacity: 0 }
                              : { opacity: 0, x: focusView === "rentora" ? 8 : -8 }
                          }
                          animate={{ opacity: 1, x: 0 }}
                          exit={
                            prefersReduced
                              ? { opacity: 0 }
                              : { opacity: 0, x: focusView === "rentora" ? -8 : 8 }
                          }
                          transition={{ duration: 0.2 }}
                          className={cn(
                            "flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm",
                            focusView === "rentora"
                              ? "bg-[#301078]/6 text-foreground dark:bg-[#A7F000]/10"
                              : "bg-muted/70 text-muted-foreground"
                          )}
                        >
                          {focusView === "rentora" ? (
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                          ) : (
                            <XCircle className="mt-0.5 size-4 shrink-0 text-destructive/75" />
                          )}
                          <span>
                            {focusView === "rentora"
                              ? row.rentora
                              : row.traditional}
                          </span>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Four Operating Standards */}
        <div>
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
              Standards Behind Every Booking
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Practical guardrails engineered directly into the marketplace so
              crews and owners never have to guess where a reservation stands.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {OPERATING_PRINCIPLES.map((item, idx) => {
              const Icon =
                PRINCIPLE_ICONS[item.id as keyof typeof PRINCIPLE_ICONS] ??
                ShieldCheck;
              return (
                <motion.article
                  key={item.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.36, delay: idx * 0.06 }}
                  className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-[#301078]/35 dark:hover:border-[#A7F000]/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-[#301078] text-[#A7F000]">
                      <Icon className="size-5" />
                    </span>
                    <span className="rounded-full bg-[#301078]/10 px-2.5 py-1 text-[11px] font-bold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                      {item.metric}
                    </span>
                  </div>

                  <h3 className="mt-5 font-heading text-lg font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {item.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
