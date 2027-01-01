"use client";

import * as React from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  CreditCard,
  HardHat,
  Heart,
  ImageUp,
  Lock,
  MapPin,
  PackageCheck,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import {
  WORKFLOW_STEPS,
  type JourneyRole,
  type WorkflowStepItem,
} from "@/components/how-it-works/how-it-works-data";

interface AnimatedWorkflowTimelineProps {
  role: JourneyRole;
  onRoleChange: (role: JourneyRole) => void;
}

/* -------------------------------------------------------------------------- */
/* Interactive Step Preview Cards (one authentic mini-UI per workflow step)   */
/* -------------------------------------------------------------------------- */

function RenterSearchPreview() {
  const prefersReduced = useReducedMotion();
  const [selectedCat, setSelectedCat] = React.useState(0);
  const presets = [
    {
      label: "Construction",
      matches: [
        { name: "CAT 320GC Excavator", city: "Dhaka", price: "৳15,000/day", stock: "4 open" },
        { name: "SkyJack 26ft Scissor Lift", city: "Gazipur", price: "৳6,500/day", stock: "6 open" },
      ],
    },
    {
      label: "Photography",
      matches: [
        { name: "6K Cinema Rig Kit", city: "Banani", price: "৳9,500/day", stock: "3 open" },
        { name: "Heavy-Lift 8K Drone", city: "Gulshan", price: "৳11,000/day", stock: "2 open" },
      ],
    },
    {
      label: "Vehicles",
      matches: [
        { name: "JCB 540 Telehandler", city: "Chattogram", price: "৳12,500/day", stock: "3 open" },
        { name: "Toyota 3-Ton Forklift", city: "Narayanganj", price: "৳38,000/wk", stock: "5 open" },
      ],
    },
  ];
  const current = presets[selectedCat];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <Search className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
          <span>Search verified listings...</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-md bg-[#301078]/10 px-2 py-0.5 text-[10px] font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
          <SlidersHorizontal className="size-3" />
          Live Filters
        </span>
      </div>

      {/* Interactive Category Filter Chips */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {presets.map((preset, idx) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setSelectedCat(idx)}
            className={cn(
              "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
              selectedCat === idx
                ? "bg-[#301078] text-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.label}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="mt-3.5 space-y-2.5"
        >
          {current.matches.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background/70 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate font-heading text-xs font-bold text-foreground sm:text-sm">
                  {item.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                  <MapPin className="size-3 text-[#301078] dark:text-[#A7F000]" />
                  {item.city}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-heading text-xs font-extrabold text-foreground tabular-nums sm:text-sm">
                  {item.price}
                </p>
                <span className="inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                  {item.stock}
                </span>
              </div>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function RenterInspectPreview() {
  const prefersReduced = useReducedMotion();
  const [saved, setSaved] = React.useState(true);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-md bg-[#301078]/10 px-2 py-0.5 text-[11px] font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
            <ShieldCheck className="size-3" />
            Verified Owner
          </span>
          <p className="mt-2 font-heading text-base font-bold text-foreground">
            Apex Fleet Solutions
          </p>
          <p className="text-xs text-muted-foreground">
            Tejgaon Hub, Dhaka &bull; Condition: Heavy-Duty Ready
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={prefersReduced ? undefined : { scale: 0.9 }}
          onClick={() => setSaved((s) => !s)}
          aria-label={saved ? "Remove from sample favorites" : "Save to sample favorites"}
          className={cn(
            "flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
            saved
              ? "border-[#301078] bg-[#A7F000] text-[#17113B]"
              : "border-border bg-background text-muted-foreground hover:text-foreground"
          )}
        >
          <Heart className={cn("size-3.5", saved && "fill-current")} />
          {saved ? "Favorited" : "Save"}
        </motion.button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "Stock", value: "3 Units" },
          { label: "Min Term", value: "1 Day" },
          { label: "Inspection", value: "Passed" },
        ].map((spec) => (
          <div
            key={spec.label}
            className="rounded-xl border border-border bg-background/70 p-2.5 text-center"
          >
            <p className="text-[10px] font-medium text-muted-foreground">
              {spec.label}
            </p>
            <p className="mt-0.5 font-heading text-xs font-bold text-foreground">
              {spec.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3.5 flex items-center justify-between rounded-xl bg-[#301078]/6 px-3 py-2 text-[11px] dark:bg-white/5">
        <span className="text-muted-foreground">Rental Terms &amp; Handover</span>
        <span className="font-semibold text-[#301078] dark:text-[#A7F000]">
          {saved ? "Synced to Dashboard" : "Click Save to test"}
        </span>
      </div>
    </div>
  );
}

function RenterCheckoutPreview() {
  return (
    <div className="rounded-2xl border border-border bg-[#17113B] p-5 text-white shadow-sm">
      <div className="flex items-center justify-between border-b border-white/12 pb-3">
        <div className="flex items-center gap-2">
          <CreditCard className="size-4 text-[#A7F000]" />
          <span className="font-heading text-xs font-bold tracking-wide uppercase">
            Booking &amp; Stripe Summary
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
          <Check className="size-3" />
          Stock Checked
        </span>
      </div>

      <div className="mt-3.5 space-y-2 text-xs">
        <div className="flex items-center justify-between text-white/75">
          <span>Rental window</span>
          <span className="font-semibold text-white tabular-nums">
            5 Days &times; 2 Units
          </span>
        </div>
        <div className="flex items-center justify-between text-white/75">
          <span>Unit rate</span>
          <span className="font-semibold text-white tabular-nums">
            ৳6,500 / day
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-white/12 pt-2.5 text-sm">
          <span className="font-semibold text-white/90">Total via Stripe</span>
          <span className="font-heading text-lg font-extrabold text-[#A7F000] tabular-nums">
            ৳65,000
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-white/8 px-3 py-2 text-[11px] text-white/80">
        <span className="flex items-center gap-1.5">
          <Lock className="size-3.5 text-[#A7F000]" />
          256-bit Stripe Checkout
        </span>
        <span className="font-semibold text-[#A7F000]">Instant Receipt</span>
      </div>
    </div>
  );
}

function RenterHandoverPreview() {
  const prefersReduced = useReducedMotion();
  const milestones = [
    { label: "Booked", done: true },
    { label: "Stripe Paid", done: true },
    { label: "On Site", active: true },
    { label: "Returned", done: false },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-heading text-sm font-bold text-foreground">
            Ref #RNT-4821
          </p>
          <p className="text-xs text-muted-foreground">
            Banani Site B &bull; Handover Scheduled
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A7F000] px-2.5 py-1 text-[11px] font-bold text-[#17113B]">
          <Truck className="size-3" />
          Active
        </span>
      </div>

      <div className="relative mt-5 grid grid-cols-4 gap-2">
        <div
          aria-hidden="true"
          className="absolute top-3.5 right-[12.5%] left-[12.5%] h-0.5 bg-border"
        />
        <motion.div
          aria-hidden="true"
          initial={prefersReduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-3.5 left-[12.5%] h-0.5 w-[50%] origin-left bg-[#301078] dark:bg-[#A7F000]"
        />
        {milestones.map((m) => (
          <div key={m.label} className="relative z-10 flex flex-col items-center text-center">
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full border-2 text-xs font-bold",
                m.done
                  ? "border-[#301078] bg-[#301078] text-[#A7F000] dark:border-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
                  : m.active
                  ? "border-[#301078] bg-[#A7F000] text-[#17113B] ring-4 ring-[#A7F000]/30"
                  : "border-border bg-background text-muted-foreground"
              )}
            >
              {m.done ? <Check className="size-3.5" /> : <CalendarClock className="size-3.5" />}
            </span>
            <span className="mt-2 text-[10px] font-semibold text-foreground">
              {m.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function OwnerListPreview() {
  const prefersReduced = useReducedMotion();
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
          <ImageUp className="size-4 text-[#301078] dark:text-[#A7F000]" />
          imgbb Media Upload
        </span>
        <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
          Status: Pending
        </span>
      </div>

      <div className="mt-3.5 rounded-xl border border-dashed border-[#301078]/35 bg-background/70 p-3 dark:border-[#A7F000]/35">
        <div className="flex items-center justify-between text-xs">
          <span className="truncate font-medium text-foreground">
            tower-light-led-4000w.jpg
          </span>
          <span className="font-heading font-bold text-[#301078] tabular-nums dark:text-[#A7F000]">
            100%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={prefersReduced ? false : { width: "18%" }}
            whileInView={{ width: "100%" }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-[#301078] dark:bg-[#A7F000]"
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
        <div className="rounded-lg bg-muted/70 px-3 py-2">
          <span className="text-muted-foreground">Pricing Tier</span>
          <p className="font-bold text-foreground">Daily &bull; ৳5,500</p>
        </div>
        <div className="rounded-lg bg-muted/70 px-3 py-2">
          <span className="text-muted-foreground">Stock Ready</span>
          <p className="font-bold text-foreground">4 Units</p>
        </div>
      </div>
    </div>
  );
}

function OwnerApprovePreview() {
  const [approved, setApproved] = React.useState(true);
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-heading text-sm font-bold text-foreground">
            Admin Moderation Check
          </p>
          <p className="text-xs text-muted-foreground">
            Click toggle to preview status transition
          </p>
        </div>
        <button
          type="button"
          onClick={() => setApproved((a) => !a)}
          className={cn(
            "cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors",
            approved
              ? "bg-emerald-500 text-white"
              : "bg-amber-400 text-[#17113B]"
          )}
        >
          {approved ? "Approved Live" : "Pending Review"}
        </button>
      </div>

      <div className="mt-4 space-y-2">
        {[
          "Specifications & condition verified",
          "Rental terms & stock count confirmed",
          "Visible in public search & category grids",
        ].map((line, i) => (
          <div
            key={line}
            className="flex items-center gap-2 rounded-lg bg-background/70 px-3 py-2 text-xs"
          >
            <CheckCircle2
              className={cn(
                "size-4 shrink-0 transition-colors",
                approved || i < 2
                  ? "text-emerald-600 dark:text-[#A7F000]"
                  : "text-muted-foreground/40"
              )}
            />
            <span className="text-foreground">{line}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function OwnerBookingPreview() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-heading text-xs font-bold text-foreground uppercase">
          <PackageCheck className="size-4 text-[#301078] dark:text-[#A7F000]" />
          New Paid Booking
        </span>
        <span className="rounded-full bg-[#A7F000] px-2.5 py-0.5 text-[10px] font-bold text-[#17113B]">
          Stripe Settled
        </span>
      </div>

      <div className="mt-3.5 rounded-xl border border-border bg-background/70 p-3.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-foreground">Nadia Rahman</span>
          <span className="font-heading font-extrabold text-[#301078] tabular-nums dark:text-[#A7F000]">
            ৳45,000
          </span>
        </div>
        <p className="mt-1 text-muted-foreground">
          3 Days &bull; Qty: 1 &bull; Delivery: House 24, Banani, Dhaka
        </p>
        <div className="mt-2.5 flex items-center justify-between border-t border-border/70 pt-2 text-[11px]">
          <span className="text-muted-foreground">Remaining Inventory</span>
          <span className="font-semibold text-foreground tabular-nums">
            3 &rarr; 2 units open
          </span>
        </div>
      </div>
    </div>
  );
}

function OwnerPayoutPreview() {
  const prefersReduced = useReducedMotion();
  const bars = [
    { month: "Aug", pct: 46 },
    { month: "Sep", pct: 62 },
    { month: "Oct", pct: 58 },
    { month: "Nov", pct: 76 },
    { month: "Dec", pct: 88 },
    { month: "Jan", pct: 100 },
  ];

  return (
    <div className="rounded-2xl border border-border bg-[#17113B] p-5 text-white shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white/70">
            <BarChart3 className="size-3.5 text-[#A7F000]" />
            Monthly Owner Earnings
          </p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-[#A7F000] tabular-nums">
            ৳432,000
          </p>
        </div>
        <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/85">
          18 Completed
        </span>
      </div>

      <div className="mt-4 flex h-24 items-end gap-2.5">
        {bars.map((bar, idx) => (
          <div key={bar.month} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex h-18 w-full items-end overflow-hidden rounded-t-md bg-white/8">
              <motion.div
                initial={prefersReduced ? false : { height: 0 }}
                whileInView={{ height: `${bar.pct}%` }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn(
                  "w-full rounded-t-md",
                  idx === bars.length - 1 ? "bg-[#A7F000]" : "bg-[#6D28D9]"
                )}
              />
            </div>
            <span className="text-[10px] font-medium text-white/65">
              {bar.month}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepPreviewCard({ type }: { type: WorkflowStepItem["previewType"] }) {
  switch (type) {
    case "renter-search":
      return <RenterSearchPreview />;
    case "renter-inspect":
      return <RenterInspectPreview />;
    case "renter-checkout":
      return <RenterCheckoutPreview />;
    case "renter-handover":
      return <RenterHandoverPreview />;
    case "owner-list":
      return <OwnerListPreview />;
    case "owner-approve":
      return <OwnerApprovePreview />;
    case "owner-booking":
      return <OwnerBookingPreview />;
    case "owner-payout":
      return <OwnerPayoutPreview />;
  }
}

/* -------------------------------------------------------------------------- */
/* Main Scroll-Scrubbed Timeline Section                                      */
/* -------------------------------------------------------------------------- */

export function AnimatedWorkflowTimeline({
  role,
  onRoleChange,
}: AnimatedWorkflowTimelineProps) {
  const prefersReduced = useReducedMotion();
  const timelineRef = React.useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 65%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  const steps = WORKFLOW_STEPS[role];

  return (
    <section
      id="workflow-steps"
      className="border-b border-border/70 bg-white py-16 sm:py-22 dark:bg-[#130E2E]"
    >
      <div className="rentora-container">
        {/* Section Heading + Synchronized Audience Switch */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
              {role === "renter"
                ? "How Renting Works on Rentora"
                : "How Listing Works for Owners"}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {role === "renter"
                ? "Every reservation follows four predictable stages—from verified search results to Stripe-backed site handover."
                : "Publish idle machinery, pass platform quality checks, and collect pre-paid bookings from verified renters."}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Switch step-by-step guide role"
            className="inline-flex w-fit items-center rounded-xl border border-border bg-[#F5F5F8] p-1 dark:bg-[#1A1340]"
          >
            {(
              [
                { id: "renter", label: "For Renters", icon: HardHat },
                { id: "owner", label: "For Owners", icon: Building2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = role === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onRoleChange(tab.id)}
                  className={cn(
                    "relative flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors sm:text-sm",
                    active
                      ? "text-white dark:text-[#17113B]"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="timelineRolePill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 400, damping: 30 }
                      }
                      className="absolute inset-0 rounded-lg bg-[#301078] dark:bg-[#A7F000]"
                    />
                  )}
                  <Icon className="relative z-10 size-4" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scroll-Scrubbed Spine & Step Stations */}
        <div ref={timelineRef} className="relative mt-12 sm:mt-14">
          {/* Desktop Vertical Spine Rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 bottom-4 left-6 hidden w-1 rounded-full bg-border lg:left-1/2 lg:block lg:-translate-x-1/2"
          >
            <motion.div
              style={{ scaleY: prefersReduced ? 1 : smoothProgress }}
              className="h-full w-full origin-top rounded-full bg-gradient-to-b from-[#301078] via-[#4A1FA8] to-[#A7F000] dark:from-[#A7F000] dark:to-[#6B46E5]"
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.ol
              key={role}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="space-y-10 lg:space-y-14"
            >
              {steps.map((item, idx) => {
                const isReversed = idx % 2 === 1;
                return (
                  <motion.li
                    key={item.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12"
                  >
                    {/* Center Station Number Node (Desktop) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 lg:flex"
                    >
                      <span className="flex size-13 items-center justify-center rounded-2xl border-4 border-white bg-[#301078] font-heading text-base font-extrabold text-[#A7F000] shadow-md tabular-nums dark:border-[#130E2E] dark:bg-[#A7F000] dark:text-[#17113B]">
                        {item.step}
                      </span>
                    </div>

                    {/* Narrative Column */}
                    <div
                      className={cn(
                        "lg:col-span-5",
                        isReversed ? "lg:order-2 lg:col-start-8" : "lg:order-1"
                      )}
                    >
                      <div className="flex items-center gap-3 lg:hidden">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#301078] font-heading text-sm font-extrabold text-[#A7F000] tabular-nums dark:bg-[#A7F000] dark:text-[#17113B]">
                          {item.step}
                        </span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          Step {item.step} of 04
                        </span>
                      </div>

                      <h3 className="mt-3 font-heading text-2xl leading-tight font-extrabold text-foreground lg:mt-0">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-[#301078] dark:text-[#A7F000]">
                        {item.subtitle}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>

                      <ul className="mt-4 space-y-2">
                        {item.highlights.map((hl) => (
                          <li
                            key={hl}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-foreground/90 sm:text-sm"
                          >
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5">
                        {item.actionHref.startsWith("#") ? (
                          <a
                            href={item.actionHref}
                            className={cn(
                              buttonVariants({ variant: "outline-purple", size: "default" }),
                              "rounded-xl"
                            )}
                          >
                            {item.actionLabel}
                            <ArrowRight className="size-4" />
                          </a>
                        ) : (
                          <Link
                            href={item.actionHref}
                            className={cn(
                              buttonVariants({ variant: "outline-purple", size: "default" }),
                              "rounded-xl"
                            )}
                          >
                            {item.actionLabel}
                            <ArrowRight className="size-4" />
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Interactive Micro-UI Column */}
                    <div
                      className={cn(
                        "lg:col-span-5",
                        isReversed ? "lg:order-1 lg:col-start-1" : "lg:order-2 lg:col-start-8"
                      )}
                    >
                      <div className="rounded-3xl border border-border/80 bg-[#F5F5F8] p-3.5 sm:p-4 dark:bg-[#1A1340]/75">
                        <StepPreviewCard type={item.previewType} />
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </motion.ol>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
