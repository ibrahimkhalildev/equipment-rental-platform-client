"use client";

import * as React from "react";
import { authClient } from "@/lib/auth-client";
import {
  getDashboardPathForRole,
  normalizeUserRole,
} from "@/lib/api-config";
import {
  addFavoriteAction,
  removeFavoriteAction,
} from "@/actions/marketplace-actions";
import type { UserProfile } from "@/types";

export { getDashboardPathForRole };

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

interface SessionMeResponse {
  authenticated: boolean;
  user: UserProfile | null;
  favoriteIds: string[];
  backendAuthError?: string | null;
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
  favoriteIds: string[];
  backendAuthError: string | null;
  login: (
    input: LoginInput
  ) => Promise<{ ok: boolean; error?: string; warning?: string; user?: UserProfile }>;
  register: (
    input: RegisterInput
  ) => Promise<{ ok: boolean; error?: string; warning?: string; user?: UserProfile }>;
  loginWithGoogle: (
    callbackURL?: string
  ) => Promise<{ ok: boolean; error?: string; redirected?: boolean; user?: UserProfile }>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  toggleFavorite: (
    equipmentId: string
  ) => Promise<{ ok: boolean; added: boolean; error?: string }>;
  isFavorite: (equipmentId: string) => boolean;
  syncFavoriteIds: (ids: string[]) => void;
}

