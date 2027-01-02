"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatBDT } from "@/lib/currency";
import { useAppStore } from "@/providers/app-store-provider";
import type { Equipment, RentalType } from "@/types";

const PLAN_OPTIONS: { id: RentalType; label: string; unitSingular: string; maxDuration: number }[] = [
  { id: "Daily", label: "Daily", unitSingular: "day", maxDuration: 14 },
  { id: "Weekly", label: "Weekly", unitSingular: "week", maxDuration: 8 },
  { id: "Monthly", label: "Monthly", unitSingular: "month", maxDuration: 6 },
];

export function BookingCostSimulator({
  equipment,
}: {
  equipment: Equipment[];
}) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { isAuthenticated } = useAppStore();

  const approvedList = React.useMemo(
    () => equipment.filter((item) => item.status === "Approved").slice(0, 4),
    [equipment]
  );

  const [selectedId, setSelectedId] = React.useState(
    approvedList[0]?.id ?? ""
  );
  const [rentalType, setRentalType] = React.useState<RentalType>("Daily");
  const [duration, setDuration] = React.useState(3);
  const [quantity, setQuantity] = React.useState(1);

  const activeItem =
    approvedList.find((item) => item.id === selectedId) ?? approvedList[0];

  if (!activeItem) return null;

  const planMeta =
    PLAN_OPTIONS.find((p) => p.id === rentalType) ?? PLAN_OPTIONS[0];

  const clampedDuration = Math.min(duration, planMeta.maxDuration);

  const unitRate =
    rentalType === "Daily"
      ? activeItem.rentalType === "Daily"
        ? activeItem.rentalPrice
        : Math.round(activeItem.weeklyPrice / 6)
      : rentalType === "Weekly"
      ? activeItem.weeklyPrice
      : activeItem.monthlyPrice;

  const totalCost = unitRate * clampedDuration * quantity;
  const maxSelectableQty = Math.max(activeItem.availableQuantity + 1, 2);
  const isStockSufficient = quantity <= activeItem.availableQuantity;

  const handleSelectEquipment = (id: string) => {
    setSelectedId(id);
    setQuantity(1);
  };

  const handlePlanChange = (nextPlan: RentalType) => {
    setRentalType(nextPlan);
    const meta = PLAN_OPTIONS.find((p) => p.id === nextPlan);
    if (meta && duration > meta.maxDuration) {
      setDuration(meta.maxDuration);
    }
  };

  const handleLaunchBooking = () => {
    if (!isStockSufficient) {
      toast.error(
        `Only ${activeItem.availableQuantity} unit(s) of ${activeItem.name} are currently available.`
      );
      return;
    }
    if (!isAuthenticated) {
      toast.info("Sign in to open the equipment page and complete Stripe Checkout.");
      router.push(
        `/login?redirect=${encodeURIComponent(`/equipment/${activeItem.id}`)}`
      );
      return;
    }
    router.push(`/equipment/${activeItem.id}`);
  };

  return (
    <section id="cost-simulator" className="py-16 sm:py-22">
      <div className="rentora-container">
        <div className="max-w-2xl">
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
            Test the Booking &amp; Cost Math
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Before opening Stripe Checkout, Rentora calculates duration &times;
            quantity and validates live stock. Try adjusting a real listing below.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Interactive Controls */}
          <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7 lg:col-span-7">
            <div className="space-y-6">
              {/* Step A: Pick Real Approved Machine */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                    <Calculator className="size-4 text-[#301078] dark:text-[#A7F000]" />
                    Choose an approved machine
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Live catalog data
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {approvedList.map((item) => {
                    const isSelected = item.id === activeItem.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectEquipment(item.id)}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition-all",
                          isSelected
                            ? "border-[#301078] bg-[#301078]/6 ring-2 ring-[#301078]/15 dark:border-[#A7F000] dark:bg-[#A7F000]/10 dark:ring-[#A7F000]/20"
                            : "border-border bg-background/60 hover:border-[#301078]/40 dark:hover:border-[#A7F000]/40"
                        )}
                      >
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-heading text-xs font-bold text-foreground sm:text-sm">
                            {item.name}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {item.availableQuantity} in stock &bull; {item.location.split(",")[0]}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step B: Rental Tier Selector with Spring layoutId */}
              <div>
                <p className="font-heading text-sm font-bold text-foreground">
                  Rental duration tier
                </p>
                <div
                  role="tablist"
                  aria-label="Choose rental pricing tier"
                  className="mt-2.5 grid grid-cols-3 gap-2 rounded-xl border border-border bg-muted/60 p-1"
                >
                  {PLAN_OPTIONS.map((plan) => {
                    const active = rentalType === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handlePlanChange(plan.id)}
                        className={cn(
                          "relative cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors sm:text-sm",
                          active
                            ? "text-white dark:text-[#17113B]"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="simulatorTierPill"
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 420, damping: 30 }
                            }
                            className="absolute inset-0 rounded-lg bg-[#301078] dark:bg-[#A7F000]"
                          />
                        )}
                        <span className="relative z-10">{plan.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step C: Duration Slider & Required Quantity Stepper */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="sim-duration-range"
                      className="font-bold text-foreground"
                    >
                      Duration
                    </label>
                    <span className="font-heading text-sm font-extrabold text-[#301078] tabular-nums dark:text-[#A7F000]">
                      {clampedDuration}{" "}
                      {clampedDuration === 1
                        ? planMeta.unitSingular
                        : `${planMeta.unitSingular}s`}
                    </span>
                  </div>
                  <input
                    id="sim-duration-range"
                    type="range"
                    min={1}
                    max={planMeta.maxDuration}
                    value={clampedDuration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="mt-3.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#301078]/15 accent-[#301078] dark:bg-white/15 dark:accent-[#A7F000]"
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground tabular-nums">
                    <span>1 {planMeta.unitSingular}</span>
                    <span>
                      {planMeta.maxDuration} {planMeta.unitSingular}s
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">
                      Required quantity
                    </span>
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      {activeItem.availableQuantity} available
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-[#301078] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:border-[#A7F000]"
                    >
                      <Minus className="size-4" />
                    </button>

                    <span className="font-heading text-xl font-extrabold text-foreground tabular-nums">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(maxSelectableQty, q + 1))
                      }
                      disabled={quantity >= maxSelectableQty}
                      aria-label="Increase quantity"
                      className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-[#301078] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:border-[#A7F000]"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>

                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Try exceeding stock ({activeItem.availableQuantity + 1}) to test validation.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-[#301078] dark:text-[#A7F000]" />
                No card charged until you confirm inside Stripe Checkout
              </span>
              <Link
                href="/equipment"
                className="font-semibold text-[#301078] hover:underline dark:text-[#A7F000]"
              >
                Compare all listings
              </Link>
            </div>
          </div>

          {/* Right Live Checkout Preview Card */}
          <div className="flex flex-col justify-between overflow-hidden rounded-3xl bg-[#17113B] p-6 text-white shadow-xl sm:p-7 lg:col-span-5">
            <div>
              {/* Selected Machine Media Banner */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#230B5A]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeItem.id}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative size-full"
                  >
                    <Image
                      src={activeItem.image}
                      alt={activeItem.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 450px"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17113B] via-[#17113B]/15 to-transparent" />
                <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-bold text-white">
                      {activeItem.name}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-white/80">
                      <MapPin className="size-3 text-[#A7F000]" />
                      {activeItem.location}
                    </p>
                  </div>
                </div>
              </div>

              {/* Live Stock Validation Banner */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={isStockSufficient ? "ok" : "over"}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className={cn(
                    "mt-4 flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold",
                    isStockSufficient
                      ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                      : "border-red-400/40 bg-red-500/20 text-red-200"
                  )}
                >
                  {isStockSufficient ? (
                    <>
                      <CheckCircle2 className="size-4 shrink-0 text-[#A7F000]" />
                      <span>
                        Stock verified: {quantity} of {activeItem.availableQuantity}{" "}
                        available unit(s) ready
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="size-4 shrink-0 text-amber-300" />
                      <span>
                        Blocked before checkout: only {activeItem.availableQuantity}{" "}
                        unit(s) in stock
                      </span>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Transparent Line-Item Breakdown */}
              <div className="mt-5 space-y-2.5 rounded-2xl border border-white/12 bg-white/[0.04] p-4 text-xs">
                <div className="flex items-center justify-between text-white/75">
                  <span>{rentalType} base rate</span>
                  <span className="font-semibold text-white tabular-nums">
                    {formatBDT(unitRate)} / {planMeta.unitSingular}
                  </span>
                </div>
                <div className="flex items-center justify-between text-white/75">
                  <span>Formula</span>
                  <span className="font-semibold text-white tabular-nums">
                    {formatBDT(unitRate)} &times; {clampedDuration} &times; {quantity}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-white/12 pt-3">
                  <div>
                    <p className="font-semibold text-white">Estimated Checkout Total</p>
                    <p className="text-[11px] text-white/60">
                      Settled securely via Stripe Checkout (BDT)
                    </p>
                  </div>
                  <motion.p
                    key={totalCost}
                    initial={prefersReduced ? false : { scale: 0.94, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.22 }}
                    className="font-heading text-2xl font-extrabold text-[#A7F000] tabular-nums sm:text-3xl"
                  >
                    {formatBDT(totalCost)}
                  </motion.p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Button
                type="button"
                variant="lime"
                size="lg"
                disabled={!isStockSufficient}
                onClick={handleLaunchBooking}
                className="flex-1 rounded-xl font-bold"
              >
                <CreditCard className="size-4" />
                {isStockSufficient ? "Proceed to Listing" : "Reduce Quantity"}
                <ArrowRight className="size-4" />
              </Button>
              <Link
                href="/equipment"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-xl border-white/25 bg-white/8 text-white hover:bg-white hover:text-[#17113B]"
                )}
              >
                All Gear
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
