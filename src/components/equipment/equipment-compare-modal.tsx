"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CalendarDays,
  CalendarRange,
  Check,
  Clock,
  Layers,
  MapPin,
  PackageCheck,
  Plus,
  Scale,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Trash2,
  TrendingDown,
  X,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBDT } from "@/lib/currency";
import type { Equipment, RentalType } from "@/types";

interface EquipmentCompareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: Equipment[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onViewDetails: (id: string) => void;
}

const PLAN_OPTIONS: { id: RentalType; label: string; unit: string }[] = [
  { id: "Daily", label: "Daily", unit: "/day" },
  { id: "Weekly", label: "Weekly", unit: "/wk" },
  { id: "Monthly", label: "Monthly", unit: "/mo" },
];

function getDailyEquivalent(item: Equipment): {
  amount: number;
  isEstimated: boolean;
} {
  if (item.rentalType === "Daily") {
    return { amount: item.rentalPrice, isEstimated: false };
  }
  if (item.rentalType === "Weekly") {
    return { amount: Math.round(item.weeklyPrice / 7), isEstimated: true };
  }
  return { amount: Math.round(item.monthlyPrice / 30), isEstimated: true };
}

function getPlanPrice(item: Equipment, plan: RentalType): number {
  if (plan === "Daily") return getDailyEquivalent(item).amount;
  if (plan === "Weekly") return item.weeklyPrice;
  return item.monthlyPrice;
}

function getSavingsPercent(bundlePrice: number, baselinePrice: number): number {
  if (baselinePrice <= 0 || bundlePrice >= baselinePrice) return 0;
  return Math.round(((baselinePrice - bundlePrice) / baselinePrice) * 100);
}

function getShortName(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length <= 3) return name;
  return `${words.slice(0, 3).join(" ")}…`;
}

function getConditionStyles(condition: Equipment["condition"]): string {
  switch (condition) {
    case "Like New":
      return "bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/25";
    case "Excellent":
      return "bg-[#301078]/10 text-[#301078] border-[#301078]/20 dark:bg-violet-400/15 dark:text-violet-200 dark:border-violet-400/25";
    case "Heavy-Duty Ready":
      return "bg-amber-500/12 text-amber-800 border-amber-500/25 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/25";
    default:
      return "bg-muted text-foreground border-border";
  }
}

function getAvailabilityDot(availability: Equipment["availability"]): string {
  switch (availability) {
    case "Available":
      return "bg-emerald-500";
    case "Limited":
      return "bg-amber-500";
    default:
      return "bg-rose-500";
  }
}

function allEqual<T>(values: T[]): boolean {
  if (values.length < 2) return false;
  return values.every((v) => v === values[0]);
}

