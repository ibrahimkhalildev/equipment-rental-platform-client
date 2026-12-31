"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock, Heart, MapPin, Star, XCircle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/providers/app-store-provider";
import type { Equipment } from "@/types";

interface EquipmentCardProps {
  item: Equipment;
  className?: string;
}

export function EquipmentCard({ item, className }: EquipmentCardProps) {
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
      router.push(`/login?redirect=${encodeURIComponent(`/equipment/${item.id}`)}`);
      return;
    }
    router.push(`/equipment/${item.id}`);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info("Sign in to save equipment to your favorites.");
      router.push(`/login?redirect=${encodeURIComponent(`/equipment/${item.id}`)}`);
      return;
    }
    const added = toggleFavorite(item.id);
    if (added) {
      toast.success(`Saved "${item.name}" to favorites`);
    } else {
      toast.info(`Removed "${item.name}" from favorites`);
    }
  };

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#301078]/35 hover:shadow-lg dark:hover:border-[#A7F000]/40",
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
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17113B]/55 via-transparent to-transparent" />

        {/* Category Pill */}
        <span className="absolute top-3 left-3 rounded-lg bg-[#17113B]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
          {item.category}
        </span>

        {/* Favorite Button */}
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

        {/* Availability Status Badge (Text + Icon, not color alone) */}
        <div className="absolute bottom-3 left-3">
          {item.availability === "Available" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              <CheckCircle2 className="size-3" />
              Available ({item.availableQuantity})
            </span>
          ) : item.availability === "Limited" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#17113B] shadow-xs">
              <Clock className="size-3" />
              Limited ({item.availableQuantity} left)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              <XCircle className="size-3" />
              Booked Out
            </span>
          )}
        </div>
      </div>

      {/* Equal-Height Content Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-[#301078] dark:text-[#A7F000]">
            {item.brand} &bull; {item.condition}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-foreground tabular-nums">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {item.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] font-heading text-lg leading-snug font-bold text-foreground transition-colors group-hover:text-[#301078] dark:group-hover:text-[#A7F000]">
          {item.name}
        </h3>

        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-[#301078] dark:text-[#A7F000]" />
          <span className="truncate">{item.location}</span>
        </div>

        {/* Footer Pinned to Bottom */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/80 pt-4">
          <div>
            <p className="font-heading text-xl font-extrabold text-[#17113B] tabular-nums dark:text-white">
              ${item.rentalPrice.toLocaleString()}
              <span className="ml-1 font-sans text-xs font-medium text-muted-foreground">
                / {unitLabel}
              </span>
            </p>
            <p className="text-[11px] text-muted-foreground">
              {item.rentalType} rate
            </p>
          </div>

          <Button
            type="button"
            variant="purple"
            size="sm"
            onClick={handleViewDetails}
            className="rounded-lg px-3.5 dark:bg-[#A7F000] dark:text-[#17113B] dark:hover:bg-[#94D600]"
          >
            View Details
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </article>
  );
}
