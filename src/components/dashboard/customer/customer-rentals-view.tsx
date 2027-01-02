"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  Heart,
  Package,
  Receipt,
  Search,
} from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatBDT } from "@/lib/currency";
import { isUnwhitelistedImageSrc } from "@/lib/utils";
import type {
  Booking,
  BookingStatus,
  PaymentStatus,
  UserProfile,
} from "@/types";

const PAGE_SIZE = 5;

type StatusFilter = "All" | BookingStatus;

const STATUS_TABS: StatusFilter[] = [
  "All",
  "Active",
  "Confirmed",
  "Pending",
  "Completed",
];

function paymentBadgeClass(status: PaymentStatus): string {
  switch (status) {
    case "Paid":
      return "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-[#A7F000]";
    case "Pending":
      return "bg-amber-400/20 text-amber-800 dark:text-amber-300";
    case "Refunded":
      return "bg-sky-500/15 text-sky-700 dark:text-sky-300";
    case "Failed":
      return "bg-destructive/15 text-destructive";
  }
}

function bookingBadgeClass(status: BookingStatus): string {
  switch (status) {
    case "Active":
      return "bg-[#A7F000] text-[#17113B]";
    case "Confirmed":
      return "bg-[#301078]/12 text-[#301078] dark:bg-[#A7F000]/18 dark:text-[#A7F000]";
    case "Completed":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    case "Pending":
      return "bg-amber-400/20 text-amber-800 dark:text-amber-300";
    case "Cancelled":
      return "bg-destructive/15 text-destructive";
  }
}

interface CustomerRentalsViewProps {
  user: UserProfile;
  bookings: Booking[];
  favoritesCount: number;
  apiError?: string;
}