const AppStoreContext = React.createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const {
    data: authSession,
    isPending: isAuthSessionPending,
    refetch: refetchAuthSession,
  } = authClient.useSession();

  const [serverUser, setServerUser] = React.useState<UserProfile | null>(null);
  const [favoriteIds, setFavoriteIds] = React.useState<string[]>([]);
  const [backendAuthError, setBackendAuthError] = React.useState<string | null>(
    null
  );
  const [sessionSynced, setSessionSynced] = React.useState(false);

  const fetchServerSession = React.useCallback(async () => {
    try {
      const res = await fetch("/api/session/me", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!res.ok) {
        setServerUser(null);
        setFavoriteIds([]);
        setBackendAuthError(null);
        return;
      }
      const data = (await res.json()) as SessionMeResponse;
      if (data.authenticated && data.user) {
        setServerUser(data.user);
        setFavoriteIds(Array.isArray(data.favoriteIds) ? data.favoriteIds : []);
        setBackendAuthError(data.backendAuthError ?? null);
      } else {
        setServerUser(null);
        setFavoriteIds([]);
        setBackendAuthError(null);
      }
    } catch {
      // Keep current BetterAuth state if transient network error occurs
    } finally {
      setSessionSynced(true);
    }
  }, []);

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

  // Keep first-party HttpOnly JWT cookie and favorites synced with server
  React.useEffect(() => {
    if (isAuthSessionPending) return;
    let cancelled = false;
    void fetch("/api/session/me", {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    })
      .then((res) => (res.ok ? (res.json() as Promise<SessionMeResponse>) : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.authenticated && data.user) {
          setServerUser(data.user);
          setFavoriteIds(Array.isArray(data.favoriteIds) ? data.favoriteIds : []);
          setBackendAuthError(data.backendAuthError ?? null);
        } else {
          setServerUser(null);
          setFavoriteIds([]);
          setBackendAuthError(null);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setSessionSynced(true);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthSessionPending, authUser?.id]);

  const user = serverUser ?? authUser;
  const isHydrated = !isAuthSessionPending && sessionSynced;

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

        // Exchange session (or credentials) with Express /api/auth/jwt via first-party route
        const jwtRes = await fetch("/api/session/jwt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ email: normalized, password }),
        });
        const jwtData = (await jwtRes.json().catch(() => ({}))) as {
          ok?: boolean;
          user?: UserProfile | null;
          error?: string;
        };

        if (!res.error && res.data?.user) {
          await refetchAuthSession();
          const signedIn = res.data.user as typeof res.data.user & {
            role?: unknown;
            phone?: unknown;
            address?: unknown;
          };
          const mapped: UserProfile = jwtData.user ?? {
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
          setServerUser(mapped);
          setBackendAuthError(jwtData.ok ? null : jwtData.error ?? null);
          await fetchServerSession();
          return {
            ok: true,
            user: mapped,
            warning: !jwtData.ok ? jwtData.error : undefined,
          };
        }

        // If Express JWT login succeeded even when BetterAuth did not match
        if (jwtRes.ok && jwtData.ok && jwtData.user) {
          setServerUser(jwtData.user);
          setBackendAuthError(null);
          await fetchServerSession();
          return { ok: true, user: jwtData.user };
        }

        return {
          ok: false,
          error: formatAuthError(
            res.error,
            jwtData.error ?? "Invalid email or password."
          ),
        };
      } catch {
        return {
          ok: false,
          error: "Could not connect to the authentication server. Please try again.",
        };
      }
    },
    [refetchAuthSession, fetchServerSession]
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

        // Issue Express JWT cookie from the newly created BetterAuth session
        const jwtRes = await fetch("/api/session/jwt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ email: normalized, password }),
        });
        const jwtData = (await jwtRes.json().catch(() => ({}))) as {
          ok?: boolean;
          user?: UserProfile | null;
          error?: string;
        };

        await refetchAuthSession();

        const createdRaw = res.data.user as typeof res.data.user & {
          role?: unknown;
        };
        const created: UserProfile = jwtData.user ?? {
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
        setServerUser(created);
        setBackendAuthError(jwtData.ok ? null : jwtData.error ?? null);
        await fetchServerSession();

        return {
          ok: true,
          user: created,
          warning: !jwtData.ok ? jwtData.error : undefined,
        };
      } catch {
        return {
          ok: false,
          error: "Could not reach the authentication server. Please try again.",
        };
      }
    },
    [refetchAuthSession, fetchServerSession]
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
    setServerUser(null);
    setFavoriteIds([]);
    setBackendAuthError(null);
    try {
      await Promise.allSettled([
        fetch("/api/session/logout", {
          method: "POST",
          credentials: "same-origin",
        }),
        authClient.signOut(),
      ]);
      await refetchAuthSession();
    } catch {
      // Session state already cleared locally
    }
  }, [refetchAuthSession]);

  const refreshSession = React.useCallback(async () => {
    await refetchAuthSession();
    await fetchServerSession();
  }, [refetchAuthSession, fetchServerSession]);

  const syncFavoriteIds = React.useCallback((ids: string[]) => {
    setFavoriteIds(ids);
  }, []);

  const toggleFavorite = React.useCallback(
    async (equipmentId: string) => {
      const exists = favoriteIds.includes(equipmentId);
      const nextOptimistic = exists
        ? favoriteIds.filter((id) => id !== equipmentId)
        : [...favoriteIds, equipmentId];
      setFavoriteIds(nextOptimistic);

      const result = exists
        ? await removeFavoriteAction(equipmentId)
        : await addFavoriteAction(equipmentId);

      if (!result.ok) {
        setFavoriteIds(favoriteIds);
        return {
          ok: false,
          added: exists,
          error: result.error ?? "Failed to update favorites.",
        };
      }

      if (result.favoriteIds) {
        setFavoriteIds(result.favoriteIds);
      }

      return { ok: true, added: !exists };
    },
    [favoriteIds]
  );

  const isFavorite = React.useCallback(
    (equipmentId: string) => favoriteIds.includes(equipmentId),
    [favoriteIds]
  );

  const value = React.useMemo<AppStoreContextValue>(
    () => ({
      user,
      isHydrated,
      isAuthenticated: Boolean(user),
      favoriteIds,
      backendAuthError,
      login,
      register,
      loginWithGoogle,
      logout,
      refreshSession,
      toggleFavorite,
      isFavorite,
      syncFavoriteIds,
    }),
    [
      user,
      isHydrated,
      favoriteIds,
      backendAuthError,
      login,
      register,
      loginWithGoogle,
      logout,
      refreshSession,
      toggleFavorite,
      isFavorite,
      syncFavoriteIds,
    ]
  );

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
