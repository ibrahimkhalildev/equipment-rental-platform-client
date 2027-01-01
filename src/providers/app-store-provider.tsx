"use client";

import * as React from "react";
import { authClient } from "@/lib/auth-client";
import {
  SEED_BOOKINGS,
  SEED_EQUIPMENT,
  SEED_PAYMENTS,
  SEED_USERS,
} from "@/data/mock-data";
import type {
  Booking,
  BookingStatus,
  Equipment,
  EquipmentStatus,
  PaymentRecord,
  UserProfile,
  UserRole,
} from "@/types";

const SESSION_KEY = "rentora_session_v1";
const FAVORITES_KEY = "rentora_favorites_v1";
const BOOKINGS_KEY = "rentora_bookings_v1";
const PAYMENTS_KEY = "rentora_payments_v1";
const EQUIPMENT_KEY = "rentora_equipment_v1";
const USERS_KEY = "rentora_users_v1";
const DEFAULT_FAVORITES = ["eq-excavator-20t", "eq-cinema-camera-kit"];

const storeListeners = new Set<() => void>();
function emitStoreChange() {
  storeListeners.forEach((listener) => listener());
}
function subscribeStorage(callback: () => void) {
  storeListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (
      e.key === SESSION_KEY ||
      e.key === FAVORITES_KEY ||
      e.key === BOOKINGS_KEY ||
      e.key === PAYMENTS_KEY ||
      e.key === EQUIPMENT_KEY ||
      e.key === USERS_KEY
    ) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    storeListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

let cachedSessionRaw: string | null = "__uninitialized__";
let cachedSessionValue: UserProfile | null = null;

function getSessionSnapshot(): UserProfile | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (raw === cachedSessionRaw) return cachedSessionValue;
    cachedSessionRaw = raw;
    if (!raw) {
      cachedSessionValue = null;
      return null;
    }
    const parsed = JSON.parse(raw) as UserProfile;
    cachedSessionValue =
      parsed?.id && parsed?.email && parsed?.role ? parsed : null;
    return cachedSessionValue;
  } catch {
    return null;
  }
}

let cachedFavsRaw: string | null = "__uninitialized__";
let cachedFavsValue: string[] = DEFAULT_FAVORITES;

function getFavoritesSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (raw === cachedFavsRaw) return cachedFavsValue;
    cachedFavsRaw = raw;
    if (!raw) {
      cachedFavsValue = DEFAULT_FAVORITES;
      return cachedFavsValue;
    }
    const parsed = JSON.parse(raw) as string[];
    cachedFavsValue = Array.isArray(parsed) ? parsed : DEFAULT_FAVORITES;
    return cachedFavsValue;
  } catch {
    return DEFAULT_FAVORITES;
  }
}

let cachedBookingsRaw: string | null = "__uninitialized__";
let cachedBookingsValue: Booking[] = SEED_BOOKINGS;

function getBookingsSnapshot(): Booking[] {
  try {
    const raw = window.localStorage.getItem(BOOKINGS_KEY);
    if (raw === cachedBookingsRaw) return cachedBookingsValue;
    cachedBookingsRaw = raw;
    if (!raw) {
      cachedBookingsValue = SEED_BOOKINGS;
      return cachedBookingsValue;
    }
    const parsed = JSON.parse(raw) as Booking[];
    cachedBookingsValue = Array.isArray(parsed) ? parsed : SEED_BOOKINGS;
    return cachedBookingsValue;
  } catch {
    return SEED_BOOKINGS;
  }
}

let cachedPaymentsRaw: string | null = "__uninitialized__";
let cachedPaymentsValue: PaymentRecord[] = SEED_PAYMENTS;

