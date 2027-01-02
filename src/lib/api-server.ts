import "server-only";

import { getApiBaseUrl, type ApiResult, type PaginationMeta } from "@/lib/api-config";
import {
  extractErrorMessage,
  normalizeCategoryMeta,
  normalizeEquipment,
  normalizePagination,
  normalizeReview,
} from "@/lib/api-normalizers";
import type { CategoryMeta, Equipment, Review } from "@/types";

export interface ServerFetchOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  token?: string | null;
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export async function serverApiFetch<T = unknown>(
  path: string,
  options: ServerFetchOptions = {}
): Promise<ApiResult<T> & { setCookieHeaders: string[] }> {
  const baseUrl = getApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers ?? {}),
  };

  if (options.body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
    const existingCookie = headers.Cookie ? `${headers.Cookie}; ` : "";
    headers.Cookie = `${existingCookie}rentora_token=${options.token}`;
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 15000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      signal: controller.signal,
    });

    const setCookieHeaders =
      typeof res.headers.getSetCookie === "function"
        ? res.headers.getSetCookie()
        : res.headers.get("set-cookie")
        ? [res.headers.get("set-cookie") as string]
        : [];

    let json: unknown = null;
    const text = await res.text();
    if (text.trim()) {
      try {
        json = JSON.parse(text);
      } catch {
        json = { message: text };
      }
    }

    const record =
      json && typeof json === "object" && !Array.isArray(json)
        ? (json as Record<string, unknown>)
        : null;

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: extractErrorMessage(json, `API request failed (${res.status}).`),
        raw: json,
        setCookieHeaders,
      };
    }

    const extractedData = (
      record && "data" in record ? record.data : json
    ) as T;

    const pagination =
      record && "pagination" in record
        ? normalizePagination(
            record.pagination,
            Array.isArray(extractedData) ? extractedData.length : 0
          )
        : undefined;

    return {
      ok: true,
      status: res.status,
      data: extractedData,
      pagination,
      raw: json,
      setCookieHeaders,
    };
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "Backend API request timed out."
        : "Could not reach the Rentora backend API.";
    return {
      ok: false,
      status: 503,
      data: null,
      error: message,
      setCookieHeaders: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchFeaturedEquipment(): Promise<Equipment[]> {
  const res = await serverApiFetch<unknown[]>("/api/equipment/featured");
  if (!res.ok || !Array.isArray(res.data)) return [];
  return res.data
    .map(normalizeEquipment)
    .filter((item): item is Equipment => item !== null)
    .slice(0, 6);
}

export async function fetchCategories(): Promise<CategoryMeta[]> {
  const res = await serverApiFetch<unknown[]>("/api/equipment/categories");
  if (!res.ok || !Array.isArray(res.data)) return [];
  return res.data
    .map(normalizeCategoryMeta)
    .filter((item): item is CategoryMeta => item !== null);
}

export async function fetchReviews(): Promise<Review[]> {
  const res = await serverApiFetch<unknown[]>("/api/reviews");
  if (!res.ok || !Array.isArray(res.data)) return [];
  return res.data
    .map(normalizeReview)
    .filter((item): item is Review => item !== null);
}

export interface EquipmentQueryParams {
  search?: string;
  category?: string;
  location?: string;
  rentalType?: string;
  availability?: string;
  condition?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function fetchEquipmentList(
  query: EquipmentQueryParams = {}
): Promise<{
  items: Equipment[];
  pagination: PaginationMeta;
  error?: string;
}> {
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.category?.trim()) params.set("category", query.category.trim());
  if (query.location?.trim()) params.set("location", query.location.trim());
  if (query.rentalType?.trim()) params.set("rentalType", query.rentalType.trim());
  if (query.availability?.trim()) {
    params.set("availability", query.availability.trim());
  }
  if (query.condition?.trim()) params.set("condition", query.condition.trim());
  if (query.minPrice?.trim()) params.set("minPrice", query.minPrice.trim());
  if (query.maxPrice?.trim()) params.set("maxPrice", query.maxPrice.trim());
  if (query.sort?.trim()) params.set("sort", query.sort.trim());
  params.set("page", String(query.page && query.page > 0 ? query.page : 1));
  params.set("limit", String(query.limit && query.limit > 0 ? query.limit : 6));

  const qs = params.toString();
  const res = await serverApiFetch<unknown[]>(`/api/equipment?${qs}`);

  if (!res.ok) {
    return {
      items: [],
      pagination: normalizePagination(null, 0, query.page ?? 1, query.limit ?? 6),
      error: res.error,
    };
  }

  const items = Array.isArray(res.data)
    ? res.data
        .map(normalizeEquipment)
        .filter((item): item is Equipment => item !== null)
    : [];

  const pagination = normalizePagination(
    (res.raw as Record<string, unknown> | null)?.pagination ?? res.pagination,
    items.length,
    query.page ?? 1,
    query.limit ?? 6
  );

  return { items, pagination };
}
