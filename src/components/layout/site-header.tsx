"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { RentoraLogo } from "@/components/brand/rentora-logo";
import { UpperCodesHeaderAttribution } from "@/components/brand/uppercodes-brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/equipment", label: "All Equipment" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isHydrated, logout, favoriteIds } = useAppStore();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const dashboardHref = user ? getDashboardPathForRole(user.role) : "/dashboard/customer";
  const profileHref = `${dashboardHref}/profile`;

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const hasCustomAvatar = Boolean(
    user?.photo && /^https?:\/\//i.test(user.photo)
  );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-white/95 backdrop-blur-md transition-colors dark:bg-[#17113B]/95">
      <div className="rentora-container flex h-17 items-center justify-between gap-3">
        {/* Left: Primary Rentora Brand + subtle optional UpperCodes attribution */}
        <div className="flex items-center gap-3.5">
          <RentoraLogo size="md" />
          <UpperCodesHeaderAttribution className="hidden 2xl:inline-flex" />
        </div>

        {/* Center: Primary Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative shrink-0 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm",
                  isActive
                    ? "text-[#301078] font-semibold dark:text-[#A7F000]"
                    : "text-[#17113B]/80 hover:bg-[#301078]/5 hover:text-[#301078] dark:text-white/80 dark:hover:bg-white/10 dark:hover:text-white"
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute right-3 bottom-0.5 left-3 h-0.5 rounded-full bg-[#301078] dark:bg-[#A7F000]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Search, Theme Toggle, Auth/Dashboard & Lime CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/equipment"
            aria-label="Search equipment catalog"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "hidden rounded-lg text-[#17113B] hover:bg-[#301078]/8 hover:text-[#301078] xl:inline-flex dark:text-white/85 dark:hover:bg-white/10"
            )}
          >
            <Search className="size-4.5" />
          </Link>

          <ThemeToggle />

          {/* Desktop Auth Controls */}
          <div className="hidden items-center gap-2 md:flex">
            {!isHydrated ? (
              <div className="h-9 w-28 animate-pulse rounded-lg bg-muted" />
            ) : isAuthenticated && user ? (
              <>
                <Link
                  href={dashboardHref}
                  className={cn(
                    buttonVariants({ variant: "outline-purple", size: "default" })
                  )}
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        className="h-9.5 gap-2 rounded-lg border border-border/80 px-2.5 hover:bg-muted"
                      />
                    }
                  >
                    {hasCustomAvatar && user ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.photo}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        className="size-6.5 rounded-full object-cover ring-1 ring-[#301078]/25 dark:ring-[#A7F000]/40"
                      />
                    ) : (
                      <span className="flex size-6.5 items-center justify-center rounded-full bg-[#301078] text-xs font-bold text-[#A7F000]">
                        {user.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <span className="max-w-24 truncate text-xs font-semibold text-foreground">
                      {user.name.split(" ")[0]}
                    </span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-0.5">
                          <p className="text-sm font-semibold text-foreground">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                          <span className="mt-1 inline-flex w-fit rounded-md bg-[#301078]/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                            {user.role}
                          </span>
                        </div>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => router.push(dashboardHref)}
                      className="cursor-pointer"
                    >
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </DropdownMenuItem>
                    {user.role === "customer" && (
                      <DropdownMenuItem
                        onClick={() => router.push("/dashboard/customer/favorites")}
                        className="cursor-pointer"
                      >
                        <Heart className="size-4" />
                        Favorites ({favoriteIds.length})
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={() => router.push(profileHref)}
                      className="cursor-pointer"
                    >
                      <UserIcon className="size-4" />
                      My Profile
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={handleLogout}
                      className="cursor-pointer"
                    >
                      <LogOut className="size-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  type="button"
                  variant="ghost"
                  size="default"
                  onClick={handleLogout}
                  title="Logout"
                  aria-label="Logout"
                  className="h-9.5 gap-1.5 rounded-lg border border-border/80 px-2.5 text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                >
                  <LogOut className="size-4" />
                  <span className="hidden text-xs font-semibold xl:inline">
                    Logout
                  </span>
                </Button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "outline-purple", size: "default" })
                  )}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ variant: "purple", size: "default" })
                  )}
                >
                  Register
                </Link>
              </>
            )}

            <Link
              href="/equipment"
              className={cn(buttonVariants({ variant: "lime", size: "default" }))}
            >
              Rent Now
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {/* Mobile Primary CTA + Menu Drawer */}
          <Link
            href="/equipment"
            className={cn(
              buttonVariants({ variant: "lime", size: "sm" }),
              "md:hidden"
            )}
          >
            Rent
            <ArrowRight className="size-3.5" />
          </Link>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="lg:hidden"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[340px]">
              <SheetHeader className="border-b border-border pb-4 text-left">
                <SheetTitle>
                  <RentoraLogo size="sm" href="" />
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-1 flex-col justify-between px-4 pb-6">
                <nav className="flex flex-col gap-1">
                  {NAV_LINKS.map((link) => {
                    const isActive =
                      link.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-[#301078] text-white dark:bg-[#A7F000] dark:text-[#17113B]"
                            : "text-foreground hover:bg-muted"
                        )}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>

                <div className="mt-6 flex flex-col gap-2.5 border-t border-border pt-4">
                  {isAuthenticated && user ? (
                    <>
                      <div className="mb-1 rounded-lg bg-muted p-3">
                        <p className="text-sm font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                        <span className="mt-1 inline-block rounded bg-[#301078]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                          {user.role}
                        </span>
                      </div>
                      <Link
                        href={dashboardHref}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          buttonVariants({ variant: "purple", size: "default" }),
                          "w-full"
                        )}
                      >
                        <LayoutDashboard className="size-4" />
                        Go to Dashboard
                      </Link>
                      <Button
                        variant="destructive"
                        onClick={handleLogout}
                        className="w-full"
                      >
                        <LogOut className="size-4" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          buttonVariants({ variant: "outline-purple" }),
                          "w-full"
                        )}
                      >
                        Login
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          buttonVariants({ variant: "purple" }),
                          "w-full"
                        )}
                      >
                        Create Account
                      </Link>
                    </>
                  )}

                  <Link
                    href="/equipment"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "lime" }),
                      "w-full"
                    )}
                  >
                    Rent Now
                    <ArrowRight className="size-4" />
                  </Link>

                  <div className="pt-2">
                    <UpperCodesHeaderAttribution className="w-full justify-center py-1.5" />
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
