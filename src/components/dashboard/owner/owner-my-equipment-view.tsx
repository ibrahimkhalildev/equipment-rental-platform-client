"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Loader2,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  deleteEquipmentAction,
  updateEquipmentAction,
} from "@/actions/dashboard-actions";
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
import type { Equipment, EquipmentStatus, RentalType } from "@/types";

const PAGE_SIZE = 6;
type StatusTab = "All" | EquipmentStatus;

const STATUS_TABS: StatusTab[] = ["All", "Approved", "Pending", "Rejected"];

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

interface OwnerMyEquipmentViewProps {
  initialItems: Equipment[];
  apiError?: string;
}

export function OwnerMyEquipmentView({
  initialItems,
  apiError,
}: OwnerMyEquipmentViewProps) {
  const router = useRouter();
  const [itemOverrides, setItemOverrides] = React.useState<
    Record<string, Equipment>
  >({});
  const [removedIds, setRemovedIds] = React.useState<string[]>([]);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<StatusTab>("All");
  const [page, setPage] = React.useState(1);

  const [editingItem, setEditingItem] = React.useState<Equipment | null>(null);
  const [editName, setEditName] = React.useState("");
  const [editLocation, setEditLocation] = React.useState("");
  const [editPrice, setEditPrice] = React.useState(0);
  const [editRentalType, setEditRentalType] = React.useState<RentalType>("Daily");
  const [editQty, setEditQty] = React.useState(1);
  const [savingEdit, setSavingEdit] = React.useState(false);

  const [deletingItem, setDeletingItem] = React.useState<Equipment | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const items = React.useMemo(
    () =>
      initialItems
        .filter((eq) => !removedIds.includes(eq.id))
        .map((eq) => itemOverrides[eq.id] ?? eq),
    [initialItems, removedIds, itemOverrides]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((eq) => {
      if (statusFilter !== "All" && eq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        eq.name.toLowerCase().includes(q) ||
        eq.category.toLowerCase().includes(q) ||
        eq.location.toLowerCase().includes(q) ||
        eq.brand.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openEditDialog = (item: Equipment) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditLocation(item.location);
    setEditPrice(item.rentalPrice);
    setEditRentalType(item.rentalType);
    setEditQty(item.availableQuantity);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || savingEdit) return;
    if (!editName.trim() || editPrice < 100 || editQty < 0) {
      toast.error("Provide a valid name, price (≥ ৳100), and quantity.");
      return;
    }

    const nextWeekly =
      editRentalType === "Weekly" ? editPrice : Math.round(editPrice * 6);
    const nextMonthly =
      editRentalType === "Monthly" ? editPrice : Math.round(editPrice * 20);
    const nextAvailability: Equipment["availability"] =
      editQty === 0 ? "Unavailable" : editQty <= 2 ? "Limited" : "Available";

    setSavingEdit(true);
    const res = await updateEquipmentAction(editingItem.id, {
      name: editName.trim(),
      location: editLocation.trim() || editingItem.location,
      rentalPrice: editPrice,
      rentalType: editRentalType,
      weeklyPrice: nextWeekly,
      monthlyPrice: nextMonthly,
      availableQuantity: editQty,
      totalQuantity: Math.max(editingItem.totalQuantity, editQty),
      availability: nextAvailability,
    });
    setSavingEdit(false);

    if (!res.ok) {
      toast.error(res.error ?? "Failed to update equipment listing.");
      return;
    }

    const nextItem: Equipment = res.equipment ?? {
      ...editingItem,
      name: editName.trim(),
      location: editLocation.trim() || editingItem.location,
      rentalPrice: editPrice,
      rentalType: editRentalType,
      weeklyPrice: nextWeekly,
      monthlyPrice: nextMonthly,
      availableQuantity: editQty,
      totalQuantity: Math.max(editingItem.totalQuantity, editQty),
      availability: nextAvailability,
    };
    setItemOverrides((prev) => ({ ...prev, [editingItem.id]: nextItem }));
    toast.success(`Updated "${editName.trim()}".`);
    setEditingItem(null);
    router.refresh();
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem || deleting) return;
    setDeleting(true);
    const res = await deleteEquipmentAction(deletingItem.id);
    setDeleting(false);

    if (!res.ok) {
      toast.error(res.error ?? "Failed to delete equipment listing.");
      return;
    }

    setRemovedIds((prev) =>
      prev.includes(deletingItem.id) ? prev : [...prev, deletingItem.id]
    );
    toast.success(`Deleted "${deletingItem.name}" from your fleet.`);
    setDeletingItem(null);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-3xl dark:text-white">
            My Equipment
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage rates, live stock quantities, and moderation statuses across
            your {items.length} listed machine
            {items.length === 1 ? "" : "s"}.
          </p>
        </div>

        <Link
          href="/dashboard/owner/add-equipment"
          className={cn(
            buttonVariants({ variant: "lime", size: "default" }),
            "w-fit rounded-xl font-bold"
          )}
        >
          <PlusCircle className="size-4" />
          Add New Equipment
        </Link>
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
              placeholder="Search listings..."
              className="h-9.5 w-full rounded-xl border border-border bg-background pr-3 pl-9 text-xs text-foreground outline-none focus:border-[#301078] sm:w-64 dark:focus:border-[#A7F000]"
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
              No matching equipment found
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add a new machine or adjust your status filter above.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    <th className="px-6 py-3.5">Equipment Name</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Rental Price</th>
                    <th className="px-4 py-3.5">Available Qty</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80">
                  {paginated.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="px-6 py-4">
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
                            <p className="line-clamp-1 font-heading text-sm font-bold text-foreground">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {item.brand} &bull; {item.location}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-md bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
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
                        {item.availableQuantity} / {item.totalQuantity} units
                      </td>
                      <td className="px-4 py-4">{statusBadge(item.status)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(item)}
                            className="rounded-lg"
                          >
                            <Pencil className="size-3.5" />
                            Update
                          </Button>
                          <Link
                            href={`/equipment/${item.id}`}
                            title="View Details"
                            className={cn(
                              buttonVariants({ variant: "outline-purple", size: "sm" }),
                              "rounded-lg"
                            )}
                          >
                            <ExternalLink className="size-3.5" />
                            Details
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

            <div className="divide-y divide-border md:hidden">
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
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.category} &bull; Qty {item.availableQuantity}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="font-heading text-sm font-extrabold text-[#301078] tabular-nums dark:text-[#A7F000]">
                          {formatBDT(item.rentalPrice)}/{item.rentalType.toLowerCase()}
                        </span>
                        {statusBadge(item.status)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(item)}
                      className="flex-1 rounded-lg"
                    >
                      <Pencil className="size-3.5" />
                      Update
                    </Button>
                    <Link
                      href={`/equipment/${item.id}`}
                      className={cn(
                        buttonVariants({ variant: "outline-purple", size: "sm" }),
                        "flex-1 rounded-lg"
                      )}
                    >
                      View Details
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

      {/* Update Equipment Dialog */}
      <Dialog
        open={Boolean(editingItem)}
        onOpenChange={(open) => !open && setEditingItem(null)}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-extrabold">
              Update Equipment Listing
            </DialogTitle>
            <DialogDescription>
              Adjust pricing (BDT), stock availability, or location for this
              machine.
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

            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">
                Location
              </label>
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Price (৳)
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
                  className="h-10 w-full rounded-xl border border-border bg-background px-2.5 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Available Qty
                </label>
                <input
                  type="number"
                  min={0}
                  value={editQty}
                  onChange={(e) => setEditQty(Number(e.target.value))}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm tabular-nums outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                />
              </div>
            </div>

            <DialogFooter className="mt-2">
              <Button
                type="button"
                variant="outline"
                disabled={savingEdit}
                onClick={() => setEditingItem(null)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="lime"
                disabled={savingEdit}
                className="rounded-xl font-bold"
              >
                {savingEdit ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-extrabold">
              Delete Equipment Listing?
            </DialogTitle>
            <DialogDescription>
              This will permanently remove{" "}
              <strong className="text-foreground">{deletingItem?.name}</strong>{" "}
              from your Rentora fleet catalog.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeletingItem(null)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="rounded-xl font-bold"
            >
              {deleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Listing"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
