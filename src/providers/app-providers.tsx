"use client";

import * as React from "react";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/providers/theme-provider";
import { QueryProvider } from "@/providers/query-provider";
import { AppStoreProvider } from "@/providers/app-store-provider";
import { RolePreviewBar } from "@/components/layout/role-preview-bar";
import { AuthCallbackToast } from "@/components/auth/auth-callback-toast";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AppStoreProvider>
          <Suspense fallback={null}>
            <AuthCallbackToast />
          </Suspense>
          {children}
          <Toaster
            richColors
            position="top-right"
            toastOptions={{
              className: "font-sans",
            }}
          />
          <RolePreviewBar />
        </AppStoreProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
