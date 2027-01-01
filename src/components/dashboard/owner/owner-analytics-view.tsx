"use client";

import * as React from "react";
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
  CheckCircle2,
  Clock,
  Package,
  PlusCircle,
  TrendingUp,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { SEED_OWNER_ANALYTICS } from "@/data/mock-data";
import { formatBDT } from "@/lib/currency";
import { useAppStore } from "@/providers/app-store-provider";

export function OwnerAnalyticsView() {
  const prefersReduced = useReducedMotion();
  const { user, equipment, bookings, payments } = useAppStore();

  const myEquipment = React.useMemo(() => {
    if (!user) return [];
    const emailLower = user.email.toLowerCase();
    return equipment.filter(
      (eq) =>
        eq.owner.id === user.id || eq.owner.email.toLowerCase() === emailLower
    );
  }, [equipment, user]);

  const myBookings = React.useMemo(() => {
    if (!user) return [];
    const emailLower = user.email.toLowerCase();
    return bookings.filter(
      (bk) =>
        bk.ownerId === user.id || bk.ownerEmail.toLowerCase() === emailLower
    );
  }, [bookings, user]);

  const myPayments = React.useMemo(() => {
    if (!user) return [];
    return payments.filter((p) => p.ownerId === user.id && p.status === "Paid");
  }, [payments, user]);

  const approvedCount = myEquipment.filter((e) => e.status === "Approved").length;
  const pendingCount = myEquipment.filter((e) => e.status === "Pending").length;
  const completedRentals = myBookings.filter(
    (bk) => bk.bookingStatus === "Completed"
  ).length;
  const activeRentals = myBookings.filter(
    (bk) => bk.bookingStatus === "Active" || bk.bookingStatus === "Confirmed"
  ).length;

  const livePaidSum = myPayments.reduce((sum, p) => sum + p.amount, 0);
  const historicalBase =
    myPayments.length > 0
      ? Math.max(SEED_OWNER_ANALYTICS.totalEarnings, livePaidSum)
      : 0;
  const totalEarnings =
    user?.id === "usr-owner-1"
      ? historicalBase
      : livePaidSum;

  const currentMonthEarnings =
    user?.id === "usr-owner-1"
      ? Math.max(SEED_OWNER_ANALYTICS.monthlyEarnings, livePaidSum)
      : livePaidSum;

  const monthlySeries = React.useMemo(() => {
    const base = SEED_OWNER_ANALYTICS.monthlySeries.map((pt) => ({ ...pt }));
    if (myBookings.length > 0 && base.length > 0) {
      const last = base[base.length - 1];
      const latestPaid = myBookings
        .filter((b) => b.paymentStatus === "Paid")
        .reduce((acc, b) => acc + b.totalAmount, 0);
      if (user?.id !== "usr-owner-1") {
        return base.map((pt, i) =>
          i === base.length - 1
            ? {
                ...pt,
                bookings: myBookings.length,
                revenue: latestPaid,
              }
            : {
                ...pt,
                bookings: Math.max(1, Math.round(pt.bookings * 0.45)),
                revenue: Math.round(pt.revenue * 0.45),
              }
        );
      }
      last.revenue = Math.max(last.revenue, latestPaid);
    }
    return base;
  }, [myBookings, user]);

  const categoryBreakdown = React.useMemo(() => {
    const counts = new Map<string, number>();
    myEquipment.forEach((eq) => {
      const short = eq.category.split(" ")[0];
      counts.set(short, (counts.get(short) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([category, count]) => ({
      category,
      count,
    }));
  }, [myEquipment]);

  const kpis = [
    {
      label: "Total Listed Equipment",
      value: String(myEquipment.length),
      sub: `${approvedCount} Approved • ${pendingCount} Pending`,
      icon: Package,
      href: "/dashboard/owner/my-equipment",
    },
    {
      label: "Completed Rentals",
      value: String(
        user?.id === "usr-owner-1"
          ? SEED_OWNER_ANALYTICS.completedRentals + completedRentals
          : completedRentals
      ),
      sub: `${activeRentals} active or confirmed now`,
      icon: CalendarCheck2,
      href: "/dashboard/owner/rentals",
    },
    {
      label: "Total Earnings",
      value: formatBDT(totalEarnings),
      sub: "Cumulative verified BDT",
      icon: Banknote,
    },
    {
      label: "Monthly Earnings",
      value: formatBDT(currentMonthEarnings),
      sub: "Current billing cycle",
      icon: TrendingUp,
    },
  ];

  const recentOrders = myBookings.slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br from-[#301078] via-[#260C62] to-[#17113B] p-6 text-white shadow-md sm:flex-row sm:items-center sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold tracking-wider text-[#A7F000] uppercase">
            Owner Analytics Hub
          </span>
          <h1 className="mt-2.5 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
            Fleet Performance — {user?.name ?? "Equipment Owner"}
          </h1>
          <p className="mt-1 max-w-xl text-xs text-white/80 sm:text-sm">
            Real-time overview of your listed inventory, completed rentals, and
            monthly BDT revenue across Rentora.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/owner/add-equipment"
            className={cn(
              buttonVariants({ variant: "lime", size: "default" }),
              "rounded-xl font-bold"
            )}
          >
            <PlusCircle className="size-4" />
            Add Equipment
          </Link>
          <Link
            href="/dashboard/owner/rentals"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "rounded-xl border-white/25 bg-white/8 text-white hover:bg-white hover:text-[#17113B]"
            )}
          >
            View Bookings ({myBookings.length})
          </Link>
        </div>
      </div>

      {/* 4 Owner KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const card = (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.05 }}
              className="flex h-full items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-[#301078]/35 dark:hover:border-[#A7F000]/40"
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
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#301078] text-[#A7F000]">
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

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Earnings Area Chart (7 cols) */}
        <div className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
                Monthly Earnings Trend (BDT)
              </h2>
              <p className="text-xs text-muted-foreground">
                Verified payout revenue across the past 6 months
              </p>
            </div>
            <span className="rounded-full bg-[#301078]/10 px-3 py-1 text-xs font-bold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
              BDT (৳)
            </span>
          </div>

          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlySeries}
                margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="ownerRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#301078" stopOpacity={0.38} />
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
                  tickFormatter={(v: number) => `৳${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => [
                    formatBDT(Number(value ?? 0)),
                    "Revenue",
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
                  fill="url(#ownerRevGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Bookings Volume Bar Chart (5 cols) */}
        <div className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
                Monthly Bookings
              </h2>
              <p className="text-xs text-muted-foreground">
                Completed &amp; confirmed rental volume
              </p>
            </div>
            <span className="rounded-full bg-[#A7F000]/20 px-2.5 py-1 text-[11px] font-bold text-[#17113B] dark:text-[#A7F000]">
              {categoryBreakdown.length} Sectors
            </span>
          </div>

          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlySeries}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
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
                  formatter={(value) => [`${Number(value ?? 0)} rentals`, "Bookings"]}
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

      {/* Bottom Row: Fleet Category Snapshot & Recent Incoming Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Incoming Bookings */}
        <div className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
                Recent Equipment Rentals
              </h2>
              <p className="text-xs text-muted-foreground">
                Latest customer reservations for your listed machinery
              </p>
            </div>
            <Link
              href="/dashboard/owner/rentals"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#301078] hover:underline dark:text-[#A7F000]"
            >
              Manage All
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              No incoming rentals recorded for your fleet yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border/80">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold text-foreground">
                      {order.equipmentName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                      {order.customerName} &bull; {order.rentalStartDate} &rarr;{" "}
                      {order.rentalEndDate} &bull; Qty {order.requiredQuantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-heading text-sm font-extrabold text-foreground tabular-nums">
                      {formatBDT(order.totalAmount)}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                        order.paymentStatus === "Paid"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-[#A7F000]"
                          : "bg-amber-400/20 text-amber-800 dark:text-amber-300"
                      )}
                    >
                      {order.paymentStatus === "Paid" ? (
                        <CheckCircle2 className="size-3" />
                      ) : (
                        <Clock className="size-3" />
                      )}
                      {order.bookingStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fleet Category Mix */}
        <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:col-span-4">
          <div>
            <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
              Fleet Mix
            </h2>
            <p className="text-xs text-muted-foreground">
              Active listings grouped by sector
            </p>

            <div className="mt-5 space-y-3">
              {categoryBreakdown.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Add your first machine to see your sector distribution.
                </p>
              ) : (
                categoryBreakdown.map((item) => {
                  const pct = Math.round(
                    (item.count / Math.max(1, myEquipment.length)) * 100
                  );
                  return (
                    <div key={item.category}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">
                          {item.category}
                        </span>
                        <span className="font-heading font-bold text-[#301078] tabular-nums dark:text-[#A7F000]">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#301078] to-[#A7F000]"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-4">
            <Link
              href="/dashboard/owner/my-equipment"
              className={cn(
                buttonVariants({ variant: "outline-purple", size: "default" }),
                "w-full rounded-xl"
              )}
            >
              Manage My Inventory
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
