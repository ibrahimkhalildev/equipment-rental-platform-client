import "server-only";

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import {
  getDashboardPathForRole,
  normalizeUserRole,
  RENTORA_JWT_COOKIE,
  type PaginationMeta,
} from "@/lib/api-config";
import {
  normalizeAdminAnalytics,
  normalizeBooking,
  normalizeEquipment,
  normalizeFavoritesPayload,
  normalizeOwnerAnalytics,
  normalizePagination,
  normalizePayment,
  normalizeUser,
} from "@/lib/api-normalizers";
import { serverApiFetch } from "@/lib/api-server";
import type {
  AdminAnalytics,
  Booking,
  Equipment,
  OwnerAnalytics,
  PaymentRecord,
  UserProfile,
  UserRole,
} from "@/types";

export interface ServerAuthContext {
  authenticated: boolean;
  user: UserProfile | null;
  token: string | null;
  needsJwtCookieSync: boolean;
  backendAuthError?: string;
}

export function extractTokenFromJwtResponse(
  raw: unknown,
  setCookieHeaders: string[]
): string | null {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const rec = raw as Record<string, unknown>;
    const nested =
      rec.data && typeof rec.data === "object" && !Array.isArray(rec.data)
        ? (rec.data as Record<string, unknown>)
        : null;

    const candidates = [
      rec.token,
      rec.accessToken,
      nested?.token,
      nested?.accessToken,
    ];
    for (const c of candidates) {
      if (typeof c === "string" && c.trim().length > 0) {
        return c.trim();
      }
    }
  }

  for (const cookieHeader of setCookieHeaders) {
    const match = cookieHeader.match(/(?:^|;\s*)rentora_token=([^;]+)/);
    if (match?.[1] && match[1].trim().length > 0) {
      return decodeURIComponent(match[1].trim());
    }
  }

  return null;
}

export function extractUserFromAuthResponse(raw: unknown): UserProfile | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  const nested =
    rec.data && typeof rec.data === "object" && !Array.isArray(rec.data)
      ? (rec.data as Record<string, unknown>)
      : null;

  return (
    normalizeUser(rec.user) ??
    normalizeUser(nested?.user) ??
    normalizeUser(rec.data) ??
    normalizeUser(rec)
  );
}

export async function exchangeSessionForJwt(input: {
  sessionToken?: string | null;
  rawCookieHeader?: string | null;
  email?: string;
  password?: string;
}): Promise<{
  ok: boolean;
  token: string | null;
  user: UserProfile | null;
  error?: string;
  status: number;
}> {
  const body: Record<string, string> = {};
  if (input.sessionToken) {
    body.sessionToken = input.sessionToken;
  }
  if (input.email && input.password) {
    body.email = input.email;
    body.password = input.password;
  }

  const extraHeaders: Record<string, string> = {};
  if (input.rawCookieHeader) {
    extraHeaders.Cookie = input.rawCookieHeader;
  } else if (input.sessionToken) {
    extraHeaders.Cookie = `better-auth.session_token=${input.sessionToken}`;
  }

  const res = await serverApiFetch<unknown>("/api/auth/jwt", {
    method: "POST",
    body,
    headers: extraHeaders,
  });

  if (!res.ok) {
    return {
      ok: false,
      token: null,
      user: null,
      error: res.error,
      status: res.status,
    };
  }

  const token = extractTokenFromJwtResponse(res.raw, res.setCookieHeaders);
  const user = extractUserFromAuthResponse(res.raw);

  return {
    ok: Boolean(token),
    token,
    user,
    error: token ? undefined : "Backend did not return an access token.",
    status: res.status,
  };
}

function mapBetterAuthSessionUser(
  raw: {
    id: string;
    name?: string | null;
    email: string;
    image?: string | null;
    createdAt?: Date | string;
    emailVerified?: boolean;
    role?: unknown;
    phone?: unknown;
    address?: unknown;
  }
): UserProfile {
  return {
    id: raw.id,
    name: raw.name || raw.email.split("@")[0],
    email: raw.email,
    role: normalizeUserRole(raw.role),
    photo: raw.image || "/images/brand/rentora-mark.png",
    phone: typeof raw.phone === "string" ? raw.phone : "",
    address: typeof raw.address === "string" ? raw.address : "",
    createdAt: raw.createdAt
      ? new Date(raw.createdAt).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    verified: Boolean(raw.emailVerified),
  };
}

