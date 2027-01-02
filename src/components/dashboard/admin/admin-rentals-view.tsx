"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { updateBookingStatusAction } from "@/actions/dashboard-actions";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/currency";
import { isUnwhitelistedImageSrc } from "@/lib/utils";
import type { Booking, BookingStatus, PaymentStatus } from "@/types";

const PAGE_SIZE = 6;

const BOOKING_STATUS_OPTIONS: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Active",
  "Completed",
  "Cancelled",
];

function paymentBadge(status: PaymentStatus) {
  return cn(
    "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold",
    status === "Paid"
      ? "bg-emerald-500/15 text-emerald-700 dark:text-[#A7F000]"
      : status === "Pending"
      ? "bg-amber-400/20 text-amber-800 dark:text-amber-300"
      : "bg-destructive/15 text-destructive"
  );
}

interface AdminRentalsViewProps {
  initialBookings: Booking[];
  apiError?: string;
}

export function AdminRentalsView({
  initialBookings,
  apiError,
}: AdminRentalsViewProps) {
  const router = useRouter();
  const [statusOverrides, setStatusOverrides] = React.useState<
    Record<string, BookingStatus>
  >({});
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"All" | BookingStatus>(
    "All"
  );
  const [page, setPage] = React.useState(1);
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);

  const bookings = React.useMemo(
    () =>
      initialBookings.map((bk) =>
        statusOverrides[bk.id]
          ? { ...bk, bookingStatus: statusOverrides[bk.id] }
          : bk
      ),
    [initialBookings, statusOverrides]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((bk) => {
      if (statusFilter !== "All" && bk.bookingStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        bk.customerName.toLowerCase().includes(q) ||
        bk.ownerName.toLowerCase().includes(q) ||
        bk.equipmentName.toLowerCase().includes(q) ||
        bk.bookingRef.toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleStatusChange = async (
    bookingId: string,
    bookingRef: string,
    nextStatus: BookingStatus
  ) => {
    setUpdatingId(bookingId);
    const res = await updateBookingStatusAction(bookingId, nextStatus);
    setUpdatingId(null);

    if (!res.ok) {
      toast.error(res.error ?? "Failed to update booking status.");
      return;
    }

    setStatusOverrides((prev) => ({ ...prev, [bookingId]: nextStatus }));
    toast.success(`Updated booking ${bookingRef} status to ${nextStatus}.`);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-3xl dark:text-white">
          All Platform Rentals
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor every renter-to-owner booking across Rentora ({bookings.length}{" "}
          total records).
        </p>
      </div>

      {apiError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:px-6">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search customer, owner, equipment, or ref..."
              className="h-9.5 w-full rounded-xl border border-border bg-background pr-3 pl-9 text-xs text-foreground outline-none focus:border-[#301078] sm:w-72 dark:focus:border-[#A7F000]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["All", ...BOOKING_STATUS_OPTIONS] as const).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab);
                    setPage(1);
                  }}
                  className={cn(
                    "cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors",
                    active
                      ? "bg-[#301078] text-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {paginated.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-heading text-lg font-bold text-foreground">
              No platform rentals match your search
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    <th className="px-5 py-3.5">Customer Info</th>
                    <th className="px-4 py-3.5">Owner Info</th>
                    <th className="px-4 py-3.5">Equipment</th>
                    <th className="px-4 py-3.5">Rental Duration</th>
                    <th className="px-4 py-3.5">Amount (BDT)</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-5 py-3.5">Booking Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80">
                  {paginated.map((bk) => (
                    <tr
                      key={bk.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="px-5 py-4">
                        <p className="font-heading text-sm font-bold text-foreground">
                          {bk.customerName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {bk.customerEmail}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-heading text-xs font-bold text-foreground">
                          {bk.ownerName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {bk.ownerEmail}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <Image
                              src={bk.equipmentImage}
                              alt={bk.equipmentName}
                              fill
                              sizes="40px"
                              unoptimized={isUnwhitelistedImageSrc(bk.equipmentImage)}
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/equipment/${bk.equipmentId}`}
                              className="line-clamp-1 font-heading text-xs font-bold text-foreground hover:text-[#301078] dark:hover:text-[#A7F000]"
                            >
                              {bk.equipmentName}
                            </Link>
                            <p className="text-[11px] text-muted-foreground tabular-nums">
                              Ref {bk.bookingRef} &bull; Qty {bk.requiredQuantity}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-xs tabular-nums">
                        <p className="font-semibold text-foreground">
                          {bk.rentalStartDate}
                        </p>
                        <p className="text-muted-foreground">
                          to {bk.rentalEndDate}
                        </p>
                      </td>

                      <td className="px-4 py-4 font-heading text-sm font-extrabold text-foreground tabular-nums">
                        {formatBDT(bk.totalAmount)}
                      </td>

                      <td className="px-4 py-4">
                        <span className={paymentBadge(bk.paymentStatus)}>
                          {bk.paymentStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          aria-label={`Change status for ${bk.bookingRef}`}
                          disabled={updatingId === bk.id}
                          value={bk.bookingStatus}
                          onChange={(e) =>
                            void handleStatusChange(
                              bk.id,
                              bk.bookingRef,
                              e.target.value as BookingStatus
                            )
                          }
                          className="h-8.5 cursor-pointer rounded-lg border border-border bg-background px-2.5 text-xs font-bold text-foreground outline-none focus:border-[#301078] disabled:opacity-50 dark:focus:border-[#A7F000]"
                        >
                          {BOOKING_STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-border lg:hidden">
              {paginated.map((bk) => (
                <div key={bk.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-heading text-sm font-bold text-foreground">
                        {bk.equipmentName}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        Ref {bk.bookingRef} &bull; Qty {bk.requiredQuantity}
                      </p>
                    </div>
                    <span className="font-heading text-sm font-extrabold text-[#301078] tabular-nums dark:text-[#A7F000]">
                      {formatBDT(bk.totalAmount)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/50 p-3 text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase">
                        Customer
                      </span>
                      <p className="font-bold text-foreground">
                        {bk.customerName}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase">
                        Owner
                      </span>
                      <p className="font-bold text-foreground">
                        {bk.ownerName}
                      </p>
                    </div>
                    <div className="col-span-2 tabular-nums">
                      <span className="text-[10px] text-muted-foreground uppercase">
                        Rental Window
                      </span>
                      <p className="font-semibold text-foreground">
                        {bk.rentalStartDate} &rarr; {bk.rentalEndDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className={paymentBadge(bk.paymentStatus)}>
                      {bk.paymentStatus}
                    </span>
                    <select
                      aria-label={`Change status for ${bk.bookingRef}`}
                      disabled={updatingId === bk.id}
                      value={bk.bookingStatus}
                      onChange={(e) =>
                        void handleStatusChange(
                          bk.id,
                          bk.bookingRef,
                          e.target.value as BookingStatus
                        )
                      }
                      className="h-8.5 rounded-lg border border-border bg-background px-2.5 text-xs font-bold text-foreground disabled:opacity-50"
                    >
                      {BOOKING_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">
                <p className="text-xs text-muted-foreground tabular-nums">
                  Page {safePage} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg"
                  >
                    <ChevronLeft className="size-4" />
                    Prev
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg"
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
