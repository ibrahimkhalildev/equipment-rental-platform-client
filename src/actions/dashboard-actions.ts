"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { RENTORA_JWT_COOKIE } from "@/lib/api-config";
import { normalizeEquipment, normalizeUser } from "@/lib/api-normalizers";
import { serverApiFetch } from "@/lib/api-server";
import { getServerAuthContext } from "@/lib/server-auth";
import type {
  BookingStatus,
  Equipment,
  EquipmentCategory,
  EquipmentStatus,
  RentalType,
  UserProfile,
  UserRole,
} from "@/types";

async function resolveActionToken(): Promise<{
  token: string | null;
  error?: string;
}> {
  const ctx = await getServerAuthContext();
  if (!ctx.authenticated || !ctx.user) {
    return { token: null, error: "Please sign in to perform this action." };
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
      // Ignore if cookies cannot be mutated
    }
  }

  return { token: ctx.token };
}

export async function updateProfileAction(patch: {
  name?: string;
  photo?: string;
  phone?: string;
  address?: string;
}): Promise<{ ok: boolean; profile?: UserProfile; error?: string }> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>("/api/users/profile", {
    method: "PATCH",
    token,
    body: {
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.photo !== undefined ? { photo: patch.photo, image: patch.photo } : {}),
      ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
      ...(patch.address !== undefined ? { address: patch.address } : {}),
    },
  });

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to update profile." };
  }

  revalidatePath("/dashboard/customer/profile");
  revalidatePath("/dashboard/owner/profile");
  revalidatePath("/dashboard/admin/profile");
  revalidatePath("/dashboard/customer");
  revalidatePath("/dashboard/owner");
  revalidatePath("/dashboard/admin");

  const profile = normalizeUser(res.data) ?? undefined;
  return { ok: true, profile };
}

export interface CreateEquipmentActionInput {
  name: string;
  description: string;
  category: EquipmentCategory;
  location: string;
  rentalPrice: number;
  rentalType: RentalType;
  availableQuantity: number;
  condition: Equipment["condition"];
  brand: string;
  model: string;
  image: string;
  rentalTerms: string[];
}

export async function createEquipmentAction(
  input: CreateEquipmentActionInput
): Promise<{ ok: boolean; equipment?: Equipment; error?: string }> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>("/api/equipment", {
    method: "POST",
    token,
    body: input,
  });

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to create equipment listing." };
  }

  revalidatePath("/dashboard/owner/my-equipment");
  revalidatePath("/dashboard/owner");
  revalidatePath("/dashboard/admin/equipment");
  revalidatePath("/dashboard/admin");

  return { ok: true, equipment: normalizeEquipment(res.data) ?? undefined };
}

export async function updateEquipmentAction(
  id: string,
  patch: Partial<{
    name: string;
    description: string;
    category: EquipmentCategory;
    location: string;
    rentalPrice: number;
    rentalType: RentalType;
    weeklyPrice: number;
    monthlyPrice: number;
    availableQuantity: number;
    totalQuantity: number;
    condition: Equipment["condition"];
    brand: string;
    model: string;
    image: string;
    rentalTerms: string[];
    status: EquipmentStatus;
    availability: Equipment["availability"];
  }>
): Promise<{ ok: boolean; equipment?: Equipment; error?: string }> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>(
    `/api/equipment/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      token,
      body: patch,
    }
  );

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to update equipment." };
  }

  revalidatePath("/dashboard/owner/my-equipment");
  revalidatePath("/dashboard/owner");
  revalidatePath("/dashboard/admin/equipment");
  revalidatePath("/dashboard/admin");
  revalidatePath(`/equipment/${id}`);
  revalidatePath("/equipment");
  revalidatePath("/");

  return { ok: true, equipment: normalizeEquipment(res.data) ?? undefined };
}

export async function deleteEquipmentAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>(
    `/api/equipment/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      token,
    }
  );

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to delete equipment." };
  }

  revalidatePath("/dashboard/owner/my-equipment");
  revalidatePath("/dashboard/owner");
  revalidatePath("/dashboard/admin/equipment");
  revalidatePath("/dashboard/admin");
  revalidatePath("/equipment");
  revalidatePath("/");

  return { ok: true };
}

export async function moderateEquipmentAction(
  id: string,
  status: EquipmentStatus
): Promise<{ ok: boolean; error?: string }> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>(
    `/api/admin/equipment/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      token,
      body: { status },
    }
  );

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to update equipment status." };
  }

  revalidatePath("/dashboard/admin/equipment");
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/owner/my-equipment");
  revalidatePath(`/equipment/${id}`);
  revalidatePath("/equipment");
  revalidatePath("/");

  return { ok: true };
}

export async function updateBookingStatusAction(
  bookingId: string,
  bookingStatus: BookingStatus
): Promise<{ ok: boolean; error?: string }> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>(
    `/api/bookings/${encodeURIComponent(bookingId)}/status`,
    {
      method: "PATCH",
      token,
      body: { bookingStatus, status: bookingStatus },
    }
  );

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to update booking status." };
  }

  revalidatePath("/dashboard/owner/rentals");
  revalidatePath("/dashboard/owner");
  revalidatePath("/dashboard/admin/rentals");
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/customer");

  return { ok: true };
}

export async function updateUserRoleAction(
  userId: string,
  role: UserRole
): Promise<{ ok: boolean; error?: string }> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>(
    `/api/admin/users/${encodeURIComponent(userId)}/role`,
    {
      method: "PATCH",
      token,
      body: { role },
    }
  );

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to update user role." };
  }

  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard/admin");

  return { ok: true };
}

export async function deleteUserAction(
  userId: string
): Promise<{ ok: boolean; error?: string }> {
  const { token, error } = await resolveActionToken();
  if (!token) return { ok: false, error };

  const res = await serverApiFetch<unknown>(
    `/api/admin/users/${encodeURIComponent(userId)}`,
    {
      method: "DELETE",
      token,
    }
  );

  if (!res.ok) {
    return { ok: false, error: res.error ?? "Failed to remove user." };
  }

  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard/admin");

  return { ok: true };
}