export const getServerAuthContext = cache(async (): Promise<ServerAuthContext> => {
  const cookieStore = await cookies();
  const existingJwt = cookieStore.get(RENTORA_JWT_COOKIE)?.value?.trim() || null;

  // 1. Verify existing first-party JWT cookie against Express /api/auth/me
  if (existingJwt) {
    const meRes = await serverApiFetch<unknown>("/api/auth/me", {
      token: existingJwt,
    });
    if (meRes.ok) {
      const verifiedUser = extractUserFromAuthResponse(meRes.raw);
      if (verifiedUser) {
        return {
          authenticated: true,
          user: verifiedUser,
          token: existingJwt,
          needsJwtCookieSync: false,
        };
      }
    }
  }

  // 2. Fallback / auto-exchange from active BetterAuth session (covers Google OAuth & reloads)
  try {
    const reqHeaders = await headers();
    const session = await getAuth().api.getSession({
      headers: reqHeaders,
    });

    if (!session?.user) {
      return {
        authenticated: false,
        user: null,
        token: null,
        needsJwtCookieSync: false,
      };
    }

    const fallbackUser = mapBetterAuthSessionUser(
      session.user as Parameters<typeof mapBetterAuthSessionUser>[0]
    );
    const rawCookieHeader = reqHeaders.get("cookie");
    const sessionToken = session.session?.token;

    const exchange = await exchangeSessionForJwt({
      sessionToken,
      rawCookieHeader,
    });

    if (exchange.ok && exchange.token) {
      return {
        authenticated: true,
        user: exchange.user ?? fallbackUser,
        token: exchange.token,
        needsJwtCookieSync: true,
      };
    }

    // User IS logged in with BetterAuth; do not bounce them to /login on reload
    return {
      authenticated: true,
      user: fallbackUser,
      token: null,
      needsJwtCookieSync: true,
      backendAuthError: exchange.error,
    };
  } catch {
    return {
      authenticated: false,
      user: null,
      token: null,
      needsJwtCookieSync: false,
    };
  }
});

export async function requireAuth(redirectTo: string): Promise<ServerAuthContext> {
  const ctx = await getServerAuthContext();
  if (!ctx.authenticated || !ctx.user) {
    redirect(`/login?redirect=${encodeURIComponent(redirectTo)}`);
  }
  return ctx;
}

export async function requireRole(
  allowedRole: UserRole,
  currentPath?: string
): Promise<ServerAuthContext & { user: UserProfile }> {
  const target = currentPath ?? getDashboardPathForRole(allowedRole);
  const ctx = await requireAuth(target);
  const user = ctx.user!;
  if (user.role !== allowedRole) {
    redirect(getDashboardPathForRole(user.role));
  }
  return { ...ctx, user };
}

// ============================================================================
// Authenticated Server-Side API Data Fetchers (SSR)
// ============================================================================

export async function fetchEquipmentByIdServer(
  id: string,
  token: string | null
): Promise<{ item: Equipment | null; status: number; error?: string }> {
  if (!token) {
    return {
      item: null,
      status: 401,
      error: "Backend access token is unavailable.",
    };
  }
  const res = await serverApiFetch<unknown>(
    `/api/equipment/${encodeURIComponent(id)}`,
    { token }
  );
  if (!res.ok) {
    return { item: null, status: res.status, error: res.error };
  }
  return {
    item: normalizeEquipment(res.data),
    status: res.status,
  };
}

export async function fetchMyFavoritesServer(token: string | null): Promise<{
  items: Equipment[];
  ids: string[];
  error?: string;
}> {
  if (!token) return { items: [], ids: [] };
  const res = await serverApiFetch<unknown>("/api/favorites", { token });
  if (!res.ok) return { items: [], ids: [], error: res.error };
  return normalizeFavoritesPayload(res.raw);
}

export async function fetchUserProfileServer(
  token: string | null,
  fallbackUser?: UserProfile | null
): Promise<{ profile: UserProfile | null; error?: string }> {
  if (!token) {
    return { profile: fallbackUser ?? null };
  }
  const res = await serverApiFetch<unknown>("/api/users/profile", { token });
  if (!res.ok) {
    return { profile: fallbackUser ?? null, error: res.error };
  }
  const parsed = extractUserFromAuthResponse(res.raw) ?? normalizeUser(res.data);
  return { profile: parsed ?? fallbackUser ?? null };
}

