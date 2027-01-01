"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Banknote,
  CalendarCheck2,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Package,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { SEED_ADMIN_ANALYTICS } from "@/data/mock-data";
import { formatBDT } from "@/lib/currency";
import { useAppStore } from "@/providers/app-store-provider";

export function AdminAnalyticsView() {
  const prefersReduced = useReducedMotion();
  const { users, equipment, bookings, payments, moderateEquipment } =
    useAppStore();

  const pendingItems = React.useMemo(
    () => equipment.filter((eq) => eq.status === "Pending"),
    [equipment]
  );
  const approvedCount = equipment.filter((eq) => eq.status === "Approved").length;
  const rejectedCount = equipment.filter((eq) => eq.status === "Rejected").length;

  const completedInStore = bookings.filter(
    (bk) => bk.bookingStatus === "Completed"
  ).length;
  const paidRevenueLive = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalRevenue = Math.max(
    SEED_ADMIN_ANALYTICS.totalRevenue,
    paidRevenueLive
  );

  const roleCounts = React.useMemo(() => {
    const customers = users.filter((u) => u.role === "customer").length;
    const owners = users.filter((u) => u.role === "owner").length;
    const admins = users.filter((u) => u.role === "admin").length;
    return { customers, owners, admins };
  }, [users]);

  const kpis = [
    {
      label: "Total Users",
      value: String(Math.max(SEED_ADMIN_ANALYTICS.totalUsers, users.length)),
      sub: `${users.length} active directory profiles`,
      icon: Users,
      href: "/dashboard/admin/users",
    },
    {
      label: "Total Equipment",
      value: String(
        Math.max(SEED_ADMIN_ANALYTICS.totalEquipment, equipment.length)
      ),
      sub: `${approvedCount} Approved • ${rejectedCount} Rejected`,
      icon: Package,
      href: "/dashboard/admin/equipment",
    },
    {
      label: "Total Bookings",
      value: String(
        Math.max(SEED_ADMIN_ANALYTICS.totalBookings, bookings.length)
      ),
      sub: `${bookings.length} tracked active records`,
      icon: CalendarClock,
      href: "/dashboard/admin/rentals",
    },
    {
      label: "Pending Approvals",
      value: String(pendingItems.length),
      sub:
        pendingItems.length > 0
          ? "Awaiting moderation action"
          : "All submissions reviewed",
      icon: Clock,
      href: "/dashboard/admin/equipment",
      highlight: pendingItems.length > 0,
    },
    {
      label: "Completed Rentals",
      value: String(SEED_ADMIN_ANALYTICS.completedRentals + completedInStore),
      sub: "Verified closed bookings",
      icon: CalendarCheck2,
      href: "/dashboard/admin/rentals",
    },
    {
      label: "Total Revenue",
      value: formatBDT(totalRevenue),
      sub: "Platform-wide BDT ledger",
      icon: Banknote,
    },
  ];

  const handleQuickApprove = (id: string, name: string) => {
    moderateEquipment(id, "Approved");
    toast.success(`Approved "${name}" — now live in Rentora catalog.`);
  };

  const handleQuickReject = (id: string, name: string) => {
    moderateEquipment(id, "Rejected");
    toast.info(`Marked "${name}" as Rejected.`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Executive Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br from-[#301078] via-[#260C62] to-[#17113B] p-6 text-white shadow-md sm:flex-row sm:items-center sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold tracking-wider text-[#A7F000] uppercase">
            <ShieldCheck className="size-3.5" />
            Admin Control Center
          </span>
          <h1 className="mt-2.5 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
            Platform Analytics &amp; Moderation
          </h1>
          <p className="mt-1 max-w-xl text-xs text-white/80 sm:text-sm">
            Real-time oversight across Rentora users, equipment listings,
            pending approvals, bookings, and BDT revenue trends.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/admin/equipment"
            className={cn(
              buttonVariants({ variant: "lime", size: "default" }),
              "rounded-xl font-bold"
            )}
          >
            Moderate Queue ({pendingItems.length})
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/dashboard/admin/users"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "rounded-xl border-white/25 bg-white/8 text-white hover:bg-white hover:text-[#17113B]"
            )}
          >
            Manage Users
          </Link>
        </div>
      </div>

      {/* 6 Platform KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const card = (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              className={cn(
                "flex h-full items-center justify-between gap-4 rounded-2xl border bg-card p-5 shadow-xs transition-colors",
                kpi.highlight
                  ? "border-amber-400/70 bg-amber-400/[0.06] dark:border-amber-400/50"
                  : "border-border hover:border-[#301078]/35 dark:hover:border-[#A7F000]/40"
              )}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted-foreground">
                  {kpi.label}
                </p>
                <p className="mt-1.5 truncate font-heading text-2xl font-extrabold text-foreground tabular-nums">
                  {kpi.value}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {kpi.sub}
                </p>
              </div>
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  kpi.highlight
                    ? "bg-amber-400 text-[#17113B]"
                    : "bg-[#301078] text-[#A7F000]"
                )}
              >
                <Icon className="size-5" />
              </span>
            </motion.div>
          );

          return kpi.href ? (
            <Link key={kpi.label} href={kpi.href} className="block h-full">
              {card}
            </Link>
          ) : (
            <div key={kpi.label}>{card}</div>
          );
        })}
      </div>

      {/* Platform Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Platform Revenue Area Chart (7 cols) */}
        <div className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
                Platform Revenue Trend (BDT)
              </h2>
              <p className="text-xs text-muted-foreground">
                Gross marketplace booking volume across the last 6 months
              </p>
            </div>
            <span className="rounded-full bg-[#301078]/10 px-3 py-1 text-xs font-bold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
              BDT (৳)
            </span>
          </div>

          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={SEED_ADMIN_ANALYTICS.monthlySeries}
                margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="adminRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#301078" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#301078" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148, 163, 184, 0.2)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12, fill: "#8b85a6" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#8b85a6" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `৳${(v / 1000000).toFixed(1)}M`}
                />
                <Tooltip
                  formatter={(value) => [
                    formatBDT(Number(value ?? 0)),
                    "Platform Revenue",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid rgba(167,240,0,0.35)",
                    backgroundColor: "#17113B",
                    color: "#ffffff",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#A7F000"
                  strokeWidth={3}
                  fill="url(#adminRevGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Booking Trends Bar Chart (5 cols) */}
        <div className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:col-span-5">
          <div>
            <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
              Monthly Booking Trends
            </h2>
            <p className="text-xs text-muted-foreground">
              Completed &amp; confirmed rentals per month
            </p>
          </div>

          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={SEED_ADMIN_ANALYTICS.monthlySeries}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148, 163, 184, 0.2)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12, fill: "#8b85a6" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#8b85a6" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  formatter={(value) => [
                    `${Number(value ?? 0)} bookings`,
                    "Monthly Bookings",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid rgba(167,240,0,0.35)",
                    backgroundColor: "#17113B",
                    color: "#ffffff",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="bookings"
                  fill="#301078"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Pending Approvals Queue + Role Mix */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Pending Moderation Queue */}
        <div className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
                Pending Equipment Approvals
              </h2>
              <p className="text-xs text-muted-foreground">
                Approve or reject owner submissions directly from the queue
              </p>
            </div>
            <Link
              href="/dashboard/admin/equipment"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#301078] hover:underline dark:text-[#A7F000]"
            >
              Open Full Catalog
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {pendingItems.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-10 text-center">
              <CheckCircle2 className="size-8 text-emerald-600 dark:text-[#A7F000]" />
              <p className="mt-2 font-heading text-base font-bold text-foreground">
                Moderation Queue Clear
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Every submitted equipment listing has been reviewed.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border/80">
              {pendingItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-heading text-sm font-bold text-foreground">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.owner.name} &bull; {item.category} &bull;{" "}
                        <strong className="text-foreground tabular-nums">
                          {formatBDT(item.rentalPrice)}/{item.rentalType.toLowerCase()}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="lime"
                      size="sm"
                      onClick={() => handleQuickApprove(item.id, item.name)}
                      className="rounded-lg font-bold"
                    >
                      <Check className="size-3.5" />
                      Approve
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => handleQuickReject(item.id, item.name)}
                      className="rounded-lg"
                    >
                      <X className="size-3.5" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Directory Role Breakdown */}
        <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:col-span-4">
          <div>
            <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
              Directory Role Mix
            </h2>
            <p className="text-xs text-muted-foreground">
              Distribution across {users.length} active directory accounts
            </p>

            <div className="mt-5 space-y-4">
              {[
                {
                  label: "Customers (Renters)",
                  count: roleCounts.customers,
                  color: "bg-[#301078] dark:bg-[#A7F000]",
                },
                {
                  label: "Equipment Owners",
                  count: roleCounts.owners,
                  color: "bg-emerald-500",
                },
                {
                  label: "Administrators",
                  count: roleCounts.admins,
                  color: "bg-amber-400",
                },
              ].map((entry) => {
                const pct = Math.round(
                  (entry.count / Math.max(1, users.length)) * 100
                );
                return (
                  <div key={entry.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">
                        {entry.label}
                      </span>
                      <span className="font-heading font-bold text-foreground tabular-nums">
                        {entry.count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        style={{ width: `${pct}%` }}
                        className={cn("h-full rounded-full", entry.color)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-4">
            <Link
              href="/dashboard/admin/users"
              className={cn(
                buttonVariants({ variant: "outline-purple", size: "default" }),
                "w-full rounded-xl"
              )}
            >
              Open User Directory
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