export function CustomerRentalsView({
  user,
  bookings,
  favoritesCount,
  apiError,
}: CustomerRentalsViewProps) {
  const prefersReduced = useReducedMotion();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("All");
  const [page, setPage] = React.useState(1);

  const filteredBookings = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((bk) => {
      if (statusFilter !== "All" && bk.bookingStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        bk.equipmentName.toLowerCase().includes(q) ||
        bk.bookingRef.toLowerCase().includes(q) ||
        bk.deliveryAddress.toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredBookings.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const activeCount = bookings.filter(
    (bk) => bk.bookingStatus === "Active" || bk.bookingStatus === "Confirmed"
  ).length;
  const totalSpent = bookings
    .filter((bk) => bk.paymentStatus === "Paid")
    .reduce((sum, bk) => sum + bk.totalAmount, 0);

  const stats = [
    {
      label: "Total Rentals",
      value: String(bookings.length),
      sub: "All-time bookings",
      icon: Package,
    },
    {
      label: "Active & Confirmed",
      value: String(activeCount),
      sub: "Current reservations",
      icon: CalendarCheck2,
    },
    {
      label: "Saved Favorites",
      value: String(favoritesCount),
      sub: "Shortlisted gear",
      icon: Heart,
      href: "/dashboard/customer/favorites",
    },
    {
      label: "Total Paid",
      value: formatBDT(totalSpent),
      sub: "Verified BDT spend",
      icon: CreditCard,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br from-[#301078] via-[#260C62] to-[#17113B] p-6 text-white shadow-md sm:flex-row sm:items-center sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold tracking-wider text-[#A7F000] uppercase">
            Customer Dashboard
          </span>
          <h1 className="mt-2.5 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 max-w-xl text-xs text-white/80 sm:text-sm">
            Track your active equipment rentals, review booking schedules, open
            Stripe BDT receipts, and manage saved gear in one place.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/equipment"
            className={cn(
              buttonVariants({ variant: "lime", size: "default" }),
              "rounded-xl font-bold"
            )}
          >
            Book New Equipment
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/dashboard/customer/favorites"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "rounded-xl border-white/25 bg-white/8 text-white hover:bg-white hover:text-[#17113B]"
            )}
          >
            <Heart className="size-4" />
            Favorites ({favoritesCount})
          </Link>
        </div>
      </div>

      {apiError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((card, idx) => {
          const Icon = card.icon;
          const inner = (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.05 }}
              className="flex h-full items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-[#301078]/35 dark:hover:border-[#A7F000]/40"
            >
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  {card.label}
                </p>
                <p className="mt-1.5 font-heading text-2xl font-extrabold text-foreground tabular-nums">
                  {card.value}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {card.sub}
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                <Icon className="size-5" />
              </span>
            </motion.div>
          );

          return card.href ? (
            <Link key={card.label} href={card.href} className="block h-full">
              {inner}
            </Link>
          ) : (
            <div key={card.label}>{inner}</div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-border p-5 sm:p-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-heading text-xl font-extrabold text-foreground uppercase">
              My Rentals
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Showing {filteredBookings.length} of {bookings.length} rental
              record{bookings.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search equipment or ref..."
                className="h-9.5 w-full rounded-xl border border-border bg-background pr-3 pl-9 text-xs text-foreground outline-none focus:border-[#301078] sm:w-56 dark:focus:border-[#A7F000]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab);
                      setPage(1);
                    }}
                    className={cn(
                      "cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors",
                      active
                        ? "bg-[#301078] text-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {paginated.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
              <CalendarClock className="size-7" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-extrabold text-foreground">
              {bookings.length === 0
                ? "No Equipment Rentals Yet"
                : "No Matching Rentals"}
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {bookings.length === 0
                ? "Browse Rentora's verified catalog to book your first machine with transparent BDT pricing."
                : "Try clearing your search text or selecting 'All' booking statuses."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              {bookings.length > 0 ? (
                <Button
                  type="button"
                  variant="outline-purple"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
                    setPage(1);
                  }}
                  className="rounded-xl"
                >
                  Clear Filters
                </Button>
              ) : (
                <Link
                  href="/equipment"
                  className={cn(
                    buttonVariants({ variant: "lime", size: "default" }),
                    "rounded-xl font-bold"
                  )}
                >
                  Explore Available Gear
                  <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    <th className="px-6 py-3.5">Equipment</th>
                    <th className="px-4 py-3.5">Rental Start</th>
                    <th className="px-4 py-3.5">Rental End</th>
                    <th className="px-4 py-3.5">Booking Date</th>
                    <th className="px-4 py-3.5">Total Amount</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5">Booking Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80">
                  {paginated.map((bk) => (
                    <tr
                      key={bk.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-muted">
                            <Image
                              src={bk.equipmentImage}
                              alt={bk.equipmentName}
                              fill
                              sizes="44px"
                              unoptimized={isUnwhitelistedImageSrc(bk.equipmentImage)}
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/equipment/${bk.equipmentId}`}
                              className="line-clamp-1 font-heading text-sm font-bold text-foreground hover:text-[#301078] dark:hover:text-[#A7F000]"
                            >
                              {bk.equipmentName}
                            </Link>
                            <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                              Ref {bk.bookingRef} &bull; Qty {bk.requiredQuantity}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-foreground tabular-nums">
                        {bk.rentalStartDate}
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-foreground tabular-nums">
                        {bk.rentalEndDate}
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground tabular-nums">
                        {bk.bookingDate}
                      </td>
                      <td className="px-4 py-4 font-heading text-sm font-extrabold text-foreground tabular-nums">
                        {formatBDT(bk.totalAmount)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                            paymentBadgeClass(bk.paymentStatus)
                          )}
                        >
                          {bk.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                            bookingBadgeClass(bk.bookingStatus)
                          )}
                        >
                          {bk.bookingStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/payment/success?booking_id=${encodeURIComponent(bk.id)}&booking_ref=${encodeURIComponent(bk.bookingRef)}`}
                            title="View Receipt"
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-[#301078] dark:hover:border-[#A7F000]"
                          >
                            <Receipt className="size-3.5" />
                            Receipt
                          </Link>
                          <Link
                            href={`/equipment/${bk.equipmentId}`}
                            aria-label={`View ${bk.equipmentName}`}
                            className="inline-flex size-7.5 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:border-[#301078] hover:text-foreground dark:hover:border-[#A7F000]"
                          >
                            <ExternalLink className="size-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-border md:hidden">
              {paginated.map((bk) => (
                <div key={bk.id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                      <Image
                        src={bk.equipmentImage}
                        alt={bk.equipmentName}
                        fill
                        sizes="56px"
                        unoptimized={isUnwhitelistedImageSrc(bk.equipmentImage)}
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/equipment/${bk.equipmentId}`}
                        className="line-clamp-2 font-heading text-sm font-bold text-foreground"
                      >
                        {bk.equipmentName}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                        Ref {bk.bookingRef} &bull; Qty {bk.requiredQuantity} &bull; Booked {bk.bookingDate}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/50 p-3 text-xs tabular-nums">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase">
                        Rental Window
                      </span>
                      <p className="mt-0.5 font-semibold text-foreground">
                        {bk.rentalStartDate} &rarr; {bk.rentalEndDate}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-muted-foreground uppercase">
                        Total Paid
                      </span>
                      <p className="mt-0.5 font-heading text-sm font-extrabold text-[#301078] dark:text-[#A7F000]">
                        {formatBDT(bk.totalAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          paymentBadgeClass(bk.paymentStatus)
                        )}
                      >
                        {bk.paymentStatus}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          bookingBadgeClass(bk.bookingStatus)
                        )}
                      >
                        {bk.bookingStatus}
                      </span>
                    </div>
                    <Link
                      href={`/payment/success?booking_id=${encodeURIComponent(bk.id)}&booking_ref=${encodeURIComponent(bk.bookingRef)}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#301078] dark:text-[#A7F000]"
                    >
                      <Receipt className="size-3.5" />
                      View Receipt
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">
                <p className="text-xs text-muted-foreground tabular-nums">
                  Page {safePage} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg"
                  >
                    <ChevronLeft className="size-4" />
                    Prev
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg"
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
