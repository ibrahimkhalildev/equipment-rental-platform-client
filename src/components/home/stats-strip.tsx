"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CalendarCheck2, HardHat, MapPin, ShieldCheck } from "lucide-react";

const METRICS = [
  {
    icon: HardHat,
    value: "160+",
    label: "Active Fleet Listings",
    sub: "Vetted across six industries",
  },
  {
    icon: ShieldCheck,
    value: "100%",
    label: "Admin-Approved Owners",
    sub: "Inspected before going live",
  },
  {
    icon: MapPin,
    value: "12+",
    label: "Regional Dispatch Hubs",
    sub: "Dhaka, Gazipur & Chattogram",
  },
  {
    icon: CalendarCheck2,
    value: "98%",
    label: "Verified On-Time Handover",
    sub: "Tracked from booking to return",
  },
];

export function StatsStrip() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-label="Rentora marketplace highlights"
      className="border-b border-border bg-white dark:bg-[#140F33]"
    >
      <div className="rentora-container py-6">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:divide-x lg:divide-border">
          {METRICS.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <motion.div
                key={metric.label}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="flex items-center gap-3.5 lg:pl-6 first:lg:pl-0"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#301078]/8 text-[#301078] dark:bg-[#A7F000]/12 dark:text-[#A7F000]">
                  <Icon className="size-6" />
                </div>
                <div>
                  <p className="font-heading text-2xl leading-none font-extrabold text-[#17113B] tabular-nums dark:text-white">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-foreground">
                    {metric.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {metric.sub}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
