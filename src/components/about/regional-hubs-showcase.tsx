"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Layers,
  MapPin,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { DISPATCH_HUBS } from "@/components/about/about-data";
import type { CategoryMeta } from "@/types";

export function RegionalHubsShowcase({
  categories,
}: {
  categories: CategoryMeta[];
}) {
  const prefersReduced = useReducedMotion();
  const [selectedHubId, setSelectedHubId] = React.useState(DISPATCH_HUBS[0].id);

  const activeHub =
    DISPATCH_HUBS.find((h) => h.id === selectedHubId) ?? DISPATCH_HUBS[0];

  return (
    <section
      id="dispatch-network"
      className="border-y border-border/70 bg-white py-16 sm:py-22 dark:bg-[#130E2E]"
    >
      <div className="rentora-container space-y-14">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
              Regional Dispatch Network
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Select a hub below to inspect active fleet density, typical
              haulage windows, and primary equipment sectors available nearby.
            </p>
          </div>
          <Link
            href="/equipment"
            className={cn(
              buttonVariants({ variant: "outline-purple", size: "default" }),
              "w-fit rounded-xl"
            )}
          >
            Search by Location
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Interactive Hub Network + Live Hub Card */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Interactive Hub Radar Network & Selector List */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#17113B] p-5 text-white shadow-xl sm:p-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-3.5">
                <div className="flex items-center gap-2">
                  <Radio className="size-4 text-[#A7F000]" />
                  <span className="font-heading text-xs font-bold tracking-wide uppercase">
                    Live Coverage Topology
                  </span>
                </div>
                <span className="rounded-full bg-[#A7F000]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#A7F000]">
                  5 Active Zones
                </span>
              </div>

              {/* Stylized Interactive Coordinate Map */}
              <div className="relative mt-4 h-56 overflow-hidden rounded-2xl border border-white/12 bg-[#110B2B] sm:h-64">
                {/* Subtle Coordinate Grid */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-15"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(167,240,0,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(167,240,0,0.28) 1px, transparent 1px)",
                    backgroundSize: "36px 36px",
                  }}
                />

                {/* Connecting Corridor SVG Lines from Central Dhaka Hub */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 size-full"
                >
                  {DISPATCH_HUBS.slice(1).map((hub) => {
                    const isHighlighted =
                      hub.id === activeHub.id || activeHub.id === "dhaka";
                    return (
                      <line
                        key={hub.id}
                        x1={DISPATCH_HUBS[0].mapX}
                        y1={DISPATCH_HUBS[0].mapY}
                        x2={hub.mapX}
                        y2={hub.mapY}
                        stroke={
                          isHighlighted
                            ? "rgba(167, 240, 0, 0.65)"
                            : "rgba(255, 255, 255, 0.2)"
                        }
                        strokeWidth={isHighlighted ? "0.7" : "0.45"}
                        strokeDasharray="1.8 1.4"
                      />
                    );
                  })}
                </svg>

                {/* Clickable Hub Pins */}
                {DISPATCH_HUBS.map((hub) => {
                  const isActive = hub.id === activeHub.id;
                  return (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => setSelectedHubId(hub.id)}
                      aria-label={`Select ${hub.name}`}
                      aria-pressed={isActive}
                      style={{
                        left: `${hub.mapX}%`,
                        top: `${hub.mapY}%`,
                      }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-none"
                    >
                      {isActive && !prefersReduced && (
                        <motion.span
                          initial={{ scale: 0.7, opacity: 0.8 }}
                          animate={{ scale: 2.3, opacity: 0 }}
                          transition={{
                            duration: 1.6,
                            repeat: Infinity,
                            ease: "easeOut",
                          }}
                          className="pointer-events-none absolute inset-0 rounded-full bg-[#A7F000]"
                        />
                      )}
                      <span
                        className={cn(
                          "relative flex size-4 items-center justify-center rounded-full border-2 transition-transform",
                          isActive
                            ? "scale-125 border-white bg-[#A7F000] shadow-lg shadow-[#A7F000]/40"
                            : "border-white/70 bg-[#301078] group-hover:scale-115 group-hover:bg-[#A7F000]"
                        )}
                      />
                      <span
                        className={cn(
                          "pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 rounded-md px-2 py-0.5 text-[10px] font-bold whitespace-nowrap transition-colors",
                          isActive
                            ? "bg-[#A7F000] text-[#17113B]"
                            : "bg-[#17113B]/90 text-white/80 group-hover:text-white"
                        )}
                      >
                        {hub.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Hub Pill Selector */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DISPATCH_HUBS.map((hub) => {
                const isActive = hub.id === activeHub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setSelectedHubId(hub.id)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-all",
                      isActive
                        ? "border-[#A7F000] bg-[#301078] text-white shadow-sm"
                        : "border-white/12 bg-white/[0.04] text-white/75 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <MapPin
                        className={cn(
                          "size-3.5 shrink-0",
                          isActive ? "text-[#A7F000]" : "text-white/50"
                        )}
                      />
                      <span className="truncate font-semibold">{hub.name}</span>
                    </span>
                    <span className="shrink-0 font-heading font-bold text-[#A7F000] tabular-nums">
                      {hub.activeUnits}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Animated Active Hub Dossier */}
          <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-[#F5F5F8] p-5 shadow-xs sm:p-6 lg:col-span-6 dark:bg-[#1A1340]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeHub.id}
                initial={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }
                }
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  {/* Hub Featured Equipment Photo */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-muted">
                    <Image
                      src={activeHub.featuredImage}
                      alt={activeHub.featuredAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17113B]/80 via-[#17113B]/15 to-transparent" />
                    <div className="absolute right-3.5 bottom-3.5 left-3.5 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-heading text-lg font-extrabold text-white sm:text-xl">
                          {activeHub.name}
                        </p>
                        <p className="text-xs text-white/80">
                          {activeHub.region}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A7F000] px-3 py-1 text-[11px] font-bold text-[#17113B]">
                        <Clock className="size-3.5" />
                        {activeHub.eta}
                      </span>
                    </div>
                  </div>

                  {/* Hub Description & Stats */}
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {activeHub.summary}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-border bg-card p-3.5">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Active Fleet Units
                      </p>
                      <p className="mt-1 font-heading text-2xl font-extrabold text-[#17113B] tabular-nums dark:text-white">
                        {activeHub.activeUnits}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-3.5">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Verified Fleet Owners
                      </p>
                      <p className="mt-1 flex items-baseline gap-1.5 font-heading text-2xl font-extrabold text-[#17113B] tabular-nums dark:text-white">
                        {activeHub.verifiedOwners}
                        <ShieldCheck className="size-4 text-[#301078] dark:text-[#A7F000]" />
                      </p>
                    </div>
                  </div>

                  {/* Direct Category Jump Chips */}
                  <div className="mt-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                      <Layers className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                      Top sectors at this hub
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {activeHub.topCategories.map((cat) => (
                        <Link
                          key={cat}
                          href={`/equipment?category=${encodeURIComponent(cat)}`}
                          className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[#301078] hover:text-[#301078] dark:hover:border-[#A7F000] dark:hover:text-[#A7F000]"
                        >
                          {cat}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-2">
                  <Link
                    href={`/equipment?search=${encodeURIComponent(
                      activeHub.name.split(" ")[0]
                    )}`}
                    className={cn(
                      buttonVariants({ variant: "purple", size: "default" }),
                      "w-full rounded-xl dark:bg-[#A7F000] dark:text-[#17113B] dark:hover:bg-[#94D600]"
                    )}
                  >
                    Browse {activeHub.name.split(" ")[0]} Equipment
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Compact 6-Sector Coverage Strip */}
        <div>
          <p className="font-heading text-sm font-bold tracking-wide text-muted-foreground uppercase">
            Six Specialized Equipment Categories Under One Roof
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/equipment?category=${encodeURIComponent(cat.name)}`}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-[#F5F5F8]/70 p-4 transition-all hover:-translate-y-0.5 hover:border-[#301078]/40 hover:bg-card hover:shadow-xs dark:bg-[#1A1340]/70 dark:hover:border-[#A7F000]/45"
              >
                <span className="font-heading text-xl font-extrabold text-[#301078] tabular-nums dark:text-[#A7F000]">
                  {cat.count}
                </span>
                <div className="mt-2">
                  <p className="font-heading text-xs font-bold text-foreground group-hover:text-[#301078] dark:group-hover:text-[#A7F000]">
                    {cat.shortTitle}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                    {cat.examples}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