function getPaymentsSnapshot(): PaymentRecord[] {
  try {
    const raw = window.localStorage.getItem(PAYMENTS_KEY);
    if (raw === cachedPaymentsRaw) return cachedPaymentsValue;
    cachedPaymentsRaw = raw;
    if (!raw) {
      cachedPaymentsValue = SEED_PAYMENTS;
      return cachedPaymentsValue;
    }
    const parsed = JSON.parse(raw) as PaymentRecord[];
    cachedPaymentsValue = Array.isArray(parsed) ? parsed : SEED_PAYMENTS;
    return cachedPaymentsValue;
  } catch {
    return SEED_PAYMENTS;
  }
}

function saveBookingsStorage(next: Booking[]) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(BOOKINGS_KEY, serialized);
    cachedBookingsRaw = serialized;
    cachedBookingsValue = next;
  } catch {
    cachedBookingsValue = next;
  }
  emitStoreChange();
}

function savePaymentsStorage(next: PaymentRecord[]) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(PAYMENTS_KEY, serialized);
    cachedPaymentsRaw = serialized;
    cachedPaymentsValue = next;
  } catch {
    cachedPaymentsValue = next;
  }
  emitStoreChange();
}

let cachedEquipmentRaw: string | null = "__uninitialized__";
let cachedEquipmentValue: Equipment[] = SEED_EQUIPMENT;

function getEquipmentSnapshot(): Equipment[] {
  try {
    const raw = window.localStorage.getItem(EQUIPMENT_KEY);
    if (raw === cachedEquipmentRaw) return cachedEquipmentValue;
    cachedEquipmentRaw = raw;
    if (!raw) {
      cachedEquipmentValue = SEED_EQUIPMENT;
      return cachedEquipmentValue;
    }
    const parsed = JSON.parse(raw) as Equipment[];
    cachedEquipmentValue = Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_EQUIPMENT;
    return cachedEquipmentValue;
  } catch {
    return SEED_EQUIPMENT;
  }
}

function saveEquipmentStorage(next: Equipment[]) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(EQUIPMENT_KEY, serialized);
    cachedEquipmentRaw = serialized;
    cachedEquipmentValue = next;
  } catch {
    cachedEquipmentValue = next;
  }
  emitStoreChange();
}

let cachedUsersRaw: string | null = "__uninitialized__";
let cachedUsersValue: UserProfile[] = SEED_USERS;

function getUsersSnapshot(): UserProfile[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (raw === cachedUsersRaw) return cachedUsersValue;
    cachedUsersRaw = raw;
    if (!raw) {
      cachedUsersValue = SEED_USERS;
      return cachedUsersValue;
    }
    const parsed = JSON.parse(raw) as UserProfile[];
    cachedUsersValue = Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_USERS;
    return cachedUsersValue;
  } catch {
    return SEED_USERS;
  }
}

function saveUsersStorage(next: UserProfile[]) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(USERS_KEY, serialized);
    cachedUsersRaw = serialized;
    cachedUsersValue = next;
  } catch {
    cachedUsersValue = next;
  }
  emitStoreChange();
}

const emptySubscribe = () => () => {};

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput {
  name: string;
  email: string;
  photo: string;
  password: string;
}

interface NewEquipmentInput {
  name: string;
  description: string;
  category: Equipment["category"];
  location: string;
  rentalPrice: number;
  rentalType: Equipment["rentalType"];
  availableQuantity: number;
  condition: Equipment["condition"];
  brand: string;
  model: string;
  image: string;
  rentalTerms: string[];
}

interface NewBookingInput {
  equipmentId: string;
  rentalStartDate: string;
  rentalEndDate: string;
  requiredQuantity: number;
  contactNumber: string;
  deliveryAddress: string;
  additionalNotes?: string;
  totalAmount: number;
}

const DEMO_EMAILS = new Set([
  "nadia.rahman@rentora.io",
  "tariq@apexfleet.com",
  "admin@rentora.com",
]);

function normalizeUserRole(role: unknown): UserRole {
  if (role === "admin" || role === "owner" || role === "customer") {
    return role;
  }
  return "customer";
}

