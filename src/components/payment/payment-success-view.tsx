"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  Loader2,
  MapPin,
  Package,
  Phone,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { CURRENCY_CODE, formatBDT, toStripeBdtAmount } from "@/lib/currency";
import {
  getDashboardPathForRole,
  useAppStore,
} from "@/providers/app-store-provider";

export function PaymentSuccessView() {
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const { user, bookings, payments, isHydrated } = useAppStore();

  const dashboardHref = user
    ? getDashboardPathForRole(user.role)
    : "/dashboard/customer";
  const dashboardLabel =
    user?.role === "owner"
      ? "Open Owner Dashboard"
      : user?.role === "admin"
      ? "Open Admin Dashboard"
      : "View My Rentals";

  const bookingRef = searchParams.get("booking_ref") ?? "";

  const booking = React.useMemo(() => {
    if (bookingRef) {
      return (
        bookings.find(
          (bk) => bk.bookingRef.toLowerCase() === bookingRef.toLowerCase()
        ) ?? null
      );
    }
    return bookings[0] ?? null;
  }, [bookings, bookingRef]);

  const payment = React.useMemo(() => {
    if (!booking) return null;
    return (
      payments.find(
        (p) =>
          p.bookingRef === booking.bookingRef || p.bookingId === booking.id
      ) ?? {
        id: `pay-${booking.id}`,
        transactionId: booking.transactionId ?? `pi_3QxRentora${booking.bookingRef}`,
        bookingId: booking.id,
        bookingRef: booking.bookingRef,
        equipmentName: booking.equipmentName,
        customerId: booking.customerId,
        customerName: booking.customerName,
        ownerId: booking.ownerId,
        amount: booking.totalAmount,
        currency: CURRENCY_CODE,
        status: "Paid" as const,
        paidAt: booking.bookingDate,
        method: "Stripe Checkout •••• 4242",
      }
    );
  }, [booking, payments]);

  if (!isHydrated) {
    return (
      <section className="py-20">
        <div className="rentora-container">
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-10 text-center shadow-sm">
            <Loader2 className="mx-auto size-10 animate-spin text-[#301078] dark:text-[#A7F000]" />
            <h1 className="mt-4 font-heading text-2xl font-extrabold text-foreground">
              Loading Your Booking Receipt
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Retrieving confirmation details
              {bookingRef ? ` for ${bookingRef}` : ""}...
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!booking || !payment) {
    return (
      <section className="py-20">
        <div className="rentora-container">
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
              <AlertTriangle className="size-7" />
            </span>
            <h1 className="mt-4 font-heading text-2xl font-extrabold text-foreground">
              Receipt Not Found
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              We couldn&apos;t find a booking matching{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold text-foreground">
                {bookingRef || "this link"}
              </code>
              . Browse available equipment to place a new booking.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/equipment"
                className={cn(
                  buttonVariants({ variant: "lime", size: "default" }),
                  "rounded-xl font-bold"
                )}
              >
                Browse Equipment
              </Link>
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ variant: "outline-purple", size: "default" }),
                  "rounded-xl"
                )}
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const stripePoishaAmount = toStripeBdtAmount(payment.amount);

  return (
    <section className="bg-[#F5F5F8] py-14 sm:py-18 dark:bg-[#0E0A21]">
      <div className="rentora-container">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl"
        >
          {/* Celebratory Brand Header */}
          <div className="bg-gradient-to-br from-[#301078] via-[#260C62] to-[#17113B] p-8 text-center text-white">
            <motion.span
              initial={prefersReduced ? false : { scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#A7F000] text-[#17113B] shadow-lg"
            >
              <CheckCircle2 className="size-8" />
            </motion.span>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold tracking-wider text-[#A7F000] uppercase">
              <ShieldCheck className="size-3.5" />
              Payment Successful
            </span>
            <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight">
              Booking Confirmed!
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/80">
              Your equipment reservation is confirmed and recorded in your
              Rentora payment history.
            </p>
          </div>

          {/* Receipt Body */}
          <div className="space-y-6 p-6 sm:p-8">
            {/* Reference & Amount Strip */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-border bg-[#F5F5F8] p-4 dark:bg-[#1A1340]">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Booking Ref
                </p>
                <p className="mt-1 font-heading text-lg font-extrabold text-foreground tabular-nums">
                  {booking.bookingRef}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-[#F5F5F8] p-4 dark:bg-[#1A1340]">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Total Paid
                </p>
                <p className="mt-1 font-heading text-lg font-extrabold text-[#301078] tabular-nums dark:text-[#A7F000]">
                  {formatBDT(payment.amount)} {payment.currency}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-[#F5F5F8] p-4 dark:bg-[#1A1340]">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Status
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-heading text-sm font-extrabold text-emerald-600 dark:text-[#A7F000]">
                  <CheckCircle2 className="size-4" />
                  Paid &amp; Confirmed
                </p>
              </div>
            </div>

            {/* Detailed Summary Rows */}
            <div className="divide-y divide-border rounded-2xl border border-border bg-background/70 px-5 text-sm">
              <div className="flex items-start justify-between gap-4 py-3.5">
                <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Package className="size-4 text-[#301078] dark:text-[#A7F000]" />
                  Equipment
                </span>
                <span className="text-right font-heading font-bold text-foreground">
                  {booking.equipmentName} ({booking.requiredQuantity} unit
                  {booking.requiredQuantity > 1 ? "s" : ""})
                </span>
              </div>

              <div className="flex items-start justify-between gap-4 py-3.5">
                <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <CalendarRange className="size-4 text-[#301078] dark:text-[#A7F000]" />
                  Rental Window
                </span>
                <span className="text-right font-semibold text-foreground tabular-nums">
                  {booking.rentalStartDate} &rarr; {booking.rentalEndDate}
                </span>
              </div>

              {booking.deliveryAddress && (
                <div className="flex items-start justify-between gap-4 py-3.5">
                  <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    <MapPin className="size-4 text-[#301078] dark:text-[#A7F000]" />
                    Delivery Site
                  </span>
                  <span className="max-w-xs text-right font-medium text-foreground">
                    {booking.deliveryAddress}
                  </span>
                </div>
              )}

              {booking.customerPhone && (
                <div className="flex items-start justify-between gap-4 py-3.5">
                  <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    <Phone className="size-4 text-[#301078] dark:text-[#A7F000]" />
                    Contact Number
                  </span>
                  <span className="text-right font-semibold text-foreground tabular-nums">
                    {booking.customerPhone}
                  </span>
                </div>
              )}

              <div className="flex items-start justify-between gap-4 py-3.5">
                <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <CreditCard className="size-4 text-[#301078] dark:text-[#A7F000]" />
                  Stripe Transaction
                </span>
                <div className="text-right">
                  <p className="font-mono text-xs font-semibold text-foreground">
                    {payment.transactionId}
                  </p>
                  <p className="text-[11px] text-muted-foreground tabular-nums">
                    {payment.method} &bull; {stripePoishaAmount.toLocaleString()} poisha (bdt)
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => window.print()}
                className="rounded-xl"
              >
                <Printer className="size-4" />
                Print Receipt
              </Button>

              <div className="flex flex-wrap gap-2.5">
                {booking.equipmentId && (
                  <Link
                    href={`/equipment/${booking.equipmentId}`}
                    className={cn(
                      buttonVariants({ variant: "outline-purple", size: "default" }),
                      "rounded-xl"
                    )}
                  >
                    View Equipment
                  </Link>
                )}
                <Link
                  href="/equipment"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                    "rounded-xl"
                  )}
                >
                  Browse More Gear
                </Link>
                <Link
                  href={dashboardHref}
                  className={cn(
                    buttonVariants({ variant: "lime", size: "default" }),
                    "rounded-xl font-bold"
                  )}
                >
                  <LayoutDashboard className="size-4" />
                  {dashboardLabel}
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
