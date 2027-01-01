"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Pencil,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBDT } from "@/lib/currency";
import { isUnwhitelistedImageSrc } from "@/lib/utils";
import { useAppStore } from "@/providers/app-store-provider";
import type { Equipment, EquipmentStatus, RentalType } from "@/types";

const PAGE_SIZE = 7;
const STATUS_TABS: ("All" | EquipmentStatus)[] = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
];

function statusBadge(status: EquipmentStatus) {
  if (status === "Approved") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-[#A7F000]">
        <CheckCircle2 className="size-3" />
        Approved
      </span>
    );
  }
  if (status === "Pending") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
        <Clock className="size-3" />
        Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-0.5 text-[11px] font-bold text-destructive">
      <XCircle className="size-3" />
      Rejected
    </span>
  );
}

export function AdminEquipmentView() {
  const { equipment, moderateEquipment, updateEquipment, deleteEquipment } =
    useAppStore();

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    "All" | EquipmentStatus
  >("All");
  const [page, setPage] = React.useState(1);

  const [editingItem, setEditingItem] = React.useState<Equipment | null>(null);
  const [editName, setEditName] = React.useState("");
  const [editPrice, setEditPrice] = React.useState(0);
  const [editRentalType, setEditRentalType] =
    React.useState<RentalType>("Daily");
  const [editQty, setEditQty] = React.useState(1);
  const [editStatus, setEditStatus] =
    React.useState<EquipmentStatus>("Approved");

  const [deletingItem, setDeletingItem] = React.useState<Equipment | null>(
    null
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return equipment
      .filter((eq) => {
        if (statusFilter !== "All" && eq.status !== statusFilter) return false;
        if (!q) return true;
        return (
          eq.name.toLowerCase().includes(q) ||
          eq.category.toLowerCase().includes(q) ||
          eq.owner.name.toLowerCase().includes(q) ||
          eq.location.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Show Pending items at the top for fastest moderation
        const order = { Pending: 0, Approved: 1, Rejected: 2 };
        return order[a.status] - order[b.status];
      });
  }, [equipment, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openEditDialog = (item: Equipment) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditPrice(item.rentalPrice);
    setEditRentalType(item.rentalType);
    setEditQty(item.availableQuantity);
    setEditStatus(item.status);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    if (!editName.trim() || editPrice < 100 || editQty < 0) {
      toast.error("Provide a valid name, price (≥ ৳100), and quantity.");
      return;
    }

    updateEquipment(editingItem.id, {
      name: editName.trim(),
      rentalPrice: editPrice,
      rentalType: editRentalType,
      weeklyPrice:
        editRentalType === "Weekly" ? editPrice : Math.round(editPrice * 6),
      monthlyPrice:
        editRentalType === "Monthly" ? editPrice : Math.round(editPrice * 20),
      availableQuantity: editQty,
      totalQuantity: Math.max(editingItem.totalQuantity, editQty),
      availability:
        editQty === 0 ? "Unavailable" : editQty <= 2 ? "Limited" : "Available",
      status: editStatus,
    });

    toast.success(`Updated "${editName.trim()}" (${editStatus}).`);
    setEditingItem(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    deleteEquipment(deletingItem.id);
    toast.success(`Deleted "${deletingItem.name}" from Rentora.`);
    setDeletingItem(null);
  };

  const pendingCount = equipment.filter((e) => e.status === "Pending").length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-3xl dark:text-white">
            All Equipment Moderation
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Approve, reject, update, or remove fleet submissions across the
            entire marketplace ({equipment.length} total listings).
          </p>
        </div>

        {pendingCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setStatusFilter("Pending");
              setPage(1);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-[#17113B] shadow-xs hover:bg-amber-300"
          >
            <Clock className="size-3.5" />
            {pendingCount} Pending Approval{pendingCount > 1 ? "s" : ""}
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
        {/* Toolbar */}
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
              placeholder="Search equipment, owner, or city..."
              className="h-9.5 w-full rounded-xl border border-border bg-background pr-3 pl-9 text-xs text-foreground outline-none focus:border-[#301078] sm:w-68 dark:focus:border-[#A7F000]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => {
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
                    "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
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
              No equipment matches this filter
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Switch tabs or clear your search query to view all listings.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Moderation Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    <th className="px-5 py-3.5">Equipment &amp; Owner</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Rate (BDT)</th>
                    <th className="px-4 py-3.5">Qty</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Moderation &amp; Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80">
                  {paginated.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-muted">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="44px"
                              unoptimized={isUnwhitelistedImageSrc(item.image)}
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/equipment/${item.id}`}
                              className="line-clamp-1 font-heading text-sm font-bold text-foreground hover:text-[#301078] dark:hover:text-[#A7F000]"
                            >
                              {item.name}
                            </Link>
                            <p className="text-[11px] text-muted-foreground">
                              Owner: {item.owner.name} &bull; {item.location}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-md bg-[#301078]/10 px-2 py-0.5 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                          {item.category}
                        </span>
                      </td>

                      <td className="px-4 py-4 font-heading text-sm font-extrabold text-foreground tabular-nums">
                        {formatBDT(item.rentalPrice)}
                        <span className="ml-1 font-sans text-xs font-normal text-muted-foreground">
                          /{item.rentalType.toLowerCase()}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-xs font-bold text-foreground tabular-nums">
                        {item.availableQuantity}
                      </td>

                      <td className="px-4 py-4">{statusBadge(item.status)}</td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {item.status !== "Approved" && (
                            <Button
                              type="button"
                              variant="lime"
                              size="sm"
                              onClick={() => {
                                moderateEquipment(item.id, "Approved");
                                toast.success(`Approved "${item.name}".`);
                              }}
                              className="rounded-lg font-bold"
                            >
                              <Check className="size-3.5" />
                              Approve
                            </Button>
                          )}

                          {item.status !== "Rejected" && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                moderateEquipment(item.id, "Rejected");
                                toast.info(`Rejected "${item.name}".`);
                              }}
                              className="rounded-lg border-destructive/35 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <X className="size-3.5" />
                              Reject
                            </Button>
                          )}

                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            onClick={() => openEditDialog(item)}
                            title="Update equipment"
                            aria-label={`Update ${item.name}`}
                            className="rounded-lg"
                          >
                            <Pencil className="size-3.5" />
                          </Button>

                          <Link
                            href={`/equipment/${item.id}`}
                            title="View details"
                            aria-label={`View ${item.name}`}
                            className={cn(
                              buttonVariants({ variant: "outline", size: "icon-sm" }),
                              "rounded-lg"
                            )}
                          >
                            <ExternalLink className="size-3.5" />
                          </Link>

                          <Button
                            type="button"
                            variant="destructive"
                            size="icon-sm"
                            onClick={() => setDeletingItem(item)}
                            aria-label={`Delete ${item.name}`}
                            className="rounded-lg"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="divide-y divide-border lg:hidden">
              {paginated.map((item) => (
                <div key={item.id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        unoptimized={isUnwhitelistedImageSrc(item.image)}
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-heading text-sm font-bold text-foreground">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.owner.name} &bull; {item.category}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="font-heading text-sm font-extrabold text-[#301078] tabular-nums dark:text-[#A7F000]">
                          {formatBDT(item.rentalPrice)}/{item.rentalType.toLowerCase()}
                        </span>
                        {statusBadge(item.status)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.status !== "Approved" && (
                      <Button
                        type="button"
                        variant="lime"
                        size="sm"
                        onClick={() => {
                          moderateEquipment(item.id, "Approved");
                          toast.success(`Approved "${item.name}".`);
                        }}
                        className="rounded-lg font-bold"
                      >
                        Approve
                      </Button>
                    )}
                    {item.status !== "Rejected" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          moderateEquipment(item.id, "Rejected");
                          toast.info(`Rejected "${item.name}".`);
                        }}
                        className="rounded-lg text-destructive"
                      >
                        Reject
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(item)}
                      className="rounded-lg"
                    >
                      Update
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeletingItem(item)}
                      className="rounded-lg"
                    >
                      Delete
                    </Button>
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

      {/* Update Equipment Modal */}
      <Dialog
        open={Boolean(editingItem)}
        onOpenChange={(open) => !open && setEditingItem(null)}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-extrabold">
              Admin Update Listing
            </DialogTitle>
            <DialogDescription>
              Edit listing pricing (BDT), quantity, or moderation status.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">
                Equipment Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Price (৳ BDT)
                </label>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={editPrice}
                  onChange={(e) => setEditPrice(Number(e.target.value))}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm tabular-nums outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Rental Type
                </label>
                <select
                  value={editRentalType}
                  onChange={(e) =>
                    setEditRentalType(e.target.value as RentalType)
                  }
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Available Quantity
                </label>
                <input
                  type="number"
                  min={0}
                  value={editQty}
                  onChange={(e) => setEditQty(Number(e.target.value))}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm tabular-nums outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Moderation Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as EquipmentStatus)
                  }
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            <DialogFooter className="mt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingItem(null)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="lime"
                className="rounded-xl font-bold"
              >
                Save Update
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Equipment Confirmation */}
      <Dialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-extrabold">
              Delete Equipment Permanently?
            </DialogTitle>
            <DialogDescription>
              Remove{" "}
              <strong className="text-foreground">{deletingItem?.name}</strong>{" "}
              from the Rentora marketplace?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingItem(null)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              className="rounded-xl font-bold"
            >
              Delete Listing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
