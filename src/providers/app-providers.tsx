"use client";

import * as React from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/providers/theme-provider";
import { QueryProvider } from "@/providers/query-provider";
import { AppStoreProvider } from "@/providers/app-store-provider";
import { RolePreviewBar } from "@/components/layout/role-preview-bar";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AppStoreProvider>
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
