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
  Loader2,
  MapPin,
  Package,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatBDT } from "@/lib/currency";
import { useAppStore } from "@/providers/app-store-provider";
import type { Booking, PaymentRecord } from "@/types";

interface VerifyResponse {
  paid?: boolean;
  booking?: Booking;
  payment?: PaymentRecord;
  error?: string;
}

export function PaymentSuccessView() {
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const { recordVerifiedPayment } = useAppStore();

  const sessionId = searchParams.get("session_id") ?? "";
  const fallbackRef = searchParams.get("booking_ref") ?? "";

  const [status, setStatus] = React.useState<"verifying" | "verified" | "error">(
    sessionId ? "verifying" : "error"
  );
  const [errorMsg, setErrorMsg] = React.useState<string>(
    sessionId ? "" : "Missing Stripe Checkout session identifier."
  );
  const [booking, setBooking] = React.useState<Booking | null>(null);
  const [payment, setPayment] = React.useState<PaymentRecord | null>(null);

  const verifiedOnceRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!sessionId || verifiedOnceRef.current === sessionId) return;
    verifiedOnceRef.current = sessionId;

    let cancelled = false;
    void fetch("/api/stripe/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (res) => {
        const data = (await res.json()) as VerifyResponse;
        if (cancelled) return;
        if (!res.ok || !data.paid || !data.booking || !data.payment) {
          setStatus("error");
          setErrorMsg(
            data.error ?? "We could not confirm this Stripe payment session."
          );
          return;
        }
        setBooking(data.booking);
        setPayment(data.payment);
        setStatus("verified");
        recordVerifiedPayment(data.booking, data.payment);
        toast.success(
          `Payment confirmed! Booking ${data.booking.bookingRef} is now active.`
        );
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
        setErrorMsg("Network error verifying your Stripe payment.");
      });

    return () => {
      cancelled = true;
    };
  }, [sessionId, recordVerifiedPayment]);

  if (status === "verifying") {
    return (
      <section className="py-20">
        <div className="rentora-container">
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-10 text-center shadow-sm">
            <Loader2 className="mx-auto size-10 animate-spin text-[#301078] dark:text-[#A7F000]" />
            <h1 className="mt-4 font-heading text-2xl font-extrabold text-foreground">
              Confirming Your Stripe Payment
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Verifying transaction status and recording your Rentora booking
              {fallbackRef ? ` (${fallbackRef})` : ""} in MongoDB...
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (status === "error" || !booking || !payment) {
    return (
      <section className="py-20">
        <div className="rentora-container">
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
              <AlertTriangle className="size-7" />
            </span>
            <h1 className="mt-4 font-heading text-2xl font-extrabold text-foreground">
              Payment Confirmation Needed
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {errorMsg || "We couldn't verify this Stripe Checkout session."}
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
              Stripe Payment Confirmed
            </span>
            <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight">
              Booking Confirmed!
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/80">
              Your payment has been settled via Stripe Checkout and logged to
              your Rentora payment history.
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

              <div className="flex items-start justify-between gap-4 py-3.5">
                <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <CreditCard className="size-4 text-[#301078] dark:text-[#A7F000]" />
                  Stripe Transaction ID
                </span>
                <span className="max-w-[230px] truncate font-mono text-xs font-semibold text-foreground">
                  {payment.transactionId}
                </span>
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
                    buttonVariants({ variant: "lime", size: "default" }),
                    "rounded-xl font-bold"
                  )}
                >
                  Browse More Gear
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
