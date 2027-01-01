"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  Home,
  Lock,
  LogOut,
  Menu,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { RentoraLogo } from "@/components/brand/rentora-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  getDashboardPathForRole,
  useAppStore,
} from "@/providers/app-store-provider";
import type { UserRole } from "@/types";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  exact?: boolean;
}

interface DashboardShellProps {
  allowedRole: UserRole;
  portalTitle: string;
  portalSubtitle: string;
  navItems: DashboardNavItem[];
  children: React.ReactNode;
}

const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer Portal",
  owner: "Owner Portal",
  admin: "Admin Portal",
};

function DashboardLoadingSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#F5F5F8] dark:bg-[#0E0A21]">
      <div className="hidden w-68 shrink-0 bg-[#17113B] p-6 lg:block">
        <div className="h-8 w-36 animate-pulse rounded-lg bg-white/10" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-10 animate-pulse rounded-xl bg-white/8"
            />
          ))}
        </div>
      </div>
      <div className="flex-1 p-6 sm:p-8">
        <div className="h-12 w-72 animate-pulse rounded-xl bg-muted" />
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
        <div className="mt-6 h-80 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    </div>
  );
}

export function DashboardShell({
  allowedRole,
  portalTitle,
  portalSubtitle,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { user, isAuthenticated, isHydrated, logout } = useAppStore();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  // Reload-safe private route & role guard: always wait for full hydration first
  React.useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated || !user) {
      router.replace(
        `/login?redirect=${encodeURIComponent(pathname || getDashboardPathForRole(allowedRole))}`
      );
      return;
    }
    if (user.role !== allowedRole) {
      router.replace(getDashboardPathForRole(user.role));
    }
  }, [isHydrated, isAuthenticated, user, allowedRole, pathname, router]);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    setMobileOpen(false);
    router.push("/");
  };

  if (!isHydrated) {
    return <DashboardLoadingSkeleton />;
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F5F8] p-6 dark:bg-[#0E0A21]">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex size-13 items-center justify-center rounded-2xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
            <Lock className="size-6" />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-extrabold text-foreground">
            Sign In Required
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Redirecting you to login so you can access your {ROLE_LABELS[allowedRole]}.
          </p>
          <Link
            href={`/login?redirect=${encodeURIComponent(pathname || "/")}`}
            className={cn(
              buttonVariants({ variant: "lime", size: "lg" }),
              "mt-6 w-full rounded-xl font-bold"
            )}
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (user.role !== allowedRole) {
    const targetDashboard = getDashboardPathForRole(user.role);
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F5F8] p-6 dark:bg-[#0E0A21]">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex size-13 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-extrabold text-foreground">
            Redirecting to Your Workspace
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account is signed in with the{" "}
            <strong className="capitalize text-foreground">{user.role}</strong>{" "}
            role. Opening your authorized dashboard now.
          </p>
          <Link
            href={targetDashboard}
            className={cn(
              buttonVariants({ variant: "lime", size: "lg" }),
              "mt-6 w-full rounded-xl font-bold"
            )}
          >
            Open {ROLE_LABELS[user.role]}
          </Link>
        </div>
      </div>
    );
  }

  const hasCustomAvatar = Boolean(
    user.photo && /^https?:\/\//i.test(user.photo)
  );

  const isNavItemActive = (item: DashboardNavItem) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const activeNav = navItems.find(isNavItemActive) ?? navItems[0];

  const renderNavLinks = (isMobile = false) => (
    <nav aria-label={`${ROLE_LABELS[allowedRole]} navigation`} className="space-y-1.5">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isNavItemActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => isMobile && setMobileOpen(false)}
            className={cn(
              "group relative flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "text-[#17113B]"
                : "text-white/75 hover:bg-white/8 hover:text-white"
            )}
          >
            {active && (
              <motion.span
                layoutId={isMobile ? undefined : `dashNavPill-${allowedRole}`}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 30 }
                }
                className="absolute inset-0 rounded-xl bg-[#A7F000] shadow-sm"
              />
            )}
            <span className="relative z-10 flex items-center gap-2.5">
              <Icon className="size-4.5 shrink-0" />
              <span>{item.label}</span>
            </span>
            {typeof item.badge === "number" && item.badge > 0 && (
              <span
                className={cn(
                  "relative z-10 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                  active
                    ? "bg-[#17113B] text-[#A7F000]"
                    : "bg-white/12 text-white/90"
                )}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#F5F5F8] dark:bg-[#0E0A21]">
      {/* Desktop Persistent Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 flex-col justify-between border-r border-white/10 bg-[#17113B] px-4 py-5 text-white lg:flex">
        <div className="flex flex-col gap-6 overflow-y-auto">
          <div className="px-1.5">
            <RentoraLogo variant="dark" showSubtitle size="md" />
            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2">
              <span className="text-[11px] font-semibold tracking-wider text-[#A7F000] uppercase">
                {ROLE_LABELS[allowedRole]}
              </span>
              <span className="size-2 rounded-full bg-[#A7F000]" />
            </div>
          </div>

          {renderNavLinks(false)}

          {/* Quick Marketplace Links */}
          <div className="border-t border-white/10 pt-4">
            <p className="mb-2 px-3 text-[10px] font-bold tracking-wider text-white/45 uppercase">
              Marketplace
            </p>
            <div className="space-y-1">
              <Link
                href="/"
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-white/75 transition-colors hover:bg-white/8 hover:text-white"
              >
                <Home className="size-4 text-white/60" />
                Back to Home
              </Link>
              <Link
                href="/equipment"
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-white/75 transition-colors hover:bg-white/8 hover:text-white"
              >
                <Compass className="size-4 text-white/60" />
                Browse All Equipment
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom User Card & Logout (extra bottom margin clears floating RolePreviewBar) */}
        <div className="mt-4 border-t border-white/10 pt-4 pb-12">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] p-2.5">
            {hasCustomAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.photo}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="size-9 shrink-0 rounded-full object-cover ring-1 ring-[#A7F000]/50"
              />
            ) : (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#301078] font-heading text-xs font-extrabold text-[#A7F000]">
                {user.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-white/60">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white/85 transition-colors hover:border-red-400/50 hover:bg-red-500/15 hover:text-red-200"
          >
            <LogOut className="size-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Dashboard Top Bar */}
        <header className="sticky top-0 z-30 flex h-17 items-center justify-between gap-3 border-b border-border bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:bg-[#140F33]/95">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile Sidebar Trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Open dashboard menu"
                    className="lg:hidden"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[290px] border-white/10 bg-[#17113B] p-0 text-white"
              >
                <SheetHeader className="border-b border-white/10 p-5 text-left">
                  <SheetTitle>
                    <RentoraLogo variant="dark" size="sm" href="/" />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-1 flex-col justify-between p-4 pb-16">
                  <div className="space-y-5">
                    {renderNavLinks(true)}
                    <div className="space-y-1 border-t border-white/10 pt-4">
                      <Link
                        href="/"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-white/75 hover:bg-white/8 hover:text-white"
                      >
                        <Home className="size-4" />
                        Home
                      </Link>
                      <Link
                        href="/equipment"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-white/75 hover:bg-white/8 hover:text-white"
                      >
                        <Compass className="size-4" />
                        All Equipment
                      </Link>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white hover:bg-red-500/20 hover:text-red-200"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </button>
                </div>
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate font-heading text-base font-extrabold text-foreground sm:text-lg">
                  {activeNav?.label ?? portalTitle}
                </p>
                <span className="hidden rounded-md bg-[#301078]/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#301078] uppercase sm:inline-flex dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                  {user.role}
                </span>
              </div>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                {portalSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            <Link
              href="/equipment"
              className={cn(
                buttonVariants({ variant: "lime", size: "sm" }),
                "hidden rounded-xl font-bold sm:inline-flex"
              )}
            >
              Browse Fleet
              <ArrowUpRight className="size-3.5" />
            </Link>

            <Link
              href={`${getDashboardPathForRole(allowedRole)}/profile`}
              className="flex items-center gap-2 rounded-xl border border-border bg-background px-2 py-1.5 transition-colors hover:border-[#301078] dark:hover:border-[#A7F000]"
            >
              {hasCustomAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.photo}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="size-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-7 items-center justify-center rounded-full bg-[#301078] text-[11px] font-bold text-[#A7F000]">
                  {user.name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <span className="hidden max-w-28 truncate pr-1 text-xs font-semibold text-foreground md:inline">
                {user.name}
              </span>
            </Link>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