export async function fetchMyBookingsServer(
  token: string | null,
  query: { search?: string; status?: string; page?: number; limit?: number } = {}
): Promise<{
  bookings: Booking[];
  pagination: PaginationMeta;
  error?: string;
}> {
  const limit = query.limit ?? 50;
  const page = query.page ?? 1;
  if (!token) {
    return {
      bookings: [],
      pagination: normalizePagination(null, 0, page, limit),
    };
  }
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.status && query.status !== "All") params.set("status", query.status);
  params.set("page", String(page));
  params.set("limit", String(limit));

  const res = await serverApiFetch<unknown[]>(`/api/bookings/my?${params.toString()}`, {
    token,
  });
  if (!res.ok) {
    return {
      bookings: [],
      pagination: normalizePagination(null, 0, page, limit),
      error: res.error,
    };
  }
  const list = Array.isArray(res.data)
    ? res.data.map(normalizeBooking).filter((b): b is Booking => b !== null)
    : [];
  const pagination = normalizePagination(
    (res.raw as Record<string, unknown> | null)?.pagination ?? res.pagination,
    list.length,
    page,
    limit
  );
  return { bookings: list, pagination };
}

export async function fetchBookingByIdServer(
  id: string,
  token: string | null
): Promise<{ booking: Booking | null; error?: string }> {
  if (!token) return { booking: null, error: "Access token required." };
  const res = await serverApiFetch<unknown>(
    `/api/bookings/${encodeURIComponent(id)}`,
    { token }
  );
  if (!res.ok) return { booking: null, error: res.error };
  return { booking: normalizeBooking(res.data) };
}

export async function fetchPaymentsServer(
  token: string | null
): Promise<{ payments: PaymentRecord[]; error?: string }> {
  if (!token) return { payments: [] };
  const res = await serverApiFetch<unknown[]>("/api/payments?limit=50", { token });
  if (!res.ok) return { payments: [], error: res.error };
  const payments = Array.isArray(res.data)
    ? res.data.map(normalizePayment).filter((p): p is PaymentRecord => p !== null)
    : [];
  return { payments };
}

export async function verifyStripeSessionServer(
  sessionId: string,
  token: string | null
): Promise<{
  ok: boolean;
  booking: Booking | null;
  payment: PaymentRecord | null;
  error?: string;
}> {
  const res = await serverApiFetch<unknown>("/api/payments/verify-session", {
    method: "POST",
    token,
    body: { sessionId },
  });
  if (!res.ok) {
    return { ok: false, booking: null, payment: null, error: res.error };
  }
  const raw = (res.raw && typeof res.raw === "object"
    ? (res.raw as Record<string, unknown>)
    : {}) as Record<string, unknown>;
  const nested =
    raw.data && typeof raw.data === "object" && !Array.isArray(raw.data)
      ? (raw.data as Record<string, unknown>)
      : raw;

  const booking = normalizeBooking(nested.booking ?? raw.booking);
  const payment = normalizePayment(nested.payment ?? raw.payment);
  return { ok: true, booking, payment };
}

export async function fetchOwnerEquipmentServer(
  token: string | null,
  query: { search?: string; status?: string; page?: number; limit?: number } = {}
): Promise<{
  items: Equipment[];
  pagination: PaginationMeta;
  error?: string;
}> {
  const limit = query.limit ?? 50;
  const page = query.page ?? 1;
  if (!token) {
    return {
      items: [],
      pagination: normalizePagination(null, 0, page, limit),
    };
  }
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.status && query.status !== "All") params.set("status", query.status);
  params.set("page", String(page));
  params.set("limit", String(limit));

  const res = await serverApiFetch<unknown[]>(
    `/api/equipment/owner/my?${params.toString()}`,
    { token }
  );
  if (!res.ok) {
    return {
      items: [],
      pagination: normalizePagination(null, 0, page, limit),
      error: res.error,
    };
  }
  const items = Array.isArray(res.data)
    ? res.data.map(normalizeEquipment).filter((e): e is Equipment => e !== null)
    : [];
  const pagination = normalizePagination(
    (res.raw as Record<string, unknown> | null)?.pagination ?? res.pagination,
    items.length,
    page,
    limit
  );
  return { items, pagination };
}

export async function fetchOwnerBookingsServer(
  token: string | null,
  query: { search?: string; status?: string; page?: number; limit?: number } = {}
): Promise<{
  bookings: Booking[];
  pagination: PaginationMeta;
  error?: string;
}> {
  const limit = query.limit ?? 50;
  const page = query.page ?? 1;
  if (!token) {
    return {
      bookings: [],
      pagination: normalizePagination(null, 0, page, limit),
    };
  }
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.status && query.status !== "All") params.set("status", query.status);
  params.set("page", String(page));
  params.set("limit", String(limit));

  const res = await serverApiFetch<unknown[]>(
    `/api/bookings/owner?${params.toString()}`,
    { token }
  );
  if (!res.ok) {
    return {
      bookings: [],
      pagination: normalizePagination(null, 0, page, limit),
      error: res.error,
    };
  }
  const bookings = Array.isArray(res.data)
    ? res.data.map(normalizeBooking).filter((b): b is Booking => b !== null)
    : [];
  const pagination = normalizePagination(
    (res.raw as Record<string, unknown> | null)?.pagination ?? res.pagination,
    bookings.length,
    page,
    limit
  );
  return { bookings, pagination };
}

