"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  HardHat,
  KeyRound,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { cn } from "cn";
import { TRUST_ROLE_NODES } from "@/components/how-it-works/how-it-works-data";

const NODE_ICONS = {
  renter: HardHat,
  platform: ShieldCheck,
  owner: Building2,
} as const;

const SAFEGUARDS = [
  {
    icon: KeyRound,
    title: "Role-Based Access Control",
    description:
      "BetterAuth sessions paired with verified JWT role guards ensure Customers, Owners, and Admins each stay inside their authorized workspace.",
  },
  {
    icon: CreditCard,
    title: "Verified Payment Records",
    description:
      "Every completed Stripe Checkout updates booking payment status and writes an auditable receipt entry to the payments collection.",
  },
  {
    icon: Layers,
    title: "Live Stock Protection",
    description:
      "Available quantity is checked against requested units before payment begins, keeping fleet schedules reliable for every crew.",
  },
];

export function TrustArchitectureSection() {
  const prefersReduced = useReducedMotion();
  const [focusedNode, setFocusedNode] = React.useState<
    "renter" | "platform" | "owner"
  >("platform");

  return (
    <section className="border-y border-border/70 bg-white py-16 sm:py-22 dark:bg-[#130E2E]">
      <div className="rentora-container">
        <div className="max-w-2xl">
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
            One Marketplace, Three Verified Roles
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Rentora sits between renters and fleet owners—moderating listings,
            validating stock, and handling Stripe Checkout so both sides stay
            protected.
          </p>
        </div>

        {/* Interactive 3-Node Architecture Flow */}
        <div className="relative mt-10">
          {/* Desktop Animated Connecting Rails */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-[18%] left-[18%] hidden -translate-y-1/2 items-center justify-between lg:flex"
          >
            <div className="relative h-0.5 w-full overflow-hidden rounded-full bg-border">
              {!prefersReduced && (
                <motion.span
                  animate={{ x: ["-25%", "125%"] }}
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute inset-y-0 left-0 w-1/4 rounded-full bg-gradient-to-r from-transparent via-[#A7F000] to-transparent"
                />
              )}
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {TRUST_ROLE_NODES.map((node) => {
              const Icon = NODE_ICONS[node.id];
              const isCore = node.id === "platform";
              const isFocused = focusedNode === node.id;

              return (
                <motion.div
                  key={node.id}
                  onMouseEnter={() => setFocusedNode(node.id)}
                  onClick={() => setFocusedNode(node.id)}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  transition={{ duration: 0.2 }}
                  className={cn(
                    "flex cursor-pointer flex-col rounded-3xl border p-6 transition-all duration-200",
                    isCore
                      ? "border-[#301078] bg-[#17113B] text-white shadow-xl"
                      : isFocused
                      ? "border-[#301078] bg-[#F5F5F8] shadow-md dark:border-[#A7F000] dark:bg-[#1A1340]"
                      : "border-border bg-card shadow-xs hover:border-[#301078]/40 dark:hover:border-[#A7F000]/40"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        "flex size-11 items-center justify-center rounded-xl",
                        isCore
                          ? "bg-[#A7F000] text-[#17113B]"
                          : "bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]"
                      )}
                    >
                      <Icon className="size-5" />
                    </span>

                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-bold",
                        isCore
                          ? "bg-white/12 text-[#A7F000]"
                          : "bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]"
                      )}
                    >
                      {node.badge}
                    </span>
                  </div>

                  <p
                    className={cn(
                      "mt-5 font-heading text-xs font-bold tracking-wide uppercase",
                      isCore ? "text-[#A7F000]" : "text-muted-foreground"
                    )}
                  >
                    {node.roleTitle}
                  </p>
                  <h3
                    className={cn(
                      "mt-1 font-heading text-xl font-extrabold",
                      isCore ? "text-white" : "text-foreground"
                    )}
                  >
                    {node.headline}
                  </h3>

                  <ul className="mt-4 space-y-2.5 border-t border-current/10 pt-4">
                    {node.points.map((point) => (
                      <li
                        key={point}
                        className={cn(
                          "flex items-start gap-2 text-xs leading-relaxed sm:text-sm",
                          isCore ? "text-white/85" : "text-muted-foreground"
                        )}
                      >
                        <CheckCircle2
                          className={cn(
                            "mt-0.5 size-4 shrink-0",
                            isCore
                              ? "text-[#A7F000]"
                              : "text-[#301078] dark:text-[#A7F000]"
                          )}
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Supporting Security & Reliability Row */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {SAFEGUARDS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-border bg-[#F5F5F8]/80 p-5 dark:bg-[#1A1340]/70"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#301078] text-[#A7F000]">
                  <Icon className="size-4.5" />
                </span>
                <div>
                  <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
