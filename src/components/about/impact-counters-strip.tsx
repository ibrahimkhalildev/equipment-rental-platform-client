"use client";

import * as React from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  CalendarCheck2,
  HardHat,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  IMPACT_METRICS,
  type ImpactMetric,
} from "@/components/about/about-data";

const METRIC_ICONS = {
  listings: HardHat,
  bookings: CalendarCheck2,
  members: Users,
  ontime: ShieldCheck,
} as const;

function AnimatedCounterValue({
  target,
  suffix,
}: {
  target: number;
  suffix: string;
}) {
  const prefersReduced = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!inView || prefersReduced) {
      node.textContent = `${target.toLocaleString()}${suffix}`;
      return;
    }

    const controls = animate(0, target, {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(latest) {
        node.textContent = `${Math.round(latest).toLocaleString()}${suffix}`;
      },
    });

    return () => controls.stop();
  }, [inView, prefersReduced, target, suffix]);

  return (
    <span ref={ref} className="tabular-nums">
      {target.toLocaleString()}
      {suffix}
    </span>
  );
}

export function ImpactCountersStrip() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-label="Rentora operational scale"
      className="border-b border-border bg-white dark:bg-[#140F33]"
    >
      <div className="rentora-container py-8 sm:py-10">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:divide-x lg:divide-border">
          {IMPACT_METRICS.map((metric: ImpactMetric, idx: number) => {
            const Icon =
              METRIC_ICONS[metric.id as keyof typeof METRIC_ICONS] ?? HardHat;
            return (
              <motion.div
                key={metric.id}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="flex items-start gap-3.5 lg:pl-6 first:lg:pl-0"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                  <Icon className="size-5.5" />
                </span>
                <div>
                  <p className="font-heading text-2xl leading-none font-extrabold text-[#17113B] sm:text-3xl dark:text-white">
                    <AnimatedCounterValue
                      target={metric.target}
                      suffix={metric.suffix}
                    />
                  </p>
                  <p className="mt-1.5 text-xs font-bold text-foreground sm:text-sm">
                    {metric.label}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                    {metric.detail}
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