export function EquipmentCompareModal({
  open,
  onOpenChange,
  items,
  onRemove,
  onClearAll,
  onViewDetails,
}: EquipmentCompareModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [focusPlan, setFocusPlan] = React.useState<RentalType>("Daily");
  const [onlyDifferences, setOnlyDifferences] = React.useState(false);

  const hasComparison = items.length >= 2;

  // Derived metrics across compared items
  const metrics = React.useMemo(() => {
    if (items.length === 0) {
      return null;
    }

    const dailyValues = items.map((i) => getDailyEquivalent(i).amount);
    const weeklyValues = items.map((i) => i.weeklyPrice);
    const monthlyValues = items.map((i) => i.monthlyPrice);
    const focusedValues = items.map((i) => getPlanPrice(i, focusPlan));
    const stockValues = items.map((i) => i.availableQuantity);
    const ratingValues = items.map((i) => i.rating);

    const minDaily = Math.min(...dailyValues);
    const maxDaily = Math.max(...dailyValues);
    const minWeekly = Math.min(...weeklyValues);
    const maxWeekly = Math.max(...weeklyValues);
    const minMonthly = Math.min(...monthlyValues);
    const maxMonthly = Math.max(...monthlyValues);

    const minFocused = Math.min(...focusedValues);
    const maxFocused = Math.max(...focusedValues);
    const maxStock = Math.max(...stockValues);
    const maxRating = Math.max(...ratingValues);

    const lowestFocusedItems = items.filter(
      (i) => getPlanPrice(i, focusPlan) === minFocused
    );
    const mostStockItems = items.filter(
      (i) => i.availableQuantity === maxStock
    );
    const topRatedItems = items.filter((i) => i.rating === maxRating);

    const identical = {
      daily: allEqual(dailyValues),
      weekly: allEqual(weeklyValues),
      monthly: allEqual(monthlyValues),
      stock:
        allEqual(stockValues) && allEqual(items.map((i) => i.availability)),
      rating:
        allEqual(ratingValues) && allEqual(items.map((i) => i.reviewCount)),
      condition: allEqual(items.map((i) => i.condition)),
      brandModel: allEqual(items.map((i) => `${i.brand}|${i.model}`)),
      location: allEqual(items.map((i) => i.location)),
      owner: allEqual(
        items.map((i) => `${i.owner.company ?? i.owner.name}|${i.owner.responseTime}`)
      ),
    };

    const hiddenIdenticalCount = Object.values(identical).filter(Boolean).length;

    return {
      minDaily,
      maxDaily,
      minWeekly,
      maxWeekly,
      minMonthly,
      maxMonthly,
      minFocused,
      maxFocused,
      focusedSavingsSpread: maxFocused - minFocused,
      maxStock,
      maxRating,
      lowestFocusedItems,
      mostStockItems,
      topRatedItems,
      identical,
      hiddenIdenticalCount,
    };
  }, [items, focusPlan]);

  const showRow = (rowIsIdentical: boolean) => {
    if (!onlyDifferences || !hasComparison) return true;
    return !rowIsIdentical;
  };

  const renderPriceRow = ({
    plan,
    label,
    icon,
    minVal,
    maxVal,
    isIdentical,
  }: {
    plan: RentalType;
    label: string;
    icon: React.ReactNode;
    minVal: number;
    maxVal: number;
    isIdentical: boolean;
  }) => {
    if (!showRow(isIdentical)) return null;
    const isFocused = focusPlan === plan;
    const unitLabel =
      plan === "Daily" ? "/day" : plan === "Weekly" ? "/week" : "/month";

    return (
      <tr
        className={cn(
          "transition-colors",
          isFocused
            ? "bg-[#301078]/[0.045] dark:bg-[#A7F000]/[0.045]"
            : "hover:bg-muted/35"
        )}
      >
        {/* Sticky Left Spec Column */}
        <th
          scope="row"
          className={cn(
            "sticky left-0 z-10 w-[165px] border-r border-b border-border/70 px-4 py-3.5 align-top font-medium sm:w-[195px] sm:px-5",
            isFocused
              ? "bg-[#F4F1FA] dark:bg-[#1A1337]"
              : "bg-card dark:bg-card"
          )}
        >
          <div className="flex items-start gap-2.5">
            <span
              className={cn(
                "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg",
                isFocused
                  ? "bg-[#301078] text-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {icon}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "text-xs font-semibold sm:text-[13px]",
                    isFocused
                      ? "text-[#301078] dark:text-[#A7F000]"
                      : "text-foreground"
                  )}
                >
                  {label}
                </span>
                {hasComparison && isIdentical && (
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    Same
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] font-normal text-muted-foreground">
                {isFocused
                  ? "Spotlighted rate"
                  : plan === "Daily"
                    ? "Standard day rate"
                    : plan === "Weekly"
                      ? "7-day bundle"
                      : "30-day bundle"}
              </p>
            </div>
          </div>
        </th>

        {/* Equipment Cells */}
        {items.map((item) => {
          const dailyEq = getDailyEquivalent(item);
          const value = getPlanPrice(item, plan);
          const isLowest = hasComparison && !isIdentical && value === minVal;
          const diff = value - minVal;
          const barPct =
            maxVal > 0 ? Math.max(14, Math.round((value / maxVal) * 100)) : 100;

          const savingsPct =
            item.rentalType === "Daily" && plan === "Weekly"
              ? getSavingsPercent(item.weeklyPrice, dailyEq.amount * 7)
              : item.rentalType === "Daily" && plan === "Monthly"
                ? getSavingsPercent(item.monthlyPrice, dailyEq.amount * 30)
                : 0;

          return (
            <td
              key={`${plan}-${item.id}`}
              className={cn(
                "border-r border-b border-border/60 px-4 py-3.5 align-top last:border-r-0 sm:px-5",
                isLowest &&
                  (isFocused
                    ? "bg-[#A7F000]/[0.12] dark:bg-[#A7F000]/[0.09]"
                    : "bg-[#A7F000]/[0.06] dark:bg-[#A7F000]/[0.04]")
              )}
            >
              <div className="space-y-2">
                {/* Price + Winner/Delta Tag */}
                <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                  <div className="flex items-baseline gap-1 tabular-nums">
                    <span
                      className={cn(
                        "font-heading font-extrabold tracking-tight",
                        isFocused ? "text-lg sm:text-xl" : "text-base",
                        isLowest
                          ? "text-[#17113B] dark:text-[#A7F000]"
                          : "text-foreground"
                      )}
                    >
                      {plan === "Daily" && dailyEq.isEstimated ? "~" : ""}
                      {formatBDT(value)}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {unitLabel}
                    </span>
                  </div>

                  {hasComparison && !isIdentical && (
                    isLowest ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#17113B] px-2 py-0.5 text-[10px] font-bold text-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]">
                        <Check className="size-2.5 stroke-[3]" />
                        Lowest
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                        +{formatBDT(diff)}
                      </span>
                    )
                  )}
                </div>

                {/* Proportional Visual Bar */}
                {hasComparison && (
                  <div
                    className="h-2 w-full overflow-hidden rounded-full bg-muted/90 dark:bg-white/10"
                    aria-hidden="true"
                  >
                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? { width: `${barPct}%` }
                          : { width: 0 }
                      }
                      animate={{ width: `${barPct}%` }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
                      }
                      className={cn(
                        "h-full rounded-full",
                        isLowest
                          ? "bg-[#65A30D] dark:bg-[#A7F000]"
                          : isFocused
                            ? "bg-[#301078]/75 dark:bg-violet-400/70"
                            : "bg-[#301078]/30 dark:bg-white/25"
                      )}
                    />
                  </div>
                )}

                {/* Contextual Meta Line */}
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  {plan === "Daily" ? (
                    <span>
                      {dailyEq.isEstimated
                        ? `Est. from ${item.rentalType.toLowerCase()} rate`
                        : "Standard daily billing"}
                    </span>
                  ) : savingsPct > 0 ? (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                      Save {savingsPct}% vs daily
                    </span>
                  ) : (
                    <span>Flat {plan.toLowerCase()} package</span>
                  )}
                </div>
              </div>
            </td>
          );
        })}

        {/* Empty Add-Item Slot when comparing only 1 item */}
        {items.length === 1 && (
          <td className="border-b border-border/60 bg-muted/15 px-4 py-3.5 text-center text-xs text-muted-foreground/70">
            —
          </td>
        )}
      </tr>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[92vh] w-full flex-col gap-0 overflow-hidden rounded-2xl border border-border/80 bg-background p-0 shadow-2xl sm:max-w-5xl"
      >
        {/* Top Modal Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border bg-card px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#301078] text-[#A7F000] shadow-xs">
              <Scale className="size-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <DialogTitle className="font-heading text-lg font-bold tracking-tight text-foreground sm:text-xl">
                  Equipment Comparison
                </DialogTitle>
                <span className="rounded-full border border-border bg-muted/70 px-2.5 py-0.5 text-xs font-semibold text-foreground tabular-nums">
                  {items.length} of 3 selected
                </span>
              </div>
              <DialogDescription className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Compare BDT pricing tiers, live stock readiness, ratings, and
                verified owner specs side by side.
              </DialogDescription>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {items.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClearAll}
                className="hidden rounded-lg text-xs text-muted-foreground hover:text-destructive sm:inline-flex"
              >
                <Trash2 className="size-3.5" />
                Clear all
              </Button>
            )}
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Close comparison"
                  className="rounded-xl"
                />
              }
            >
              <X className="size-4" />
            </DialogClose>
          </div>
        </div>

        {/* Empty State */}
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Scale className="size-6" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-bold text-foreground">
              No equipment selected for comparison
            </h3>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
              Pick up to 3 machines from the catalog to compare their daily,
              weekly, and monthly BDT rates side by side.
            </p>
            <Button
              type="button"
              variant="lime"
              onClick={() => onOpenChange(false)}
              className="mt-6 rounded-xl"
            >
              Browse Equipment
            </Button>
          </div>
        ) : (
          <>
            {/* Interactive Controls Toolbar */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-muted/30 px-5 py-2.5 sm:px-6">
              {/* Plan Spotlight Switcher */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Spotlight plan
                </span>
                <div
                  role="tablist"
                  aria-label="Spotlight rental plan"
                  className="inline-flex rounded-xl border border-border bg-card p-0.5"
                >
                  {PLAN_OPTIONS.map((option) => {
                    const active = focusPlan === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFocusPlan(option.id)}
                        className={cn(
                          "relative cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition-colors",
                          active
                            ? "text-[#A7F000] dark:text-[#17113B]"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={
                              prefersReducedMotion
                                ? undefined
                                : "compareFocusPlanPill"
                            }
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-lg bg-[#301078] dark:bg-[#A7F000]"
                          />
                        )}
                        <span className="relative z-10">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Differences Filter & Mobile Clear */}
              <div className="flex items-center gap-2">
                {hasComparison && metrics && (
                  <button
                    type="button"
                    aria-pressed={onlyDifferences}
                    onClick={() => setOnlyDifferences((prev) => !prev)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
                      onlyDifferences
                        ? "border-[#301078] bg-[#301078] text-[#A7F000] dark:border-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
                        : "border-border bg-card text-foreground hover:border-[#301078]/40"
                    )}
                  >
                    <Sparkles className="size-3.5" />
                    <span>Differences only</span>
                    {metrics.hiddenIdenticalCount > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                          onlyDifferences
                            ? "bg-white/15 text-white dark:bg-[#17113B]/15 dark:text-[#17113B]"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {onlyDifferences
                          ? `${metrics.hiddenIdenticalCount} hidden`
                          : `${metrics.hiddenIdenticalCount} same`}
                      </span>
                    )}
                  </button>
                )}

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onClearAll}
                  className="rounded-lg text-xs text-muted-foreground hover:text-destructive sm:hidden"
                >
                  Clear
                </Button>
              </div>
            </div>

            {/* Quick Verdict Strip (shown when comparing 2+ machines) */}
            {hasComparison && metrics && (
              <div className="grid shrink-0 grid-cols-1 gap-2 border-b border-border/70 bg-[#17113B]/[0.03] px-5 py-2.5 sm:grid-cols-3 sm:px-6 dark:bg-[#17113B]/55">
                {/* Lowest Price Callout */}
                <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-card/90 px-3 py-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#17113B] text-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]">
                    <TrendingDown className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Lowest {focusPlan.toLowerCase()} rate
                    </p>
                    <p className="truncate text-xs font-bold text-foreground tabular-nums">
                      {metrics.lowestFocusedItems.length === 1
                        ? getShortName(metrics.lowestFocusedItems[0].name)
                        : `${metrics.lowestFocusedItems.length} tied`}{" "}
                      <span className="text-[#301078] dark:text-[#A7F000]">
                        ({formatBDT(metrics.minFocused)})
                      </span>
                    </p>
                  </div>
                </div>

                {/* Max Savings Spread / Most Stock */}
                <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-card/90 px-3 py-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#301078]/12 text-[#301078] dark:bg-violet-400/20 dark:text-violet-200">
                    <PackageCheck className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Highest stock ready
                    </p>
                    <p className="truncate text-xs font-bold text-foreground tabular-nums">
                      {metrics.mostStockItems.length === 1
                        ? getShortName(metrics.mostStockItems[0].name)
                        : `${metrics.mostStockItems.length} tied`}{" "}
                      <span className="text-muted-foreground">
                        ({metrics.maxStock}{" "}
                        {metrics.maxStock === 1 ? "unit" : "units"})
                      </span>
                    </p>
                  </div>
                </div>

                {/* Top Rated Callout */}
                <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-card/90 px-3 py-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:bg-amber-400/20 dark:text-amber-300">
                    <Award className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {metrics.focusedSavingsSpread > 0
                        ? `Rate spread (${focusPlan.toLowerCase()})`
                        : "Top customer rating"}
                    </p>
                    <p className="truncate text-xs font-bold text-foreground tabular-nums">
                      {metrics.focusedSavingsSpread > 0 ? (
                        <>
                          Save up to{" "}
                          <span className="text-emerald-700 dark:text-emerald-400">
                            {formatBDT(metrics.focusedSavingsSpread)}
                          </span>
                        </>
                      ) : (
                        <>
                          {metrics.topRatedItems.length === 1
                            ? getShortName(metrics.topRatedItems[0].name)
                            : `${metrics.topRatedItems.length} tied`}{" "}
                          <span className="text-amber-600 dark:text-amber-300">
                            ★ {metrics.maxRating.toFixed(1)}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Unified Horizontal Comparison Matrix */}
            <div className="flex-1 overflow-auto bg-background">
              <table className="w-full min-w-[660px] border-separate border-spacing-0 text-left text-xs">
                {/* Sticky Equipment Column Headers */}
                <thead className="sticky top-0 z-20 bg-card/95 shadow-xs backdrop-blur-md">
                  <tr>
                    {/* Top-Left Corner Cell */}
                    <th
                      scope="col"
                      className="sticky left-0 z-30 w-[165px] border-r border-b border-border/70 bg-card/95 px-4 py-3 align-bottom sm:w-[195px] sm:px-5"
                    >
                      <p className="font-heading text-sm font-bold text-foreground">
                        Specs &amp; Rates
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed font-normal text-muted-foreground">
                        {hasComparison
                          ? "Scan horizontally to compare every rate and spec."
                          : "Add 1–2 more items to unlock visual highlights."}
                      </p>
                    </th>

                    {/* Selected Equipment Header Columns */}
                    {items.map((item) => {
                      const focusedValue = getPlanPrice(item, focusPlan);
                      const isBestPrice =
                        hasComparison &&
                        metrics !== null &&
                        !allEqual(
                          items.map((i) => getPlanPrice(i, focusPlan))
                        ) &&
                        focusedValue === metrics.minFocused;
                      const isTopRated =
                        hasComparison &&
                        metrics !== null &&
                        !isBestPrice &&
                        !allEqual(items.map((i) => i.rating)) &&
                        item.rating === metrics.maxRating;

                      return (
                        <th
                          key={item.id}
                          scope="col"
                          className="w-[240px] border-r border-b border-border/60 px-4 py-3 align-top font-normal last:border-r-0 sm:px-5"
                        >
                          <div className="flex flex-col gap-2">
                            {/* Compact Photo Frame */}
                            <div className="relative h-24 w-full overflow-hidden rounded-xl border border-border/70 bg-muted sm:h-28">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="(max-width: 768px) 240px, 280px"
                                className="object-cover"
                              />
                              {/* Standout Badge (Max 1 per item for clean restraint) */}
                              {isBestPrice && (
                                <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#17113B]/92 px-2.5 py-0.5 text-[10px] font-bold text-[#A7F000] shadow-sm backdrop-blur-xs">
                                  <Check className="size-2.5 stroke-[3]" />
                                  Best {focusPlan} Price
                                </span>
                              )}
                              {isTopRated && (
                                <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#17113B]/92 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 shadow-sm backdrop-blur-xs">
                                  <Star className="size-2.5 fill-amber-300 text-amber-300" />
                                  Top Rated
                                </span>
                              )}
                              {/* Remove Button */}
                              <button
                                type="button"
                                onClick={() => onRemove(item.id)}
                                aria-label={`Remove ${item.name} from comparison`}
                                className="absolute top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-full bg-[#17113B]/80 text-white transition-colors hover:bg-red-600"
                              >
                                <X className="size-3.5" />
                              </button>
                            </div>

                            {/* Title & Category */}
                            <div>
                              <p className="line-clamp-2 font-heading text-sm font-bold leading-snug text-foreground">
                                {item.name}
                              </p>
                              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                                <Tag className="size-3 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                                <span className="truncate">{item.category}</span>
                              </p>
                            </div>
                          </div>
                        </th>
                      );
                    })}

                    {/* Single-Item Helper Slot */}
                    {items.length === 1 && (
                      <th
                        scope="col"
                        className="w-[240px] border-b border-border/60 bg-muted/15 px-5 py-3 align-middle font-normal"
                      >
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 px-4 py-4 text-center">
                          <span className="flex size-8 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                            <Plus className="size-4" />
                          </span>
                          <p className="mt-2 font-heading text-xs font-bold text-foreground">
                            Add another machine
                          </p>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            Select 1–2 more items to unlock visual bars &amp;
                            savings deltas.
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className="mt-2.5 rounded-lg text-xs"
                          >
                            Back to Catalog
                          </Button>
                        </div>
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {/* Group 1: Pricing Tiers */}
                  {metrics && (
                    <>
                      {renderPriceRow({
                        plan: "Daily",
                        label: "Daily Rate",
                        icon: <CalendarDays className="size-3.5" />,
                        minVal: metrics.minDaily,
                        maxVal: metrics.maxDaily,
                        isIdentical: metrics.identical.daily,
                      })}
                      {renderPriceRow({
                        plan: "Weekly",
                        label: "Weekly Plan",
                        icon: <CalendarRange className="size-3.5" />,
                        minVal: metrics.minWeekly,
                        maxVal: metrics.maxWeekly,
                        isIdentical: metrics.identical.weekly,
                      })}
                      {renderPriceRow({
                        plan: "Monthly",
                        label: "Monthly Plan",
                        icon: <Calendar className="size-3.5" />,
                        minVal: metrics.minMonthly,
                        maxVal: metrics.maxMonthly,
                        isIdentical: metrics.identical.monthly,
                      })}

                      {/* Group 2: Availability & Stock Readiness */}
                      {showRow(metrics.identical.stock) && (
                        <tr className="transition-colors hover:bg-muted/35">
                          <th
                            scope="row"
                            className="sticky left-0 z-10 w-[165px] border-r border-b border-border/70 bg-card px-4 py-3.5 align-top font-medium sm:w-[195px] sm:px-5"
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                <PackageCheck className="size-3.5" />
                              </span>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                    Stock Ready
                                  </span>
                                  {hasComparison && metrics.identical.stock && (
                                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                      Same
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-[11px] font-normal text-muted-foreground">
                                  Dispatch availability
                                </p>
                              </div>
                            </div>
                          </th>

                          {items.map((item) => {
                            const isMostStock =
                              hasComparison &&
                              !allEqual(items.map((i) => i.availableQuantity)) &&
                              item.availableQuantity === metrics.maxStock;
                            const total = Math.max(
                              item.totalQuantity,
                              item.availableQuantity,
                              1
                            );
                            const readyPct = Math.min(
                              100,
                              Math.round((item.availableQuantity / total) * 100)
                            );

                            return (
                              <td
                                key={`stock-${item.id}`}
                                className={cn(
                                  "border-r border-b border-border/60 px-4 py-3.5 align-top last:border-r-0 sm:px-5",
                                  isMostStock &&
                                    "bg-emerald-500/[0.05] dark:bg-emerald-400/[0.05]"
                                )}
                              >
                                <div className="space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                                      <span
                                        className={cn(
                                          "size-2 rounded-full",
                                          getAvailabilityDot(item.availability)
                                        )}
                                      />
                                      {item.availability}
                                    </span>
                                    {isMostStock && (
                                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300">
                                        Most Stock
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center justify-between text-[11px] tabular-nums">
                                    <span className="font-bold text-foreground">
                                      {item.availableQuantity} of {total} units
                                    </span>
                                    <span className="text-muted-foreground">
                                      {readyPct}% ready
                                    </span>
                                  </div>

                                  <div
                                    className="h-1.5 w-full overflow-hidden rounded-full bg-muted dark:bg-white/10"
                                    aria-hidden="true"
                                  >
                                    <div
                                      style={{ width: `${readyPct}%` }}
                                      className={cn(
                                        "h-full rounded-full transition-all",
                                        item.availability === "Available"
                                          ? "bg-emerald-500 dark:bg-emerald-400"
                                          : item.availability === "Limited"
                                            ? "bg-amber-500"
                                            : "bg-rose-500"
                                      )}
                                    />
                                  </div>
                                </div>
                              </td>
                            );
                          })}

                          {items.length === 1 && (
                            <td className="border-b border-border/60 bg-muted/15 px-4 py-3.5 text-center text-muted-foreground/70">
                              —
                            </td>
                          )}
                        </tr>
                      )}

                      {/* Rating & Reviews */}
                      {showRow(metrics.identical.rating) && (
                        <tr className="transition-colors hover:bg-muted/35">
                          <th
                            scope="row"
                            className="sticky left-0 z-10 w-[165px] border-r border-b border-border/70 bg-card px-4 py-3.5 align-top font-medium sm:w-[195px] sm:px-5"
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                <Star className="size-3.5" />
                              </span>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                    Rating
                                  </span>
                                  {hasComparison && metrics.identical.rating && (
                                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                      Same
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-[11px] font-normal text-muted-foreground">
                                  Verified renter score
                                </p>
                              </div>
                            </div>
                          </th>

                          {items.map((item) => {
                            const isTopRating =
                              hasComparison &&
                              !allEqual(items.map((i) => i.rating)) &&
                              item.rating === metrics.maxRating;
                            const starFillPct = Math.min(
                              100,
                              Math.round((item.rating / 5) * 100)
                            );

                            return (
                              <td
                                key={`rating-${item.id}`}
                                className={cn(
                                  "border-r border-b border-border/60 px-4 py-3.5 align-top last:border-r-0 sm:px-5",
                                  isTopRating &&
                                    "bg-amber-500/[0.06] dark:bg-amber-400/[0.06]"
                                )}
                              >
                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <span className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-foreground tabular-nums">
                                      <Star className="size-4 fill-amber-400 text-amber-400" />
                                      {item.rating.toFixed(1)}
                                      <span className="font-sans text-[11px] font-normal text-muted-foreground">
                                        ({item.reviewCount}{" "}
                                        {item.reviewCount === 1
                                          ? "review"
                                          : "reviews"}
                                        )
                                      </span>
                                    </span>
                                    {isTopRating && (
                                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-400/20 dark:text-amber-300">
                                        Top Rated
                                      </span>
                                    )}
                                  </div>
                                  <div
                                    className="h-1.5 w-full overflow-hidden rounded-full bg-muted dark:bg-white/10"
                                    aria-hidden="true"
                                  >
                                    <div
                                      style={{ width: `${starFillPct}%` }}
                                      className="h-full rounded-full bg-amber-400"
                                    />
                                  </div>
                                </div>
                              </td>
                            );
                          })}

                          {items.length === 1 && (
                            <td className="border-b border-border/60 bg-muted/15 px-4 py-3.5 text-center text-muted-foreground/70">
                              —
                            </td>
                          )}
                        </tr>
                      )}

                      {/* Condition */}
                      {showRow(metrics.identical.condition) && (
                        <tr className="transition-colors hover:bg-muted/35">
                          <th
                            scope="row"
                            className="sticky left-0 z-10 w-[165px] border-r border-b border-border/70 bg-card px-4 py-3.5 align-middle font-medium sm:w-[195px] sm:px-5"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                <ShieldCheck className="size-3.5" />
                              </span>
                              <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                Condition
                              </span>
                              {hasComparison && metrics.identical.condition && (
                                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                  Same
                                </span>
                              )}
                            </div>
                          </th>

                          {items.map((item) => (
                            <td
                              key={`condition-${item.id}`}
                              className="border-r border-b border-border/60 px-4 py-3.5 align-middle last:border-r-0 sm:px-5"
                            >
                              <span
                                className={cn(
                                  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                                  getConditionStyles(item.condition)
                                )}
                              >
                                {item.condition}
                              </span>
                            </td>
                          ))}

                          {items.length === 1 && (
                            <td className="border-b border-border/60 bg-muted/15 px-4 py-3.5 text-center text-muted-foreground/70">
                              —
                            </td>
                          )}
                        </tr>
                      )}

                      {/* Brand & Model */}
                      {showRow(metrics.identical.brandModel) && (
                        <tr className="transition-colors hover:bg-muted/35">
                          <th
                            scope="row"
                            className="sticky left-0 z-10 w-[165px] border-r border-b border-border/70 bg-card px-4 py-3.5 align-middle font-medium sm:w-[195px] sm:px-5"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                <Layers className="size-3.5" />
                              </span>
                              <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                Brand &amp; Model
                              </span>
                              {hasComparison &&
                                metrics.identical.brandModel && (
                                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                    Same
                                  </span>
                                )}
                            </div>
                          </th>

                          {items.map((item) => (
                            <td
                              key={`brand-${item.id}`}
                              className="border-r border-b border-border/60 px-4 py-3.5 align-middle last:border-r-0 sm:px-5"
                            >
                              <p className="font-semibold text-foreground">
                                {item.brand}
                              </p>
                              <p className="mt-0.5 text-[11px] text-muted-foreground">
                                {item.model}
                              </p>
                            </td>
                          ))}

                          {items.length === 1 && (
                            <td className="border-b border-border/60 bg-muted/15 px-4 py-3.5 text-center text-muted-foreground/70">
                              —
                            </td>
                          )}
                        </tr>
                      )}

                      {/* Location / Pickup Hub */}
                      {showRow(metrics.identical.location) && (
                        <tr className="transition-colors hover:bg-muted/35">
                          <th
                            scope="row"
                            className="sticky left-0 z-10 w-[165px] border-r border-b border-border/70 bg-card px-4 py-3.5 align-middle font-medium sm:w-[195px] sm:px-5"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                <MapPin className="size-3.5" />
                              </span>
                              <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                Pickup Hub
                              </span>
                              {hasComparison && metrics.identical.location && (
                                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                  Same
                                </span>
                              )}
                            </div>
                          </th>

                          {items.map((item) => (
                            <td
                              key={`loc-${item.id}`}
                              className="border-r border-b border-border/60 px-4 py-3.5 align-middle last:border-r-0 sm:px-5"
                            >
                              <span className="font-medium leading-snug text-foreground">
                                {item.location}
                              </span>
                            </td>
                          ))}

                          {items.length === 1 && (
                            <td className="border-b border-border/60 bg-muted/15 px-4 py-3.5 text-center text-muted-foreground/70">
                              —
                            </td>
                          )}
                        </tr>
                      )}

                      {/* Owner & Response Time */}
                      {showRow(metrics.identical.owner) && (
                        <tr className="transition-colors hover:bg-muted/35">
                          <th
                            scope="row"
                            className="sticky left-0 z-10 w-[165px] border-r border-b border-border/70 bg-card px-4 py-3.5 align-middle font-medium sm:w-[195px] sm:px-5"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                <Building2 className="size-3.5" />
                              </span>
                              <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                Owner &amp; SLA
                              </span>
                              {hasComparison && metrics.identical.owner && (
                                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                  Same
                                </span>
                              )}
                            </div>
                          </th>

                          {items.map((item) => (
                            <td
                              key={`owner-${item.id}`}
                              className="border-r border-b border-border/60 px-4 py-3.5 align-middle last:border-r-0 sm:px-5"
                            >
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-foreground">
                                  {item.owner.company ?? item.owner.name}
                                </span>
                                {item.owner.verified && (
                                  <ShieldCheck
                                    aria-label="Verified owner"
                                    className="size-3.5 shrink-0 text-[#301078] dark:text-[#A7F000]"
                                  />
                                )}
                              </div>
                              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                                <Clock className="size-3 shrink-0" />
                                Replies {item.owner.responseTime}
                              </p>
                            </td>
                          ))}

                          {items.length === 1 && (
                            <td className="border-b border-border/60 bg-muted/15 px-4 py-3.5 text-center text-muted-foreground/70">
                              —
                            </td>
                          )}
                        </tr>
                      )}
                    </>
                  )}
                  {/* Fallback if all rows match while Differences Only is active */}
                  {metrics &&
                    onlyDifferences &&
                    hasComparison &&
                    metrics.hiddenIdenticalCount === 9 && (
                      <tr>
                        <td
                          colSpan={items.length + 1}
                          className="border-b border-border/70 px-6 py-10 text-center text-xs text-muted-foreground"
                        >
                          All compared pricing tiers and specifications match
                          across these listings. Turn off{" "}
                          <span className="font-semibold text-foreground">
                            Differences only
                          </span>{" "}
                          to view every row.
                        </td>
                      </tr>
                    )}
                </tbody>

                {/* Sticky Action Footer Row */}
                <tfoot className="bg-card/95 backdrop-blur-md md:sticky md:bottom-0 md:z-20">
                  <tr>
                    <th
                      scope="row"
                      className="sticky left-0 z-30 border-t border-r border-border/70 bg-card/95 px-4 py-3 text-xs font-semibold text-muted-foreground sm:px-5"
                    >
                      Next step
                    </th>
                    {items.map((item) => {
                      const isBest =
                        hasComparison &&
                        metrics !== null &&
                        !allEqual(
                          items.map((i) => getPlanPrice(i, focusPlan))
                        ) &&
                        getPlanPrice(item, focusPlan) === metrics.minFocused;
                      return (
                        <td
                          key={`action-${item.id}`}
                          className="border-t border-r border-border/60 px-4 py-3 last:border-r-0 sm:px-5"
                        >
                          <Button
                            type="button"
                            variant="lime"
                            size="sm"
                            onClick={() => onViewDetails(item.id)}
                            className={cn(
                              "w-full rounded-xl font-semibold",
                              isBest &&
                                "ring-2 ring-[#301078]/25 dark:ring-[#A7F000]/40"
                            )}
                          >
                            View Details
                            <ArrowRight className="size-3.5" />
                          </Button>
                        </td>
                      );
                    })}
                    {items.length === 1 && (
                      <td className="border-t border-border/60 bg-muted/15 px-4 py-3" />
                    )}
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