function appendQueryParam(path: string, key: string, value: string): string {
  const safePath = path.startsWith("/") ? path : "/";
  const separator = safePath.includes("?") ? "&" : "?";
  return `${safePath}${separator}${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
}

function formatAuthError(
  error: { status?: number; message?: string } | null | undefined,
  fallback: string
): string {
  if (error?.message && error.message.trim().length > 0) {
    return error.message;
  }
  if (typeof error?.status === "number" && error.status >= 500) {
    return "Authentication server error (500). Please check MongoDB connection and deployment environment variables.";
  }
  return fallback;
}

interface AppStoreContextValue {
  user: UserProfile | null;
  isHydrated: boolean;
  isAuthenticated: boolean;
  users: UserProfile[];
  equipment: Equipment[];
  bookings: Booking[];
  payments: PaymentRecord[];
  favoriteIds: string[];
  login: (input: LoginInput) => Promise<{ ok: boolean; error?: string; user?: UserProfile }>;
  register: (input: RegisterInput) => Promise<{ ok: boolean; error?: string; user?: UserProfile }>;
  loginWithGoogle: (
    callbackURL?: string
  ) => Promise<{ ok: boolean; error?: string; redirected?: boolean; user?: UserProfile }>;
  logout: () => Promise<void>;
  switchPreviewRole: (role: UserRole | "guest") => void;
  updateProfile: (patch: Partial<Pick<UserProfile, "name" | "photo" | "phone" | "address">>) => void;
  toggleFavorite: (equipmentId: string) => boolean;
  isFavorite: (equipmentId: string) => boolean;
  createBooking: (input: NewBookingInput) => Booking | null;
  recordVerifiedPayment: (booking: Booking, payment: PaymentRecord) => void;
  addEquipment: (input: NewEquipmentInput) => Equipment | null;
  updateEquipment: (id: string, patch: Partial<Equipment>) => void;
  deleteEquipment: (id: string) => void;
  moderateEquipment: (id: string, status: EquipmentStatus) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
  deleteUser: (userId: string) => void;
  updateBookingStatus: (bookingId: string, bookingStatus: BookingStatus) => void;
}

const AppStoreContext = React.createContext<AppStoreContextValue | null>(null);

export function getDashboardPathForRole(role: UserRole): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "owner") return "/dashboard/owner";
  return "/dashboard/customer";
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const isClientHydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const users = React.useSyncExternalStore(
    subscribeStorage,
    getUsersSnapshot,
    () => SEED_USERS
  );
  const previewUser = React.useSyncExternalStore(
    subscribeStorage,
    getSessionSnapshot,
    () => null
  );
  const favoriteIds = React.useSyncExternalStore(
    subscribeStorage,
    getFavoritesSnapshot,
    () => DEFAULT_FAVORITES
  );
  const equipment = React.useSyncExternalStore(
    subscribeStorage,
    getEquipmentSnapshot,
    () => SEED_EQUIPMENT
  );
  const bookings = React.useSyncExternalStore(
    subscribeStorage,
    getBookingsSnapshot,
    () => SEED_BOOKINGS
  );
  const payments = React.useSyncExternalStore(
    subscribeStorage,
    getPaymentsSnapshot,
    () => SEED_PAYMENTS
  );

  const {
    data: authSession,
    isPending: isAuthSessionPending,
    refetch: refetchAuthSession,
  } = authClient.useSession();

  const authUser = React.useMemo<UserProfile | null>(() => {
    const raw = authSession?.user;
    if (!raw) return null;
    const extended = raw as typeof raw & {
      role?: unknown;
      phone?: unknown;
      address?: unknown;
    };
    const createdAtValue = raw.createdAt
      ? new Date(raw.createdAt).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    return {
      id: raw.id,
      name: raw.name || raw.email.split("@")[0],
      email: raw.email,
      role: normalizeUserRole(extended.role),
      photo: raw.image || "/images/brand/rentora-mark.png",
      phone: typeof extended.phone === "string" ? extended.phone : "",
      address: typeof extended.address === "string" ? extended.address : "",
      createdAt: createdAtValue,
      verified: Boolean(raw.emailVerified),
    };
  }, [authSession]);

  const user = authUser ?? previewUser;
  const isHydrated = isClientHydrated && !isAuthSessionPending;

  const persistUser = React.useCallback((nextUser: UserProfile | null) => {
    try {
      if (nextUser) {
        const serialized = JSON.stringify(nextUser);
        window.localStorage.setItem(SESSION_KEY, serialized);
        cachedSessionRaw = serialized;
        cachedSessionValue = nextUser;
      } else {
        window.localStorage.removeItem(SESSION_KEY);
        cachedSessionRaw = null;
        cachedSessionValue = null;
      }
    } catch {
      cachedSessionValue = nextUser;
    }
    emitStoreChange();
  }, []);

  const login = React.useCallback(
    async ({ email, password }: LoginInput) => {
      if (!email.trim() || !password.trim()) {
        return { ok: false, error: "Please enter both email and password." };
      }
      const normalized = email.trim().toLowerCase();

      try {
        const res = await authClient.signIn.email({
          email: normalized,
          password,
        });

        if (!res.error && res.data?.user) {
          persistUser(null);
          await refetchAuthSession();
          const signedIn = res.data.user as typeof res.data.user & {
            role?: unknown;
            phone?: unknown;
            address?: unknown;
          };
          const mapped: UserProfile = {
            id: signedIn.id,
            name: signedIn.name || normalized.split("@")[0],
            email: signedIn.email,
            role: normalizeUserRole(signedIn.role),
            photo: signedIn.image || "/images/brand/rentora-mark.png",
            phone: typeof signedIn.phone === "string" ? signedIn.phone : "",
            address: typeof signedIn.address === "string" ? signedIn.address : "",
            createdAt: signedIn.createdAt
              ? new Date(signedIn.createdAt).toISOString().slice(0, 10)
              : new Date().toISOString().slice(0, 10),
            verified: Boolean(signedIn.emailVerified),
          };
          return { ok: true, user: mapped };
        }

        // Preserve Quick Demo preview accounts if not seeded in MongoDB
        if (DEMO_EMAILS.has(normalized) && password === "Password123") {
          const matched = users.find((u) => u.email.toLowerCase() === normalized);
          if (matched) {
            persistUser(matched);
            return { ok: true, user: matched };
          }
        }

        return {
          ok: false,
          error: formatAuthError(res.error, "Invalid email or password."),
        };
      } catch {
        if (DEMO_EMAILS.has(normalized) && password === "Password123") {
          const matched = users.find((u) => u.email.toLowerCase() === normalized);
          if (matched) {
            persistUser(matched);
            return { ok: true, user: matched };
          }
        }
        return {
          ok: false,
          error: "Could not connect to the authentication server. Please try again.",
        };
      }
    },
    [users, persistUser, refetchAuthSession]
  );

  const register = React.useCallback(
    async ({ name, email, photo, password }: RegisterInput) => {
      if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
        return {
          ok: false,
          error:
            "Password must be at least 6 characters and include both an uppercase and lowercase letter.",
        };
      }
      const normalized = email.trim().toLowerCase();

      try {
        const res = await authClient.signUp.email({
          name: name.trim(),
          email: normalized,
          password,
          image: photo.trim() || undefined,
        });

        if (res.error || !res.data?.user) {
          return {
            ok: false,
            error: formatAuthError(
              res.error,
              "Could not create your account. This email may already be registered."
            ),
          };
        }

        persistUser(null);
        await refetchAuthSession();

        const createdRaw = res.data.user as typeof res.data.user & {
          role?: unknown;
        };
        const created: UserProfile = {
          id: createdRaw.id,
          name: createdRaw.name || name.trim(),
          email: createdRaw.email,
          role: normalizeUserRole(createdRaw.role),
          photo: createdRaw.image || photo.trim() || "/images/brand/rentora-mark.png",
          phone: "",
          address: "",
          createdAt: createdRaw.createdAt
            ? new Date(createdRaw.createdAt).toISOString().slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          verified: Boolean(createdRaw.emailVerified),
        };
        const currentUsers = getUsersSnapshot();
        if (
          !currentUsers.some(
            (u) => u.email.toLowerCase() === created.email.toLowerCase()
          )
        ) {
          saveUsersStorage([created, ...currentUsers]);
        }
        return { ok: true, user: created };
      } catch {
        return {
          ok: false,
          error: "Could not reach the authentication server. Please try again.",
        };
      }
    },
    [persistUser, refetchAuthSession]
  );

  const loginWithGoogle = React.useCallback(async (callbackURL?: string) => {
    const targetPath = callbackURL && callbackURL.startsWith("/") ? callbackURL : "/";
    const callbackWithToast = appendQueryParam(targetPath, "auth", "google-success");

    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackWithToast,
        errorCallbackURL: "/login?error=google-auth-failed",
      });

      if (res.error) {
        return {
          ok: false,
          error: formatAuthError(
            res.error,
            "Could not start Google sign-in. Check your Google OAuth configuration."
          ),
        };
      }

      return { ok: true, redirected: true };
    } catch {
      return {
        ok: false,
        error: "Could not reach Google sign-in. Please try again.",
      };
    }
  }, []);

  const logout = React.useCallback(async () => {
    persistUser(null);
    try {
      await authClient.signOut();
      await refetchAuthSession();
    } catch {
      // Local preview state is already cleared
    }
  }, [persistUser, refetchAuthSession]);

  const switchPreviewRole = React.useCallback(
    (role: UserRole | "guest") => {
      if (role === "guest") {
        void logout();
        return;
      }
      const target =
        users.find((u) => u.role === role) ??
        SEED_USERS.find((u) => u.role === role) ??
        SEED_USERS[0];
      persistUser(target);
    },
    [users, persistUser, logout]
  );

  const updateProfile = React.useCallback(
    (patch: Partial<Pick<UserProfile, "name" | "photo" | "phone" | "address">>) => {
      if (!user) return;
      const updated: UserProfile = { ...user, ...patch };
      if (authUser) {
        void authClient
          .updateUser({
            ...(patch.name !== undefined ? { name: patch.name } : {}),
            ...(patch.photo !== undefined ? { image: patch.photo } : {}),
            ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
            ...(patch.address !== undefined ? { address: patch.address } : {}),
          })
          .then(() => refetchAuthSession())
          .catch(() => undefined);
      } else {
        persistUser(updated);
      }
      saveUsersStorage(
        getUsersSnapshot().map((u) => (u.id === updated.id ? updated : u))
      );
    },
    [user, authUser, persistUser, refetchAuthSession]
  );

  const setFavoritesList = React.useCallback((next: string[]) => {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(FAVORITES_KEY, serialized);
      cachedFavsRaw = serialized;
      cachedFavsValue = next;
    } catch {
      cachedFavsValue = next;
    }
    emitStoreChange();
  }, []);

  React.useEffect(() => {
    if (!authUser) return;
    let cancelled = false;
    void fetch("/api/favorites", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { favoriteIds?: string[]; authenticated?: boolean } | null) => {
        if (cancelled || !data?.authenticated || !Array.isArray(data.favoriteIds)) {
          return;
        }
        setFavoritesList(data.favoriteIds);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [authUser, setFavoritesList]);

  const toggleFavorite = React.useCallback(
    (equipmentId: string) => {
      const current = getFavoritesSnapshot();
      const exists = current.includes(equipmentId);
      const next = exists
        ? current.filter((id) => id !== equipmentId)
        : [...current, equipmentId];
      setFavoritesList(next);

      if (authUser) {
        void fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ equipmentId }),
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { favoriteIds?: string[] } | null) => {
            if (data && Array.isArray(data.favoriteIds)) {
              setFavoritesList(data.favoriteIds);
            }
          })
          .catch(() => undefined);
      }

      return !exists;
    },
    [authUser, setFavoritesList]
  );

  const isFavorite = React.useCallback(
    (equipmentId: string) => favoriteIds.includes(equipmentId),
    [favoriteIds]
  );

  const recordVerifiedPayment = React.useCallback(
    (booking: Booking, payment: PaymentRecord) => {
      const currentBookings = getBookingsSnapshot();
      const nextBookings = currentBookings.some(
        (bk) => bk.id === booking.id || bk.bookingRef === booking.bookingRef
      )
        ? currentBookings.map((bk) =>
            bk.id === booking.id || bk.bookingRef === booking.bookingRef
              ? booking
              : bk
          )
        : [booking, ...currentBookings];
      saveBookingsStorage(nextBookings);

      const currentPayments = getPaymentsSnapshot();
      const nextPayments = currentPayments.some(
        (p) => p.transactionId === payment.transactionId
      )
        ? currentPayments
        : [payment, ...currentPayments];
      savePaymentsStorage(nextPayments);

      const nextEquip = getEquipmentSnapshot().map((eq) => {
        if (eq.id !== booking.equipmentId) return eq;
        const nextQty = Math.max(0, eq.availableQuantity - booking.requiredQuantity);
        return {
          ...eq,
          availableQuantity: nextQty,
          availability:
            nextQty === 0
              ? ("Unavailable" as const)
              : nextQty <= 2
              ? ("Limited" as const)
              : ("Available" as const),
        };
      });
      saveEquipmentStorage(nextEquip);
    },
    []
  );

  const createBooking = React.useCallback(
    (input: NewBookingInput): Booking | null => {
      if (!user) return null;
      const item = equipment.find((e) => e.id === input.equipmentId);
      if (!item || input.requiredQuantity > item.availableQuantity) return null;
      const refNum = Math.floor(4900 + Math.random() * 5000);
      const txId = `pi_3QxRentora${refNum}`;
      const newBooking: Booking = {
        id: `bk-${Date.now()}`,
        bookingRef: `RNT-${refNum}`,
        equipmentId: item.id,
        equipmentName: item.name,
        equipmentImage: item.image,
        equipmentCategory: item.category,
        customerId: user.id,
        customerName: user.name,
        customerEmail: user.email,
        customerPhone: input.contactNumber,
        ownerId: item.owner.id,
        ownerName: item.owner.name,
        ownerEmail: item.owner.email,
        rentalStartDate: input.rentalStartDate,
        rentalEndDate: input.rentalEndDate,
        bookingDate: new Date().toISOString().slice(0, 10),
        requiredQuantity: input.requiredQuantity,
        rentalType: item.rentalType,
        unitPrice: item.rentalPrice,
        totalAmount: input.totalAmount,
        deliveryAddress: input.deliveryAddress,
        additionalNotes: input.additionalNotes,
        paymentStatus: "Paid",
        bookingStatus: "Confirmed",
        transactionId: txId,
      };
      const newPayment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        transactionId: txId,
        bookingId: newBooking.id,
        bookingRef: newBooking.bookingRef,
        equipmentName: item.name,
        customerId: user.id,
        customerName: user.name,
        ownerId: item.owner.id,
        amount: input.totalAmount,
        currency: "BDT",
        status: "Paid",
        paidAt: new Date().toISOString().slice(0, 10),
        method: "Stripe Checkout •••• 4242",
      };
      saveBookingsStorage([newBooking, ...getBookingsSnapshot()]);
      savePaymentsStorage([newPayment, ...getPaymentsSnapshot()]);
      saveEquipmentStorage(
        getEquipmentSnapshot().map((eq) => {
          if (eq.id !== item.id) return eq;
          const nextQty = Math.max(0, eq.availableQuantity - input.requiredQuantity);
          return {
            ...eq,
            availableQuantity: nextQty,
            availability:
              nextQty === 0
                ? ("Unavailable" as const)
                : nextQty <= 2
                ? ("Limited" as const)
                : ("Available" as const),
          };
        })
      );
      return newBooking;
    },
    [user, equipment]
  );

  const addEquipment = React.useCallback(
    (input: NewEquipmentInput): Equipment | null => {
      if (!user) return null;
      const weekly =
        input.rentalType === "Weekly"
          ? input.rentalPrice
          : Math.round(input.rentalPrice * 6);
      const monthly =
        input.rentalType === "Monthly"
          ? input.rentalPrice
          : Math.round(input.rentalPrice * 20);
      const created: Equipment = {
        id: `eq-${Date.now()}`,
        name: input.name,
        description: input.description,
        category: input.category,
        location: input.location,
        rentalPrice: input.rentalPrice,
        rentalType: input.rentalType,
        weeklyPrice: weekly,
        monthlyPrice: monthly,
        availableQuantity: input.availableQuantity,
        totalQuantity: input.availableQuantity,
        condition: input.condition,
        brand: input.brand,
        model: input.model,
        image: input.image || "/images/equipment/excavator-20t.jpg",
        rentalTerms:
          input.rentalTerms.length > 0
            ? input.rentalTerms
            : ["Standard Rentora equipment handling and safety terms apply."],
        status: "Pending",
        availability: input.availableQuantity > 0 ? "Available" : "Unavailable",
        rating: 5.0,
        reviewCount: 0,
        featured: false,
        createdAt: new Date().toISOString().slice(0, 10),
        owner: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone || "+880 1819-665412",
          company: "Verified Fleet Owner",
          verified: true,
          rating: 4.9,
          responseTime: "Under 30 mins",
        },
      };
      saveEquipmentStorage([created, ...getEquipmentSnapshot()]);
      return created;
    },
    [user]
  );

  const updateEquipment = React.useCallback(
    (id: string, patch: Partial<Equipment>) => {
      saveEquipmentStorage(
        getEquipmentSnapshot().map((eq) =>
          eq.id === id ? { ...eq, ...patch } : eq
        )
      );
    },
    []
  );

  const deleteEquipment = React.useCallback((id: string) => {
    saveEquipmentStorage(getEquipmentSnapshot().filter((eq) => eq.id !== id));
  }, []);

  const moderateEquipment = React.useCallback(
    (id: string, status: EquipmentStatus) => {
      saveEquipmentStorage(
        getEquipmentSnapshot().map((eq) =>
          eq.id === id ? { ...eq, status } : eq
        )
      );
    },
    []
  );

  const updateUserRole = React.useCallback(
    (userId: string, role: UserRole) => {
      saveUsersStorage(
        getUsersSnapshot().map((u) => (u.id === userId ? { ...u, role } : u))
      );
      if (user?.id === userId) {
        persistUser({ ...user, role });
      }
    },
    [user, persistUser]
  );

  const deleteUser = React.useCallback((userId: string) => {
    saveUsersStorage(getUsersSnapshot().filter((u) => u.id !== userId));
  }, []);

  const updateBookingStatus = React.useCallback(
    (bookingId: string, bookingStatus: BookingStatus) => {
      const next = getBookingsSnapshot().map((bk) =>
        bk.id === bookingId ? { ...bk, bookingStatus } : bk
      );
      saveBookingsStorage(next);
    },
    []
  );

  const value: AppStoreContextValue = {
    user,
    isHydrated,
    isAuthenticated: Boolean(user),
    users,
    equipment,
    bookings,
    payments,
    favoriteIds,
    login,
    register,
    loginWithGoogle,
    logout,
    switchPreviewRole,
    updateProfile,
    toggleFavorite,
    isFavorite,
    createBooking,
    recordVerifiedPayment,
    addEquipment,
    updateEquipment,
    deleteEquipment,
    moderateEquipment,
    updateUserRole,
    deleteUser,
    updateBookingStatus,
  };

  return (
    <AppStoreContext.Provider value={value}>
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = React.useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used within AppStoreProvider");
  }
  return ctx;
}