export async function fetchOwnerAnalyticsServer(
  token: string | null
): Promise<{ analytics: OwnerAnalytics | null; error?: string }> {
  if (!token) return { analytics: null };
  const res = await serverApiFetch<unknown>("/api/analytics/owner", { token });
  if (!res.ok) return { analytics: null, error: res.error };
  return { analytics: normalizeOwnerAnalytics(res.data ?? res.raw) };
}

export async function fetchAdminAnalyticsServer(
  token: string | null
): Promise<{ analytics: AdminAnalytics | null; error?: string }> {
  if (!token) return { analytics: null };
  const res = await serverApiFetch<unknown>("/api/analytics/admin", { token });
  if (!res.ok) return { analytics: null, error: res.error };
  return { analytics: normalizeAdminAnalytics(res.data ?? res.raw) };
}

export async function fetchAdminUsersServer(
  token: string | null,
  query: { search?: string; role?: string; page?: number; limit?: number } = {}
): Promise<{
  users: UserProfile[];
  pagination: PaginationMeta;
  error?: string;
}> {
  const limit = query.limit ?? 50;
  const page = query.page ?? 1;
  if (!token) {
    return {
      users: [],
      pagination: normalizePagination(null, 0, page, limit),
    };
  }
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.role && query.role !== "All") params.set("role", query.role);
  params.set("page", String(page));
  params.set("limit", String(limit));

  const res = await serverApiFetch<unknown[]>(
    `/api/admin/users?${params.toString()}`,
    { token }
  );
  if (!res.ok) {
    return {
      users: [],
      pagination: normalizePagination(null, 0, page, limit),
      error: res.error,
    };
  }
  const users = Array.isArray(res.data)
    ? res.data.map(normalizeUser).filter((u): u is UserProfile => u !== null)
    : [];
  const pagination = normalizePagination(
    (res.raw as Record<string, unknown> | null)?.pagination ?? res.pagination,
    users.length,
    page,
    limit
  );
  return { users, pagination };
}

export async function fetchAdminEquipmentServer(
  token: string | null,
  query: { search?: string; status?: string; page?: number; limit?: number } = {}
): Promise<{
  items: Equipment[];
  pagination: PaginationMeta;
  error?: string;
}> {
  const limit = query.limit ?? 50;
  const page = query.page ?? 1;
  if (!token) {
    return {
      items: [],
      pagination: normalizePagination(null, 0, page, limit),
    };
  }
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.status && query.status !== "All") params.set("status", query.status);
  params.set("page", String(page));
  params.set("limit", String(limit));

  const res = await serverApiFetch<unknown[]>(
    `/api/admin/equipment?${params.toString()}`,
    { token }
  );
  if (!res.ok) {
    return {
      items: [],
      pagination: normalizePagination(null, 0, page, limit),
      error: res.error,
    };
  }
  const items = Array.isArray(res.data)
    ? res.data.map(normalizeEquipment).filter((e): e is Equipment => e !== null)
    : [];
  const pagination = normalizePagination(
    (res.raw as Record<string, unknown> | null)?.pagination ?? res.pagination,
    items.length,
    page,
    limit
  );
  return { items, pagination };
}

export async function fetchAdminRentalsServer(
  token: string | null,
  query: { search?: string; status?: string; page?: number; limit?: number } = {}
): Promise<{
  bookings: Booking[];
  pagination: PaginationMeta;
  error?: string;
}> {
  const limit = query.limit ?? 50;
  const page = query.page ?? 1;
  if (!token) {
    return {
      bookings: [],
      pagination: normalizePagination(null, 0, page, limit),
    };
  }
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.status && query.status !== "All") params.set("status", query.status);
  params.set("page", String(page));
  params.set("limit", String(limit));

  const res = await serverApiFetch<unknown[]>(
    `/api/admin/rentals?${params.toString()}`,
    { token }
  );
  if (!res.ok) {
    return {
      bookings: [],
      pagination: normalizePagination(null, 0, page, limit),
      error: res.error,
    };
  }
  const bookings = Array.isArray(res.data)
    ? res.data.map(normalizeBooking).filter((b): b is Booking => b !== null)
    : [];
  const pagination = normalizePagination(
    (res.raw as Record<string, unknown> | null)?.pagination ?? res.pagination,
    bookings.length,
    page,
    limit
  );
  return { bookings, pagination };
}
