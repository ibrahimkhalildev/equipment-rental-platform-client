import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { PaymentSuccessView } from "@/components/payment/payment-success-view";
import {
  fetchBookingByIdServer,
  fetchMyBookingsServer,
  fetchPaymentsServer,
  getServerAuthContext,
  verifyStripeSessionServer,
} from "@/lib/server-auth";
import type { Booking, PaymentRecord } from "@/types";

export const metadata: Metadata = {
  title: "Payment Confirmed",
  description:
    "Your Rentora equipment rental booking has been paid via Stripe Checkout and recorded in your account.",
};

function readParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = params[key];
  if (Array.isArray(val)) return val[0] ?? "";
  return typeof val === "string" ? val : "";
}

function PaymentSuccessFallback() {
  return (
    <div className="rentora-container py-20">
      <div className="mx-auto h-96 max-w-2xl animate-pulse rounded-3xl border border-border bg-card" />
    </div>
  );
}

async function PaymentSuccessServer({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const sessionId = readParam(raw, "session_id").trim();
  const bookingId = readParam(raw, "booking_id").trim();
  const bookingRef = readParam(raw, "booking_ref").trim();

  const authCtx = await getServerAuthContext();

  let booking: Booking | null = null;
  let payment: PaymentRecord | null = null;
  let error: string | undefined;

  if (sessionId) {
    const verified = await verifyStripeSessionServer(sessionId, authCtx.token);
    if (verified.ok) {
      booking = verified.booking;
      payment = verified.payment;
    } else {
      error = verified.error;
    }
  }

  if (!booking && bookingId && authCtx.token) {
    const [bkRes, payRes] = await Promise.all([
      fetchBookingByIdServer(bookingId, authCtx.token),
      fetchPaymentsServer(authCtx.token),
    ]);
    booking = bkRes.booking;
    if (booking) {
      payment =
        payRes.payments.find(
          (p) =>
            p.bookingId === booking!.id || p.bookingRef === booking!.bookingRef
        ) ?? null;
    } else if (!error) {
      error = bkRes.error;
    }
  }

  if (!booking && bookingRef && authCtx.token) {
    const [myBk, payRes] = await Promise.all([
      fetchMyBookingsServer(authCtx.token, { limit: 50 }),
      fetchPaymentsServer(authCtx.token),
    ]);
    booking =
      myBk.bookings.find(
        (b) => b.bookingRef.toLowerCase() === bookingRef.toLowerCase()
      ) ?? null;
    if (booking) {
      payment =
        payRes.payments.find(
          (p) =>
            p.bookingId === booking!.id || p.bookingRef === booking!.bookingRef
        ) ?? null;
    }
  }

  if (!booking && !error && authCtx.backendAuthError) {
    error = authCtx.backendAuthError;
  }

  return (
    <PaymentSuccessView
      booking={booking}
      payment={payment}
      userRole={authCtx.user?.role}
      error={error}
      lookupRef={sessionId || bookingRef || bookingId}
    />
  );
}

export default function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<PaymentSuccessFallback />}>
        <PaymentSuccessServer searchParams={searchParams} />
      </Suspense>
    </PublicShell>
  );
}
