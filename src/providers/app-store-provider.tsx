"use client";

import * as React from "react";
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
const DEFAULT_FAVORITES = ["eq-excavator-20t", "eq-cinema-camera-kit"];

const storeListeners = new Set<() => void>();
function emitStoreChange() {
  storeListeners.forEach((listener) => listener());
}
function subscribeStorage(callback: () => void) {
  storeListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SESSION_KEY || e.key === FAVORITES_KEY) {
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
  loginWithGoogle: () => Promise<{ ok: boolean; user: UserProfile }>;
  logout: () => void;
  switchPreviewRole: (role: UserRole | "guest") => void;
  updateProfile: (patch: Partial<Pick<UserProfile, "name" | "photo" | "phone" | "address">>) => void;
  toggleFavorite: (equipmentId: string) => boolean;
  isFavorite: (equipmentId: string) => boolean;
  createBooking: (input: NewBookingInput) => Booking | null;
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
  const [users, setUsers] = React.useState<UserProfile[]>(SEED_USERS);
  const [equipment, setEquipment] = React.useState<Equipment[]>(SEED_EQUIPMENT);
  const [bookings, setBookings] = React.useState<Booking[]>(SEED_BOOKINGS);
  const [payments, setPayments] = React.useState<PaymentRecord[]>(SEED_PAYMENTS);

  const isHydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const user = React.useSyncExternalStore(
    subscribeStorage,
    getSessionSnapshot,
    () => null
  );
  const favoriteIds = React.useSyncExternalStore(
    subscribeStorage,
    getFavoritesSnapshot,
    () => DEFAULT_FAVORITES
  );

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
      const matched = users.find((u) => u.email.toLowerCase() === normalized);
      if (matched) {
        persistUser(matched);
        return { ok: true, user: matched };
      }
      const fallbackUser: UserProfile = {
        id: `usr-${Date.now()}`,
        name: normalized.split("@")[0].replace(/[._-]/g, " "),
        email: normalized,
        role: "customer",
        photo: "/images/brand/rentora-mark.png",
        phone: "+880 1700-000000",
        address: "Dhaka, Bangladesh",
        createdAt: new Date().toISOString().slice(0, 10),
        verified: true,
      };
      setUsers((prev) => [fallbackUser, ...prev]);
      persistUser(fallbackUser);
      return { ok: true, user: fallbackUser };
    },
    [users, persistUser]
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
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: "An account with this email already exists." };
      }
      const created: UserProfile = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: normalized,
        role: "customer",
        photo: photo.trim() || "/images/brand/rentora-mark.png",
        phone: "",
        address: "",
        createdAt: new Date().toISOString().slice(0, 10),
        verified: true,
      };
      setUsers((prev) => [created, ...prev]);
      persistUser(created);
      return { ok: true, user: created };
    },
    [users, persistUser]
  );

  const loginWithGoogle = React.useCallback(async () => {
    const googleCustomer =
      users.find((u) => u.role === "customer") ?? SEED_USERS[0];
    persistUser(googleCustomer);
    return { ok: true, user: googleCustomer };
  }, [users, persistUser]);

  const logout = React.useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  const switchPreviewRole = React.useCallback(
    (role: UserRole | "guest") => {
      if (role === "guest") {
        persistUser(null);
        return;
      }
      const target =
        users.find((u) => u.role === role) ??
        SEED_USERS.find((u) => u.role === role) ??
        SEED_USERS[0];
      persistUser(target);
    },
    [users, persistUser]
  );

  const updateProfile = React.useCallback(
    (patch: Partial<Pick<UserProfile, "name" | "photo" | "phone" | "address">>) => {
      if (!user) return;
      const updated: UserProfile = { ...user, ...patch };
      persistUser(updated);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    },
    [user, persistUser]
  );

  const toggleFavorite = React.useCallback((equipmentId: string) => {
    const current = getFavoritesSnapshot();
    const exists = current.includes(equipmentId);
    const next = exists
      ? current.filter((id) => id !== equipmentId)
      : [...current, equipmentId];
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(FAVORITES_KEY, serialized);
      cachedFavsRaw = serialized;
      cachedFavsValue = next;
    } catch {
      cachedFavsValue = next;
    }
    emitStoreChange();
    return !exists;
  }, []);

  const isFavorite = React.useCallback(
    (equipmentId: string) => favoriteIds.includes(equipmentId),
    [favoriteIds]
  );

  const createBooking = React.useCallback(
    (input: NewBookingInput): Booking | null => {
      if (!user) return null;
      const item = equipment.find((e) => e.id === input.equipmentId);
      if (!item) return null;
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
        currency: "USD",
        status: "Paid",
        paidAt: new Date().toISOString().slice(0, 10),
        method: "Stripe Checkout •••• 4242",
      };
      setBookings((prev) => [newBooking, ...prev]);
      setPayments((prev) => [newPayment, ...prev]);
      setEquipment((prev) =>
        prev.map((eq) => {
          if (eq.id !== item.id) return eq;
          const nextQty = Math.max(0, eq.availableQuantity - input.requiredQuantity);
          return {
            ...eq,
            availableQuantity: nextQty,
            availability:
              nextQty === 0
                ? "Unavailable"
                : nextQty <= 2
                ? "Limited"
                : "Available",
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
      setEquipment((prev) => [created, ...prev]);
      return created;
    },
    [user]
  );

  const updateEquipment = React.useCallback(
    (id: string, patch: Partial<Equipment>) => {
      setEquipment((prev) =>
        prev.map((eq) => (eq.id === id ? { ...eq, ...patch } : eq))
      );
    },
    []
  );

  const deleteEquipment = React.useCallback((id: string) => {
    setEquipment((prev) => prev.filter((eq) => eq.id !== id));
  }, []);

  const moderateEquipment = React.useCallback(
    (id: string, status: EquipmentStatus) => {
      setEquipment((prev) =>
        prev.map((eq) => (eq.id === id ? { ...eq, status } : eq))
      );
    },
    []
  );

  const updateUserRole = React.useCallback(
    (userId: string, role: UserRole) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role } : u))
      );
      if (user?.id === userId) {
        persistUser({ ...user, role });
      }
    },
    [user, persistUser]
  );

  const deleteUser = React.useCallback((userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  }, []);

  const updateBookingStatus = React.useCallback(
    (bookingId: string, bookingStatus: BookingStatus) => {
      setBookings((prev) =>
        prev.map((bk) =>
          bk.id === bookingId ? { ...bk, bookingStatus } : bk
        )
      );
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
