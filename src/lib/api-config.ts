import type { UserRole } from "@/types";

export const RENTORA_JWT_COOKIE = "rentora_jwt";

export function getApiBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SERVER_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://rentora-tools-api.vercel.app";
  return raw.replace(/\/+$/, "");
}

export function normalizeUserRole(role: unknown): UserRole {
  if (role === "admin" || role === "owner" || role === "customer") {
    return role;
  }
  if (typeof role === "string") {
    const lower = role.trim().toLowerCase();
    if (lower === "admin") return "admin";
    if (lower === "owner") return "owner";
    if (lower === "renter" || lower === "customer") return "customer";
  }
  return "customer";
}

export function getDashboardPathForRole(role: UserRole): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "owner") return "/dashboard/owner";
  return "/dashboard/customer";
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  pagination?: PaginationMeta;
  raw?: unknown;
}
