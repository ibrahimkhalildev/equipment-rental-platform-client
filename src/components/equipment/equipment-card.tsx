"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Scale,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/currency";
import { isUnwhitelistedImageSrc } from "@/lib/utils";
import { useAppStore } from "@/providers/app-store-provider";
import type { Equipment } from "@/types";

interface EquipmentCardProps {
  item: Equipment;
  layout?: "grid" | "list";
  isCompared?: boolean;
  onToggleCompare?: (equipmentId: string) => void;
  className?: string;
}

export function EquipmentCard({
  item,
  layout = "grid",
  isCompared = false,
  onToggleCompare,
  className,
}: EquipmentCardProps) {
  const router = useRouter();
  const { isAuthenticated, isFavorite, toggleFavorite } = useAppStore();
  const favorited = isFavorite(item.id);

  const unitLabel =
    item.rentalType === "Daily"
      ? "day"
      : item.rentalType === "Weekly"
      ? "week"
      : "month";

  const handleViewDetails = () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to inspect equipment details and book.");
      router.push(
        `/login?redirect=${encodeURIComponent(`/equipment/${item.id}`)}`
      );
      return;
    }
    router.push(`/equipment/${item.id}`);
  };

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info("Sign in to save equipment to your favorites.");
      router.push(
        `/login?redirect=${encodeURIComponent(`/equipment/${item.id}`)}`
      );
      return;
    }
    const result = await toggleFavorite(item.id);
    if (!result.ok) {
      toast.error(result.error ?? "Could not update favorites right now.");
      return;
    }
    if (result.added) {
      toast.success(`Saved "${item.name}" to favorites`);
    } else {
      toast.info(`Removed "${item.name}" from favorites`);
    }
  };

  const availabilityBadge =
    item.availability === "Available" ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
        <CheckCircle2 className="size-3" />
        Available ({item.availableQuantity})
      </span>
    ) : item.availability === "Limited" ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#17113B] shadow-xs">
        <Clock className="size-3" />
        Limited ({item.availableQuantity} left)
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
        <XCircle className="size-3" />
        Booked Out
      </span>
    );

  if (layout === "list") {
    return (
      <article
        className={cn(
          "group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:border-[#301078]/35 hover:shadow-md sm:flex-row dark:hover:border-[#A7F000]/40",
          isCompared && "ring-2 ring-[#A7F000] border-[#301078]",
          className
        )}
      >
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted sm:w-72">
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 100vw, 288px"
            unoptimized={isUnwhitelistedImageSrc(item.image)}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute top-3 left-3">{availabilityBadge}</div>
          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            className={cn(
              "absolute top-3 right-3 flex size-8.5 cursor-pointer items-center justify-center rounded-full backdrop-blur-xs transition-all",
              favorited
                ? "bg-[#A7F000] text-[#17113B] shadow-sm"
                : "bg-white/90 text-[#17113B] hover:bg-[#A7F000] dark:bg-[#17113B]/85 dark:text-white dark:hover:bg-[#A7F000] dark:hover:text-[#17113B]"
            )}
          >
            <Heart className={cn("size-4", favorited && "fill-current")} />
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#301078]/10 px-2 py-0.5 font-semibold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                  {item.category}
                </span>
                <span className="text-muted-foreground">
                  {item.brand} &bull; {item.condition}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-semibold text-foreground tabular-nums">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {item.rating.toFixed(1)}
                <span className="font-normal text-muted-foreground">
                  ({item.reviewCount})
                </span>
              </span>
            </div>

            <h3 className="mt-2 font-heading text-xl font-bold text-foreground transition-colors group-hover:text-[#301078] dark:group-hover:text-[#A7F000]">
              {item.name}
            </h3>

            <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
              {item.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                {item.location}
              </span>
              <span>Owner: {item.owner.company ?? item.owner.name}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-4">
            <div className="flex items-baseline gap-3">
              <p className="font-heading text-2xl font-extrabold text-[#17113B] tabular-nums dark:text-white">
                {formatBDT(item.rentalPrice)}
                <span className="ml-1 font-sans text-xs font-medium text-muted-foreground">
                  / {unitLabel}
                </span>
              </p>
              <span className="text-xs text-muted-foreground tabular-nums">
                Weekly: {formatBDT(item.weeklyPrice)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {onToggleCompare && (
                <Button
                  type="button"
                  variant={isCompared ? "lime" : "outline"}
                  size="sm"
                  onClick={() => onToggleCompare(item.id)}
                  className="rounded-lg"
                >
                  <Scale className="size-3.5" />
                  {isCompared ? "Comparing" : "Compare"}
                </Button>
              )}
              <Button
                type="button"
                variant="purple"
                size="default"
                onClick={handleViewDetails}
                className="rounded-lg dark:bg-[#A7F000] dark:text-[#17113B] dark:hover:bg-[#94D600]"
              >
                View Details
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#301078]/35 hover:shadow-lg dark:hover:border-[#A7F000]/40",
        isCompared && "ring-2 ring-[#A7F000] border-[#301078]",
        className
      )}
    >
      {/* Uniform 16:10 Equipment Media */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          unoptimized={isUnwhitelistedImageSrc(item.image)}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17113B]/55 via-transparent to-transparent" />

        {/* Top-Left: Availability Status Badge */}
        <div className="absolute top-3 left-3">{availabilityBadge}</div>

        {/* Top-Right: Favorite + Optional Compare */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(item.id);
              }}
              title={isCompared ? "Remove from compare" : "Add to compare"}
              aria-label={isCompared ? "Remove from compare" : "Add to compare"}
              className={cn(
                "flex size-8.5 cursor-pointer items-center justify-center rounded-full backdrop-blur-xs transition-all",
                isCompared
                  ? "bg-[#301078] text-[#A7F000] shadow-sm ring-2 ring-[#A7F000]"
                  : "bg-white/90 text-[#17113B] hover:bg-[#301078] hover:text-[#A7F000] dark:bg-[#17113B]/85 dark:text-white"
              )}
            >
              <Scale className="size-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            className={cn(
              "flex size-8.5 cursor-pointer items-center justify-center rounded-full backdrop-blur-xs transition-all",
              favorited
                ? "bg-[#A7F000] text-[#17113B] shadow-sm"
                : "bg-white/90 text-[#17113B] hover:bg-[#A7F000] dark:bg-[#17113B]/85 dark:text-white dark:hover:bg-[#A7F000] dark:hover:text-[#17113B]"
            )}
          >
            <Heart className={cn("size-4", favorited && "fill-current")} />
          </button>
        </div>

        {/* Bottom-Left: Category Pill */}
        <span className="absolute bottom-3 left-3 rounded-lg bg-[#17113B]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
          {item.category}
        </span>
      </div>

      {/* Equal-Height Content Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate font-medium text-[#301078] dark:text-[#A7F000]">
            {item.brand} &bull; {item.condition}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-foreground tabular-nums">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {item.rating.toFixed(1)}
            <span className="font-normal text-muted-foreground">
              ({item.reviewCount})
            </span>
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] font-heading text-lg leading-snug font-bold text-foreground transition-colors group-hover:text-[#301078] dark:group-hover:text-[#A7F000]">
          {item.name}
        </h3>

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-[#301078] dark:text-[#A7F000]" />
            <span className="truncate">{item.location}</span>
          </span>
          <p className="shrink-0 font-heading text-lg font-extrabold text-[#17113B] tabular-nums dark:text-white">
            {formatBDT(item.rentalPrice)}
            <span className="ml-0.5 font-sans text-xs font-medium text-muted-foreground">
              /{unitLabel}
            </span>
          </p>
        </div>

        {/* Full-Width Consistent View Details CTA */}
        <div className="mt-auto pt-4">
          <Button
            type="button"
            variant="purple"
            size="default"
            onClick={handleViewDetails}
            className="w-full rounded-xl dark:bg-[#A7F000] dark:text-[#17113B] dark:hover:bg-[#94D600]"
          >
            View Details
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
