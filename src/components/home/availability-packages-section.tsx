"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CalendarX2,
  Check,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/currency";
import { useAppStore } from "@/providers/app-store-provider";
import type { Equipment, RentalType } from "@/types";

const CALENDAR_DAYS = [
  { key: "2027-01-03", day: "Sun", label: "Jan 3" },
  { key: "2027-01-04", day: "Mon", label: "Jan 4" },
  { key: "2027-01-05", day: "Tue", label: "Jan 5" },
  { key: "2027-01-06", day: "Wed", label: "Jan 6" },
  { key: "2027-01-07", day: "Thu", label: "Jan 7" },
  { key: "2027-01-08", day: "Fri", label: "Jan 8" },
  { key: "2027-01-09", day: "Sat", label: "Jan 9" },
];

interface AvailabilityPackagesSectionProps {
  items: Equipment[];
}

export function AvailabilityPackagesSection({
  items,
}: AvailabilityPackagesSectionProps) {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const approvedList = items.filter((e) => e.status === "Approved");
  const [selectedEquipmentId, setSelectedEquipmentId] = React.useState(
    approvedList[0]?.id ?? ""
  );
  const [selectedDays, setSelectedDays] = React.useState<string[]>([
    "2027-01-03",
    "2027-01-07",
  ]);
  const [selectedPackage, setSelectedPackage] =
    React.useState<RentalType>("Weekly");

  const activeItem =
    approvedList.find((e) => e.id === selectedEquipmentId) ?? approvedList[0];

  if (!activeItem) return null;

  const bookedSet = new Set(activeItem.bookedDates ?? []);

  const toggleDay = (dateKey: string) => {
    if (bookedSet.has(dateKey)) {
      toast.error("This date is already reserved for the selected machine.");
      return;
    }
    setSelectedDays((prev) =>
      prev.includes(dateKey)
        ? prev.filter((d) => d !== dateKey)
        : [...prev, dateKey]
    );
  };

  const handleBookSelected = () => {
    if (!isAuthenticated) {
      toast.info("Sign in to lock your Rentora reservation and pay via Stripe.");
      router.push(
        `/login?redirect=${encodeURIComponent(`/equipment/${activeItem.id}`)}`
      );
      return;
    }
    router.push(`/equipment/${activeItem.id}`);
  };

  const packages: {
    type: RentalType;
    title: string;
    subtitle: string;
    price: number;
    unit: string;
    popular?: boolean;
  }[] = [
    {
      type: "Daily",
      title: "Day Pass",
      subtitle: "Short shifts, shoots, and rapid site tasks",
      price:
        activeItem.rentalType === "Daily"
          ? activeItem.rentalPrice
          : Math.round(activeItem.weeklyPrice / 6),
      unit: "/ day",
    },
    {
      type: "Weekly",
      title: "Weekly Sprint",
      subtitle: "Balanced rate for active multi-day schedules",
      price: activeItem.weeklyPrice,
      unit: "/ week",
      popular: true,
    },
    {
      type: "Monthly",
      title: "Monthly Contract",
      subtitle: "Lowest unit rate for extended deployments",
      price: activeItem.monthlyPrice,
      unit: "/ month",
    },
  ];

  return (
    <section id="availability" className="py-16 sm:py-20">
      <div className="rentora-container">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Panel (Deep Purple — Live Booking Schedule) */}
          <div className="flex flex-col justify-between rounded-2xl bg-[#301078] p-6 text-white shadow-lg sm:p-7 lg:col-span-7">
            <div>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/12 text-[#A7F000]">
                    <CalendarDays className="size-5" />
                  </span>
                  <div>
                    <h2 className="font-heading text-xl font-extrabold tracking-tight uppercase sm:text-2xl">
                      Live Booking Schedule
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-white/75 sm:text-sm">
                      Pick any approved Rentora listing to preview open dates
                      before confirming your booking.
                    </p>
                  </div>
                </div>

                {/* Equipment Selector */}
                <div className="flex items-center gap-2 sm:shrink-0">
                  <label
                    htmlFor="availability-equipment"
                    className="text-xs font-medium text-white/75"
                  >
                    Listing
                  </label>
                  <select
                    id="availability-equipment"
                    value={activeItem.id}
                    onChange={(e) => {
                      setSelectedEquipmentId(e.target.value);
                      setSelectedDays([]);
                    }}
                    className="h-9 max-w-[210px] rounded-lg border border-white/25 bg-[#230B5A] px-2.5 text-xs font-semibold text-white outline-none focus:border-[#A7F000]"
                  >
                    {approvedList.slice(0, 6).map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        {eq.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 7-Day Availability Strip */}
              <div className="mt-6 grid grid-cols-3 gap-2.5 rounded-xl bg-white p-3 text-[#17113B] sm:grid-cols-7">
                {CALENDAR_DAYS.map((slot) => {
                  const isBooked = bookedSet.has(slot.key);
                  const isSelected = selectedDays.includes(slot.key) && !isBooked;
                  return (
                    <button
                      key={slot.key}
                      type="button"
                      disabled={isBooked}
                      onClick={() => toggleDay(slot.key)}
                      className={cn(
                        "flex flex-col items-center justify-between rounded-xl p-2.5 text-center transition-all",
                        isBooked
                          ? "cursor-not-allowed bg-[#EAE6F7] text-[#6B6680]"
                          : isSelected
                          ? "cursor-pointer bg-[#A7F000] text-[#17113B] ring-2 ring-[#301078] shadow-xs"
                          : "cursor-pointer bg-[#E7FCD1] text-[#17113B] hover:bg-[#d7faad]"
                      )}
                    >
                      <span className="text-[11px] font-bold">{slot.day}</span>
                      <span className="text-[10px] opacity-80">{slot.label}</span>
                      <span className="my-2 flex size-6 items-center justify-center rounded-full bg-white/80">
                        {isBooked ? (
                          <CalendarX2 className="size-3.5 text-[#6B6680]" />
                        ) : (
                          <Check className="size-3.5 text-[#17113B]" />
                        )}
                      </span>
                      <span className="text-[10px] font-semibold">
                        {isBooked
                          ? "Reserved"
                          : isSelected
                          ? "Selected"
                          : "Open"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legend & Action */}
            <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-4 text-xs text-white/85">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#87D648]" />
                  Open dates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#B9AEDD]" />
                  Reserved
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#A7F000]" />
                  Selected ({selectedDays.filter((d) => !bookedSet.has(d)).length})
                </span>
              </div>

              <Button
                type="button"
                variant="lime"
                size="default"
                onClick={handleBookSelected}
                className="w-full rounded-xl sm:w-auto"
              >
                Reserve Selected Dates
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>

          {/* Right Panel (Light Surface — Flexible Rentora Plans) */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                  <Layers className="size-5" />
                </span>
                <div>
                  <h2 className="font-heading text-xl font-extrabold tracking-tight text-foreground uppercase sm:text-2xl">
                    Flexible Rentora Plans
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                    Multi-period rates for{" "}
                    <span className="font-semibold text-foreground">
                      {activeItem.name}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {packages.map((pkg) => {
                  const isActive = selectedPackage === pkg.type;
                  return (
                    <button
                      key={pkg.type}
                      type="button"
                      onClick={() => setSelectedPackage(pkg.type)}
                      className={cn(
                        "relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all",
                        isActive
                          ? "border-[#301078] bg-[#A7F000]/22 ring-2 ring-[#301078]/20 dark:border-[#A7F000] dark:bg-[#A7F000]/15"
                          : "border-border bg-background/60 hover:border-[#301078]/40 dark:hover:border-[#A7F000]/40"
                      )}
                    >
                      {pkg.popular && (
                        <span className="absolute -top-2.5 right-4 rounded-full bg-[#301078] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#A7F000] uppercase">
                          Best Value
                        </span>
                      )}
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                            isActive
                              ? "border-[#301078] bg-[#301078] dark:border-[#A7F000] dark:bg-[#A7F000]"
                              : "border-muted-foreground/40"
                          )}
                        >
                          {isActive && (
                            <span className="size-2 rounded-full bg-white dark:bg-[#17113B]" />
                          )}
                        </span>
                        <div>
                          <p className="font-heading text-sm font-bold text-foreground">
                            {pkg.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {pkg.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="text-right tabular-nums">
                        <span className="font-heading text-lg font-extrabold text-[#17113B] dark:text-white">
                          {formatBDT(pkg.price)}
                        </span>
                        <span className="ml-1 text-xs text-muted-foreground">
                          {pkg.unit}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
              All Rentora plans include pre-handover condition verification.
              Transport and taxes appear clearly before Stripe checkout.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
