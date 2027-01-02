import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { cn } from "cn";
import { PrintReceiptButton } from "@/components/payment/print-receipt-button";
import { buttonVariants } from "@/components/ui/button";
import { getDashboardPathForRole } from "@/lib/api-config";
import { CURRENCY_CODE, formatBDT, toStripeBdtAmount } from "@/lib/currency";
import type { Booking, PaymentRecord, UserRole } from "@/types";

interface PaymentSuccessViewProps {
  booking: Booking | null;
  payment: PaymentRecord | null;
  userRole?: UserRole;
  error?: string;
  lookupRef?: string;
}

export function PaymentSuccessView({
  booking,
  payment,
  userRole,
  error,
  lookupRef,
}: PaymentSuccessViewProps) {
  const dashboardHref = userRole
    ? getDashboardPathForRole(userRole)
    : "/dashboard/customer";
  const dashboardLabel =
    userRole === "owner"
      ? "Open Owner Dashboard"
      : userRole === "admin"
      ? "Open Admin Dashboard"
      : "View My Rentals";

  if (!booking) {
    return (
      <section className="py-20">
        <div className="rentora-container">
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
              <AlertTriangle className="size-7" />
            </span>
            <h1 className="mt-4 font-heading text-2xl font-extrabold text-foreground">
              {error ? "Could Not Verify Payment" : "Receipt Not Found"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {error ? (
                error
              ) : (
                <>
                  We couldn&apos;t find a booking matching{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold text-foreground">
                    {lookupRef || "this link"}
                  </code>
                  . Browse available equipment or open your rentals dashboard.
                </>
              )}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={dashboardHref}
                className={cn(
                  buttonVariants({ variant: "lime", size: "default" }),
                  "rounded-xl font-bold"
                )}
              >
                {dashboardLabel}
              </Link>
              <Link
                href="/equipment"
                className={cn(
                  buttonVariants({ variant: "outline-purple", size: "default" }),
                  "rounded-xl"
                )}
              >
                Browse Equipment
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const resolvedPayment: PaymentRecord = payment ?? {
    id: `pay-${booking.id}`,
    transactionId: booking.transactionId ?? booking.bookingRef,
    bookingId: booking.id,
    bookingRef: booking.bookingRef,
    equipmentName: booking.equipmentName,
    customerId: booking.customerId,
    customerName: booking.customerName,
    ownerId: booking.ownerId,
    amount: booking.totalAmount,
    currency: CURRENCY_CODE,
    status: booking.paymentStatus,
    paidAt: booking.bookingDate,
    method: "Stripe Checkout",
  };

  const stripePoishaAmount = toStripeBdtAmount(resolvedPayment.amount);

  return (
    <section className="bg-[#F5F5F8] py-14 sm:py-18 dark:bg-[#0E0A21]">
      <div className="rentora-container">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
          {/* Celebratory Brand Header */}
          <div className="bg-gradient-to-br from-[#301078] via-[#260C62] to-[#17113B] p-8 text-center text-white">
            <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#A7F000] text-[#17113B] shadow-lg">
              <CheckCircle2 className="size-8" />
            </span>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold tracking-wider text-[#A7F000] uppercase">
              <ShieldCheck className="size-3.5" />
              Payment Verified
            </span>
            <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight">
              Booking Confirmed!
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/80">
              Your Stripe Checkout payment has been verified and saved in the
              Rentora payments ledger.
            </p>
          </div>

          {/* Receipt Body */}
          <div className="space-y-6 p-6 sm:p-8">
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
                  {formatBDT(resolvedPayment.amount)} {resolvedPayment.currency}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-[#F5F5F8] p-4 dark:bg-[#1A1340]">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Status
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-heading text-sm font-extrabold text-emerald-600 dark:text-[#A7F000]">
                  <CheckCircle2 className="size-4" />
                  {booking.paymentStatus} &amp; {booking.bookingStatus}
                </p>
              </div>
            </div>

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
                    {resolvedPayment.transactionId}
                  </p>
                  <p className="text-[11px] text-muted-foreground tabular-nums">
                    {resolvedPayment.method} &bull;{" "}
                    {stripePoishaAmount.toLocaleString()} poisha (bdt)
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <PrintReceiptButton />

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
        </div>
      </div>
    </section>
  );
}
