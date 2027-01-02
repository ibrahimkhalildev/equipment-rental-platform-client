"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  Loader2,
  MapPin,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { removeFavoriteAction } from "@/actions/marketplace-actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatBDT } from "@/lib/currency";
import { isUnwhitelistedImageSrc } from "@/lib/utils";
import { useAppStore } from "@/providers/app-store-provider";
import type { Equipment } from "@/types";

interface CustomerFavoritesViewProps {
  initialItems: Equipment[];
  apiError?: string;
}

export function CustomerFavoritesView({
  initialItems,
  apiError,
}: CustomerFavoritesViewProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { syncFavoriteIds } = useAppStore();
  const [removedIds, setRemovedIds] = React.useState<string[]>([]);
  const [removingId, setRemovingId] = React.useState<string | null>(null);

  const items = React.useMemo(
    () => initialItems.filter((item) => !removedIds.includes(item.id)),
    [initialItems, removedIds]
  );

  const handleRemove = async (id: string, name: string) => {
    if (removingId) return;
    setRemovingId(id);
    const res = await removeFavoriteAction(id);
    setRemovingId(null);

    if (!res.ok) {
      toast.error(res.error ?? "Failed to remove favorite.");
      return;
    }

    const next = items.filter((i) => i.id !== id);
    setRemovedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    syncFavoriteIds(res.favoriteIds ?? next.map((i) => i.id));
    toast.info(`Removed "${name}" from your Favorites.`);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-3xl dark:text-white">
            Saved Favorites
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Compare your shortlisted equipment and jump straight to booking when
            your schedule is locked.
          </p>
        </div>

        <Link
          href="/equipment"
          className={cn(
            buttonVariants({ variant: "lime", size: "default" }),
            "w-fit rounded-xl font-bold"
          )}
        >
          Discover More Gear
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {apiError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
              <Heart className="size-7" />
            </span>
            <h2 className="mt-4 font-heading text-xl font-extrabold text-foreground">
              No Saved Equipment Yet
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Tap the heart icon on any Rentora listing to shortlist machines
              here for quick comparison and booking.
            </p>
            <Link
              href="/equipment"
              className={cn(
                buttonVariants({ variant: "lime", size: "lg" }),
                "mt-6 rounded-xl font-bold"
              )}
            >
              Browse All Equipment
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    <th className="px-6 py-3.5">Equipment</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Rental Rate</th>
                    <th className="px-4 py-3.5">Availability</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.tr
                        key={item.id}
                        layout={!prefersReduced}
                        initial={prefersReduced ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
                        transition={{ duration: 0.2 }}
                        className="transition-colors hover:bg-muted/35"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="48px"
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
                              <p className="mt-0.5 text-[11px] text-muted-foreground">
                                {item.brand} &bull; {item.condition}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="rounded-md bg-[#301078]/10 px-2.5 py-1 text-xs font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                            {item.category}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="size-3.5 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                            {item.location}
                          </span>
                        </td>
                        <td className="px-4 py-4 font-heading text-sm font-extrabold text-foreground tabular-nums">
                          {formatBDT(item.rentalPrice)}
                          <span className="ml-1 font-sans text-xs font-normal text-muted-foreground">
                            / {item.rentalType.toLowerCase()}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          {item.availability === "Available" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-[#A7F000]">
                              <CheckCircle2 className="size-3" />
                              Available ({item.availableQuantity})
                            </span>
                          ) : item.availability === "Limited" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                              <Clock className="size-3" />
                              Limited ({item.availableQuantity})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-0.5 text-[11px] font-bold text-destructive">
                              <XCircle className="size-3" />
                              Unavailable
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <Link
                              href={`/equipment/${item.id}`}
                              className={cn(
                                buttonVariants({ variant: "purple", size: "sm" }),
                                "rounded-lg dark:bg-[#A7F000] dark:text-[#17113B] dark:hover:bg-[#94D600]"
                              )}
                            >
                              View Details
                              <ExternalLink className="size-3.5" />
                            </Link>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              disabled={removingId === item.id}
                              onClick={() => handleRemove(item.id, item.name)}
                              aria-label={`Remove ${item.name} from favorites`}
                              className="rounded-lg"
                            >
                              {removingId === item.id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="size-3.5" />
                              )}
                              Remove
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-border md:hidden">
              {items.map((item) => (
                <div key={item.id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        unoptimized={isUnwhitelistedImageSrc(item.image)}
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-heading text-sm font-bold text-foreground">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.location}
                      </p>
                      <p className="mt-1 font-heading text-sm font-extrabold text-[#301078] tabular-nums dark:text-[#A7F000]">
                        {formatBDT(item.rentalPrice)} / {item.rentalType.toLowerCase()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/equipment/${item.id}`}
                      className={cn(
                        buttonVariants({ variant: "purple", size: "sm" }),
                        "flex-1 rounded-lg dark:bg-[#A7F000] dark:text-[#17113B]"
                      )}
                    >
                      View Details
                    </Link>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={removingId === item.id}
                      onClick={() => handleRemove(item.id, item.name)}
                      className="rounded-lg"
                    >
                      <Trash2 className="size-3.5" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
