"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { RENTORA_JWT_COOKIE } from "@/lib/api-config";
import { normalizeFavoritesPayload } from "@/lib/api-normalizers";
import { serverApiFetch } from "@/lib/api-server";
import { getServerAuthContext } from "@/lib/server-auth";
import type { QuickEnquiryPayload } from "@/types";

async function resolveActionToken(): Promise<{
  token: string | null;
  error?: string;
}> {
  const ctx = await getServerAuthContext();
  if (!ctx.authenticated || !ctx.user) {
    return { token: null, error: "Please sign in to continue." };
  }
  if (!ctx.token) {
    return {
      token: null,
      error:
        ctx.backendAuthError ||
        "Backend JWT session is unavailable. Please sign in again.",
    };
  }

  if (ctx.needsJwtCookieSync) {
    try {
      const cookieStore = await cookies();
      cookieStore.set(RENTORA_JWT_COOKIE, ctx.token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    } catch {
      // Ignore if cookies cannot be mutated in this context
    }
  }

  return { token: ctx.token };
}

export async function addFavoriteAction(equipmentId: string): Promise<{
  ok: boolean;
  favoriteIds?: string[];
  error?: string;
}> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>("/api/favorites", {
    method: "POST",
    token,
    body: { equipmentId },
  });

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to add favorite." };
  }

  const parsed = normalizeFavoritesPayload(res.raw);
  revalidatePath("/dashboard/customer/favorites");
  revalidatePath("/dashboard/customer");
  revalidatePath(`/equipment/${equipmentId}`);
  revalidatePath("/equipment");
  revalidatePath("/");

  return {
    ok: true,
    favoriteIds: parsed.ids.length > 0 ? parsed.ids : undefined,
  };
}

export async function removeFavoriteAction(equipmentId: string): Promise<{
  ok: boolean;
  favoriteIds?: string[];
  error?: string;
}> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>(
    `/api/favorites/${encodeURIComponent(equipmentId)}`,
    {
      method: "DELETE",
      token,
    }
  );

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to remove favorite." };
  }

  const parsed = normalizeFavoritesPayload(res.raw);
  revalidatePath("/dashboard/customer/favorites");
  revalidatePath("/dashboard/customer");
  revalidatePath(`/equipment/${equipmentId}`);
  revalidatePath("/equipment");
  revalidatePath("/");

  return {
    ok: true,
    favoriteIds: parsed.ids.length > 0 ? parsed.ids : undefined,
  };
}

export interface CalculateBookingInput {
  equipmentId: string;
  rentalStartDate: string;
  rentalEndDate: string;
  requiredQuantity: number;
}

export interface CalculateBookingResult {
  ok: boolean;
  rentalDays?: number;
  totalAmount?: number;
  unitPrice?: number;
  perUnitCost?: number;
  available?: boolean;
  availableQuantity?: number;
  breakdownLabel?: string;
  error?: string;
}

export async function calculateBookingAction(
  input: CalculateBookingInput
): Promise<CalculateBookingResult> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<Record<string, unknown>>(
    "/api/bookings/calculate",
    {
      method: "POST",
      token,
      body: input,
    }
  );

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Could not calculate rental cost." };
  }

  const data = (res.data && typeof res.data === "object"
    ? res.data
    : res.raw && typeof res.raw === "object"
    ? (res.raw as Record<string, unknown>)
    : {}) as Record<string, unknown>;

  const totalAmount = Number(data.totalAmount ?? data.total ?? 0);
  const rentalDays = Number(data.rentalDays ?? data.days ?? data.durationDays ?? 0);
  const unitPrice = Number(data.unitPrice ?? data.dailyRate ?? 0);
  const perUnitCost = Number(data.perUnitCost ?? data.subtotalPerUnit ?? 0);
  const availableQuantity =
    data.availableQuantity !== undefined ? Number(data.availableQuantity) : undefined;
  const available =
    typeof data.available === "boolean"
      ? data.available
      : typeof data.stockAvailable === "boolean"
      ? data.stockAvailable
      : availableQuantity !== undefined
      ? availableQuantity >= input.requiredQuantity
      : true;
  const breakdownLabel =
    typeof data.breakdownLabel === "string"
      ? data.breakdownLabel
      : typeof data.breakdown === "string"
      ? data.breakdown
      : undefined;

  return {
    ok: true,
    rentalDays: Number.isFinite(rentalDays) && rentalDays > 0 ? rentalDays : undefined,
    totalAmount: Number.isFinite(totalAmount) && totalAmount > 0 ? totalAmount : undefined,
    unitPrice: Number.isFinite(unitPrice) && unitPrice > 0 ? unitPrice : undefined,
    perUnitCost: Number.isFinite(perUnitCost) && perUnitCost > 0 ? perUnitCost : undefined,
    available,
    availableQuantity,
    breakdownLabel,
  };
}

export interface CreateCheckoutSessionInput {
  equipmentId: string;
  rentalStartDate: string;
  rentalEndDate: string;
  requiredQuantity: number;
  contactNumber: string;
  deliveryAddress: string;
  additionalNotes?: string;
}

export async function createCheckoutSessionAction(
  input: CreateCheckoutSessionInput
): Promise<{
  ok: boolean;
  url?: string;
  sessionId?: string;
  bookingId?: string;
  bookingRef?: string;
  error?: string;
}> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<Record<string, unknown>>(
    "/api/payments/create-checkout-session",
    {
      method: "POST",
      token,
      body: input,
    }
  );

  if (!res.ok) {
    return {
      ok: false,
      error: res.error ?? "Could not start Stripe Checkout session.",
    };
  }

  const raw = (res.raw && typeof res.raw === "object"
    ? (res.raw as Record<string, unknown>)
    : {}) as Record<string, unknown>;
  const data = (res.data && typeof res.data === "object"
    ? (res.data as Record<string, unknown>)
    : raw) as Record<string, unknown>;

  const url =
    (typeof data.url === "string" && data.url) ||
    (typeof raw.url === "string" && raw.url) ||
    (typeof data.checkoutUrl === "string" && data.checkoutUrl) ||
    "";

  if (!url) {
    return {
      ok: false,
      error: "Stripe Checkout URL was not returned by the server.",
    };
  }

  return {
    ok: true,
    url,
    sessionId:
      typeof data.sessionId === "string"
        ? data.sessionId
        : typeof raw.sessionId === "string"
        ? raw.sessionId
        : undefined,
    bookingId:
      typeof data.bookingId === "string"
        ? data.bookingId
        : typeof raw.bookingId === "string"
        ? raw.bookingId
        : undefined,
    bookingRef:
      typeof data.bookingRef === "string"
        ? data.bookingRef
        : typeof raw.bookingRef === "string"
        ? raw.bookingRef
        : undefined,
  };
}

export async function submitEnquiryAction(
  payload: QuickEnquiryPayload & { topic?: string; contextDetail?: string }
): Promise<{ ok: boolean; reference?: string; error?: string }> {
  const res = await serverApiFetch<Record<string, unknown>>("/api/enquiries", {
    method: "POST",
    body: payload,
  });

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Could not submit your request." };
  }

  const data = (res.data && typeof res.data === "object"
    ? res.data
    : {}) as Record<string, unknown>;
  const reference =
    typeof data.reference === "string"
      ? data.reference
      : typeof data.id === "string"
      ? data.id
      : undefined;

  return { ok: true, reference };
}
