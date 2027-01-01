import { NextResponse } from "next/server";
import { getMongoDb } from "@/lib/mongodb";
import { CURRENCY_CODE, STRIPE_CURRENCY } from "@/lib/currency";

interface StripeSessionResponse {
  id?: string;
  payment_status?: string;
  status?: string;
  amount_total?: number;
  currency?: string;
  payment_intent?: string | { id?: string };
  customer_email?: string;
  metadata?: Record<string, string>;
  error?: { message?: string };
}

export async function POST(request: Request) {
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecret) {
    return NextResponse.json(
      { error: "Stripe verification is not configured on the server." },
      { status: 500 }
    );
  }

  let sessionId = "";
  try {
    const body = (await request.json()) as { sessionId?: unknown };
    if (typeof body.sessionId === "string") {
      sessionId = body.sessionId.trim();
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid verification payload." },
      { status: 400 }
    );
  }

  if (!sessionId || !sessionId.startsWith("cs_")) {
    return NextResponse.json(
      { error: "A valid Stripe Checkout session_id is required." },
      { status: 400 }
    );
  }

  try {
    const stripeRes = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
      {
        headers: {
          Authorization: `Bearer ${stripeSecret}`,
        },
        cache: "no-store",
      }
    );

    const session = (await stripeRes.json()) as StripeSessionResponse;

    if (!stripeRes.ok || !session.id) {
      return NextResponse.json(
        {
          error:
            session.error?.message ??
            "Could not retrieve Stripe payment session.",
        },
        { status: 502 }
      );
    }

    if (session.payment_status !== "paid") {
      return NextResponse.json(
        {
          paid: false,
          paymentStatus: session.payment_status ?? "unpaid",
          error: "Stripe payment has not been completed yet.",
        },
        { status: 402 }
      );
    }

    const meta = session.metadata ?? {};
    const transactionId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id ?? session.id;
    const amountBdt =
      typeof session.amount_total === "number"
        ? Math.round(session.amount_total / 100)
        : 0;
    const currency = (session.currency ?? STRIPE_CURRENCY).toUpperCase() || CURRENCY_CODE;
    const paidAt = new Date().toISOString().slice(0, 10);

    const db = getMongoDb();
    const bookingsCol = db.collection("bookings");
    const paymentsCol = db.collection("payments");

    // Update existing booking or upsert from Stripe metadata
    const existingBooking = await bookingsCol.findOne({
      stripeSessionId: session.id,
    });

    const bookingId =
      (existingBooking?.id as string | undefined) ||
      meta.bookingId ||
      `bk-${Date.now()}`;
    const bookingRef =
      (existingBooking?.bookingRef as string | undefined) ||
      meta.bookingRef ||
      `RNT-${session.id.slice(-4).toUpperCase()}`;

    await bookingsCol.updateOne(
      { stripeSessionId: session.id },
      {
        $set: {
          paymentStatus: "Paid",
          bookingStatus: "Confirmed",
          transactionId,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          id: bookingId,
          bookingRef,
          stripeSessionId: session.id,
          equipmentId: meta.equipmentId || "",
          equipmentName: meta.equipmentName || "Rentora Equipment",
          equipmentImage: "/images/equipment/excavator-20t.jpg",
          equipmentCategory: "Construction Equipment",
          customerId: meta.customerId || "",
          customerName: meta.customerName || "Rentora Customer",
          customerEmail: meta.customerEmail || session.customer_email || "",
          customerPhone: "",
          ownerId: meta.ownerId || "",
          ownerName: "Verified Owner",
          ownerEmail: "",
          rentalStartDate: meta.rentalStartDate || paidAt,
          rentalEndDate: meta.rentalEndDate || paidAt,
          bookingDate: paidAt,
          requiredQuantity: Number(meta.requiredQuantity || 1),
          rentalType: "Daily",
          unitPrice: amountBdt,
          totalAmount: amountBdt,
          currency,
          deliveryAddress: "",
          additionalNotes: "",
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    // Record payment idempotently in equipment_rental_db.payments
    const paymentId = `pay-${session.id.slice(-10)}`;
    await paymentsCol.updateOne(
      { stripeSessionId: session.id },
      {
        $setOnInsert: {
          id: paymentId,
          stripeSessionId: session.id,
          transactionId,
          bookingId,
          bookingRef,
          equipmentId: (existingBooking?.equipmentId as string) || meta.equipmentId || "",
          equipmentName:
            (existingBooking?.equipmentName as string) ||
            meta.equipmentName ||
            "Rentora Equipment",
          customerId: (existingBooking?.customerId as string) || meta.customerId || "",
          customerName:
            (existingBooking?.customerName as string) ||
            meta.customerName ||
            "Rentora Customer",
          customerEmail:
            (existingBooking?.customerEmail as string) ||
            meta.customerEmail ||
            session.customer_email ||
            "",
          ownerId: (existingBooking?.ownerId as string) || meta.ownerId || "",
          amount: amountBdt,
          currency,
          status: "Paid",
          paidAt,
          method: "Stripe Checkout",
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    const savedBooking = await bookingsCol.findOne({
      stripeSessionId: session.id,
    });

    return NextResponse.json({
      paid: true,
      booking: {
        id: (savedBooking?.id as string) || bookingId,
        bookingRef: (savedBooking?.bookingRef as string) || bookingRef,
        equipmentId: (savedBooking?.equipmentId as string) || meta.equipmentId || "",
        equipmentName:
          (savedBooking?.equipmentName as string) ||
          meta.equipmentName ||
          "Rentora Equipment",
        equipmentImage:
          (savedBooking?.equipmentImage as string) ||
          "/images/equipment/excavator-20t.jpg",
        equipmentCategory:
          (savedBooking?.equipmentCategory as string) || "Equipment",
        customerId: (savedBooking?.customerId as string) || meta.customerId || "",
        customerName:
          (savedBooking?.customerName as string) ||
          meta.customerName ||
          "Rentora Customer",
        customerEmail:
          (savedBooking?.customerEmail as string) ||
          meta.customerEmail ||
          session.customer_email ||
          "",
        customerPhone: (savedBooking?.customerPhone as string) || "",
        ownerId: (savedBooking?.ownerId as string) || meta.ownerId || "",
        ownerName: (savedBooking?.ownerName as string) || "Verified Owner",
        ownerEmail: (savedBooking?.ownerEmail as string) || "",
        rentalStartDate:
          (savedBooking?.rentalStartDate as string) ||
          meta.rentalStartDate ||
          paidAt,
        rentalEndDate:
          (savedBooking?.rentalEndDate as string) ||
          meta.rentalEndDate ||
          paidAt,
        bookingDate: (savedBooking?.bookingDate as string) || paidAt,
        requiredQuantity: Number(
          savedBooking?.requiredQuantity ?? meta.requiredQuantity ?? 1
        ),
        rentalType: (savedBooking?.rentalType as string) || "Daily",
        unitPrice: Number(savedBooking?.unitPrice ?? amountBdt),
        totalAmount: Number(savedBooking?.totalAmount ?? amountBdt),
        deliveryAddress: (savedBooking?.deliveryAddress as string) || "",
        additionalNotes: (savedBooking?.additionalNotes as string) || "",
        paymentStatus: "Paid",
        bookingStatus: "Confirmed",
        transactionId,
      },
      payment: {
        id: paymentId,
        transactionId,
        bookingId,
        bookingRef,
        equipmentName:
          (savedBooking?.equipmentName as string) ||
          meta.equipmentName ||
          "Rentora Equipment",
        customerId: (savedBooking?.customerId as string) || meta.customerId || "",
        customerName:
          (savedBooking?.customerName as string) ||
          meta.customerName ||
          "Rentora Customer",
        ownerId: (savedBooking?.ownerId as string) || meta.ownerId || "",
        amount: amountBdt,
        currency,
        status: "Paid",
        paidAt,
        method: "Stripe Checkout",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not verify payment with Stripe right now." },
      { status: 502 }
    );
  }
}
