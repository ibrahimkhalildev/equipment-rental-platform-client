"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useAppStore } from "@/providers/app-store-provider";

export function AuthCallbackToast() {
  const searchParams = useSearchParams();
  const { user, isHydrated } = useAppStore();
  const handledKeyRef = React.useRef<string | null>(null);

  const authFlag = searchParams.get("auth");
  const errorFlag = searchParams.get("error");

  React.useEffect(() => {
    if (errorFlag) {
      const key = `err:${errorFlag}`;
      if (handledKeyRef.current === key) return;
      handledKeyRef.current = key;

      toast.error(
        errorFlag === "google-auth-failed"
          ? "Google sign-in was cancelled or could not be completed."
          : "Authentication failed. Please try again."
      );

      const url = new URL(window.location.href);
      url.searchParams.delete("error");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      return;
    }

    if (authFlag === "google-success" && isHydrated && user) {
      const key = `ok:${user.id}`;
      if (handledKeyRef.current === key) return;
      handledKeyRef.current = key;

      toast.success(`Signed in with Google as ${user.name}!`);

      const url = new URL(window.location.href);
      url.searchParams.delete("auth");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
  }, [authFlag, errorFlag, isHydrated, user]);

  return null;
}
