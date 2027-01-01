import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getMongoDb } from "@/lib/mongodb";
import {
  CURRENCY_CODE,
  MIN_STRIPE_BDT,
  STRIPE_CURRENCY,
  toStripeBdtAmount,
} from "@/lib/currency";
import { SEED_EQUIPMENT } from "@/data/mock-data";

interface CheckoutRequestBody {
  equipmentId: string;
  equipmentName: string;
  equipmentImage: string;
  equipmentCategory: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  rentalType: "Daily" | "Weekly" | "Monthly";
  unitPrice: number;
  rentalStartDate: string;
  rentalEndDate: string;
  rentalDays: number;
  requiredQuantity: number;
  availableQuantity: number;
  totalAmount: number;
  contactNumber: string;
  deliveryAddress: string;
  additionalNotes?: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
}

function resolveRequestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  const host = request.headers.get("host");
  if (host) {
    const isLocal =
      host.startsWith("localhost") || host.startsWith("127.0.0.1");
    return `${isLocal ? "http" : "https"}://${host}`;
  }
  try {
    return new URL(request.url).origin;
  } catch {
    return process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  }
}

export async function POST(request: Request) {
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecret) {
    return NextResponse.json(
      { error: "Stripe Checkout is not configured on the server." },
      { status: 500 }
    );
  }

  let body: CheckoutRequestBody;
  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid booking request payload." },
      { status: 400 }
    );
  }

  // Prefer server-verified BetterAuth session; gracefully allow preview demo identity if provided
  let customerId = body.customerId?.trim() || "";
  let customerName = body.customerName?.trim() || "";
  let customerEmail = body.customerEmail?.trim() || "";

  try {
    const session = await getAuth().api.getSession({
      headers: request.headers,
    });
    if (session?.user) {
      customerId = session.user.id;
      customerName = session.user.name || session.user.email.split("@")[0];
      customerEmail = session.user.email;
    }
  } catch {
    // Continue if BetterAuth session lookup fails while demo payload is present
  }

  if (!customerEmail || !customerId) {
    return NextResponse.json(
      { error: "Please sign in before proceeding to Stripe Checkout." },
      { status: 401 }
    );
  }

  if (
    !body.equipmentId ||
    !body.equipmentName ||
    !body.rentalStartDate ||
    !body.rentalEndDate ||
    !body.contactNumber?.trim() ||
    !body.deliveryAddress?.trim()
  ) {
    return NextResponse.json(
      { error: "All required booking fields must be provided." },
      { status: 400 }
    );
  }

  const start = new Date(`${body.rentalStartDate}T00:00:00Z`);
  const end = new Date(`${body.rentalEndDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return NextResponse.json(
      { error: "Rental end date must be on or after the start date." },
      { status: 400 }
    );
  }

  const seedMatch = SEED_EQUIPMENT.find((item) => item.id === body.equipmentId);
  const verifiedAvailableQty =
    seedMatch?.availableQuantity ?? body.availableQuantity;

  if (
    !Number.isInteger(body.requiredQuantity) ||
    body.requiredQuantity < 1 ||
    body.requiredQuantity > verifiedAvailableQty
  ) {
    return NextResponse.json(
      {
        error: `Requested quantity exceeds available stock (${verifiedAvailableQty} unit(s) available).`,
      },
      { status: 400 }
    );
  }

  const totalAmount = Math.round(Number(body.totalAmount));
  if (!Number.isFinite(totalAmount) || totalAmount < MIN_STRIPE_BDT) {
    return NextResponse.json(
      {
        error: `Calculated rental total must be at least ৳${MIN_STRIPE_BDT} for Stripe Checkout.`,
      },
      { status: 400 }
    );
  }
  const stripeAmount = toStripeBdtAmount(totalAmount);

  const origin = resolveRequestOrigin(request);
  const refNum = Math.floor(5000 + Math.random() * 4900);
  const bookingRef = `RNT-${refNum}`;
  const bookingId = `bk-${Date.now()}`;
  const rentalDays =
    Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  // Build absolute image URL for Stripe Checkout if available
  const productImageUrl = body.equipmentImage.startsWith("http")
    ? body.equipmentImage
    : `${origin}${body.equipmentImage.startsWith("/") ? "" : "/"}${body.equipmentImage}`;

  const stripeParams = new URLSearchParams();
  stripeParams.set("mode", "payment");
  stripeParams.set("payment_method_types[0]", "card");
  stripeParams.set("customer_email", customerEmail);
  stripeParams.set("client_reference_id", bookingRef);
  stripeParams.set(
    "success_url",
    `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}&booking_ref=${encodeURIComponent(bookingRef)}`
  );
  stripeParams.set(
    "cancel_url",
    `${origin}/equipment/${encodeURIComponent(body.equipmentId)}?payment=cancelled`
  );

  // Single line item reflecting full verified rental booking in BDT (poisha)
  stripeParams.set("line_items[0][quantity]", "1");
  stripeParams.set("line_items[0][price_data][currency]", STRIPE_CURRENCY);
  stripeParams.set(
    "line_items[0][price_data][unit_amount]",
    String(stripeAmount)
  );
  stripeParams.set(
    "line_items[0][price_data][product_data][name]",
    `${body.equipmentName} (${body.requiredQuantity} unit${body.requiredQuantity > 1 ? "s" : ""})`
  );
  stripeParams.set(
    "line_items[0][price_data][product_data][description]",
    `Ref ${bookingRef} • ${body.rentalStartDate} to ${body.rentalEndDate} (${rentalDays} day${rentalDays > 1 ? "s" : ""}) • Delivery: ${body.deliveryAddress.slice(0, 120)}`
  );
  if (productImageUrl.startsWith("https://")) {
    stripeParams.set(
      "line_items[0][price_data][product_data][images][0]",
      productImageUrl
    );
  }

  stripeParams.set("metadata[bookingId]", bookingId);
  stripeParams.set("metadata[bookingRef]", bookingRef);
  stripeParams.set("metadata[equipmentId]", body.equipmentId);
  stripeParams.set("metadata[equipmentName]", body.equipmentName.slice(0, 200));
  stripeParams.set("metadata[customerId]", customerId);
  stripeParams.set("metadata[customerName]", customerName.slice(0, 120));
  stripeParams.set("metadata[customerEmail]", customerEmail);
  stripeParams.set("metadata[ownerId]", body.ownerId);
  stripeParams.set("metadata[requiredQuantity]", String(body.requiredQuantity));
  stripeParams.set("metadata[rentalStartDate]", body.rentalStartDate);
  stripeParams.set("metadata[rentalEndDate]", body.rentalEndDate);

  try {
    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeSecret}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: stripeParams.toString(),
    });

    const stripeData = (await stripeRes.json()) as {
      id?: string;
      url?: string;
      error?: { message?: string };
    };

    if (!stripeRes.ok || !stripeData.id || !stripeData.url) {
      return NextResponse.json(
        {
          error:
            stripeData.error?.message ??
            "Stripe could not create a Checkout Session. Please try again.",
        },
        { status: 502 }
      );
    }

    // Persist Pending booking record in MongoDB equipment_rental_db.bookings
    try {
      const db = getMongoDb();
      await db.collection("bookings").insertOne({
        id: bookingId,
        bookingRef,
        stripeSessionId: stripeData.id,
        equipmentId: body.equipmentId,
        equipmentName: body.equipmentName,
        equipmentImage: body.equipmentImage,
        equipmentCategory: body.equipmentCategory,
        customerId,
        customerName,
        customerEmail,
        customerPhone: body.contactNumber.trim(),
        ownerId: body.ownerId,
        ownerName: body.ownerName,
        ownerEmail: body.ownerEmail,
        rentalStartDate: body.rentalStartDate,
        rentalEndDate: body.rentalEndDate,
        rentalDays,
        bookingDate: new Date().toISOString().slice(0, 10),
        requiredQuantity: body.requiredQuantity,
        rentalType: body.rentalType,
        unitPrice: body.unitPrice,
        totalAmount,
        currency: CURRENCY_CODE,
        deliveryAddress: body.deliveryAddress.trim(),
        additionalNotes: body.additionalNotes?.trim() || "",
        paymentStatus: "Pending",
        bookingStatus: "Pending",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch {
      // Do not block checkout redirect if MongoDB write temporarily lags; verify route upserts too
    }

    return NextResponse.json({
      sessionId: stripeData.id,
      url: stripeData.url,
      bookingId,
      bookingRef,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach Stripe Checkout right now. Please try again." },
      { status: 502 }
    );
  }
}
