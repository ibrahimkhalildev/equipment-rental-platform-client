"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BadgeCheck,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  Heart,
  Layers,
  Mail,
  MapPin,
  Package,
  Phone,
  Share2,
  ShieldCheck,
  Star,
  Tag,
  Wrench,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { EquipmentCard } from "@/components/equipment/equipment-card";
import { BookingModal } from "@/components/equipment/booking-modal";
import { formatBDT } from "@/lib/currency";
import { isUnwhitelistedImageSrc } from "@/lib/utils";
import { useAppStore } from "@/providers/app-store-provider";
import type { Equipment, RentalType, UserProfile } from "@/types";

interface EquipmentDetailViewProps {
  item: Equipment;
  user: UserProfile;
  initialFavorited: boolean;
  relatedItems: Equipment[];
}

export function EquipmentDetailSkeleton() {
  return (
    <div className="rentora-container py-10">
      <div className="h-5 w-64 animate-pulse rounded-md bg-muted" />
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="aspect-[16/10] w-full animate-pulse rounded-3xl bg-muted" />
          <div className="h-32 animate-pulse rounded-2xl bg-muted" />
          <div className="h-44 animate-pulse rounded-2xl bg-muted" />
        </div>
        <div className="lg:col-span-5">
          <div className="h-[460px] animate-pulse rounded-3xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

export function EquipmentDetailView({
  item,
  user,
  initialFavorited,
  relatedItems,
}: EquipmentDetailViewProps) {
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const { isFavorite, isHydrated, toggleFavorite } = useAppStore();

  const [activeImageIdx, setActiveImageIdx] = React.useState(0);
  const [selectedPlan, setSelectedPlan] = React.useState<RentalType>(
    item.rentalType || "Daily"
  );
  const [bookingOpen, setBookingOpen] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [localFavorited, setLocalFavorited] = React.useState(initialFavorited);
  const [togglingFav, setTogglingFav] = React.useState(false);
  const cancelledToastHandledRef = React.useRef(false);

  const paymentQuery = searchParams.get("payment");
  React.useEffect(() => {
    if (paymentQuery === "cancelled" && !cancelledToastHandledRef.current) {
      cancelledToastHandledRef.current = true;
      toast.info("Stripe checkout cancelled — no payment was charged.");
      const url = new URL(window.location.href);
      url.searchParams.delete("payment");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
  }, [paymentQuery]);

  const images =
    item.gallery && item.gallery.length > 0 ? item.gallery : [item.image];
  const safeImageIdx = activeImageIdx < images.length ? activeImageIdx : 0;
  const activeImageSrc = images[safeImageIdx] ?? item.image;

  const favorited = isHydrated ? isFavorite(item.id) : localFavorited;
  const isApproved = item.status === "Approved";
  const canBook =
    isApproved && item.availableQuantity > 0 && item.availability !== "Unavailable";
  const stockRatio =
    item.totalQuantity > 0
      ? Math.min(100, Math.round((item.availableQuantity / item.totalQuantity) * 100))
      : 0;

  const ownerInitials = item.owner.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const dailyRate =
    item.rentalType === "Daily"
      ? item.rentalPrice
      : Math.round(item.weeklyPrice / 6);

  const pricingTiers: {
    id: RentalType;
    label: string;
    price: number;
    unit: string;
    note: string;
  }[] = [
    {
      id: "Daily",
      label: "Daily",
      price: dailyRate,
      unit: "/ day",
      note: "Ideal for short shoots & quick site tasks",
    },
    {
      id: "Weekly",
      label: "Weekly",
      price: item.weeklyPrice,
      unit: "/ week",
      note: "Save on multi-day continuous schedules",
    },
    {
      id: "Monthly",
      label: "Monthly",
      price: item.monthlyPrice,
      unit: "/ month",
      note: "Lowest rate for extended contracts",
    },
  ];

  const activeTier =
    pricingTiers.find((t) => t.id === selectedPlan) ?? pricingTiers[0];

  const handleToggleFavorite = async () => {
    if (togglingFav) return;
    setTogglingFav(true);
    const result = await toggleFavorite(item.id);
    setTogglingFav(false);

    if (!result.ok) {
      toast.error(result.error ?? "Could not update favorites right now.");
      return;
    }

    setLocalFavorited(result.added);
    if (result.added) {
      toast.success(`Saved "${item.name}" to your Favorites`);
    } else {
      toast.info(`Removed "${item.name}" from Favorites`);
    }
  };

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      toast.success("Equipment link copied to clipboard");
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("Could not copy link automatically.");
    }
  };

  const availabilityPill =
    item.availability === "Available" ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/95 px-3 py-1 text-xs font-bold text-white shadow-sm">
        <CheckCircle2 className="size-3.5" />
        Available ({item.availableQuantity} open)
      </span>
    ) : item.availability === "Limited" ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/95 px-3 py-1 text-xs font-bold text-[#17113B] shadow-sm">
        <Clock className="size-3.5" />
        Limited Stock ({item.availableQuantity} left)
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/95 px-3 py-1 text-xs font-bold text-white shadow-sm">
        <XCircle className="size-3.5" />
        Currently Booked Out
      </span>
    );

  return (
    <div className="bg-[#F5F5F8] pb-20 dark:bg-[#0E0A21]">
      {/* Breadcrumb & Quick Actions Strip */}
      <div className="border-b border-border bg-white dark:bg-[#140F33]">
        <div className="rentora-container flex flex-wrap items-center justify-between gap-3 py-3.5">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
          >
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="size-3.5 shrink-0" />
            <Link href="/equipment" className="hover:text-foreground">
              All Equipment
            </Link>
            <ChevronRight className="size-3.5 shrink-0" />
            <Link
              href={`/equipment?category=${encodeURIComponent(item.category)}`}
              className="hover:text-foreground"
            >
              {item.category}
            </Link>
            <ChevronRight className="size-3.5 shrink-0" />
            <span className="truncate font-semibold text-foreground">
              {item.name}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[#301078] dark:hover:border-[#A7F000]"
            >
              {copiedLink ? (
                <>
                  <Check className="size-3.5 text-emerald-600 dark:text-[#A7F000]" />
                  Copied
                </>
              ) : (
                <>
                  <Share2 className="size-3.5" />
                  Share
                </>
              )}
            </button>

            <motion.button
              type="button"
              disabled={togglingFav}
              whileTap={prefersReduced ? undefined : { scale: 0.92 }}
              onClick={handleToggleFavorite}
              aria-pressed={favorited}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors",
                favorited
                  ? "border-[#301078] bg-[#A7F000] text-[#17113B]"
                  : "border-border bg-background text-foreground hover:border-[#301078] dark:hover:border-[#A7F000]"
              )}
            >
              <Heart className={cn("size-3.5", favorited && "fill-current")} />
              {favorited ? "Saved" : "Favorite"}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Main 12-Column Detail Layout */}
      <div className="rentora-container mt-8">
        {!isApproved && (
          <div
            role="status"
            className={cn(
              "mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-sm",
              item.status === "Pending"
                ? "border-amber-400/50 bg-amber-400/12 text-amber-950 dark:text-amber-200"
                : "border-destructive/40 bg-destructive/10 text-destructive"
            )}
          >
            <div className="flex items-center gap-2.5">
              {item.status === "Pending" ? (
                <Clock className="size-4.5 shrink-0" />
              ) : (
                <XCircle className="size-4.5 shrink-0" />
              )}
              <p className="font-medium">
                {item.status === "Pending"
                  ? "This listing is currently Pending Admin Approval. Customers cannot book it until an administrator approves it."
                  : "This listing has been Rejected by moderation and is hidden from public catalog bookings."}
              </p>
            </div>
            <span className="rounded-full bg-background/80 px-2.5 py-0.5 text-xs font-bold uppercase">
              Status: {item.status}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN (7 cols): Gallery, Description, Specs, Terms, Owner */}
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#17113B]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeImageSrc}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="relative size-full"
                  >
                    <Image
                      src={activeImageSrc}
                      alt={item.name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      unoptimized={isUnwhitelistedImageSrc(activeImageSrc)}
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17113B]/65 via-transparent to-transparent" />

                <div className="absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2">
                  {availabilityPill}
                  <span className="rounded-full bg-[#17113B]/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                    {item.condition}
                  </span>
                </div>

                <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#17113B]/80 px-2.5 py-1 font-semibold backdrop-blur-xs">
                    <Layers className="size-3.5 text-[#A7F000]" />
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#17113B]/80 px-2.5 py-1 font-semibold tabular-nums backdrop-blur-xs">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    {item.rating.toFixed(1)} ({item.reviewCount} reviews)
                  </span>
                </div>
              </div>

              {images.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto border-t border-border p-3.5">
                  {images.map((imgSrc, idx) => {
                    const isActive = idx === safeImageIdx;
                    return (
                      <button
                        key={`${imgSrc}-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={`View photo ${idx + 1} of ${item.name}`}
                        className={cn(
                          "relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all",
                          isActive
                            ? "border-[#301078] ring-2 ring-[#301078]/20 dark:border-[#A7F000] dark:ring-[#A7F000]/25"
                            : "border-transparent opacity-70 hover:opacity-100"
                        )}
                      >
                        <Image
                          src={imgSrc}
                          alt={`${item.name} view ${idx + 1}`}
                          fill
                          sizes="96px"
                          unoptimized={isUnwhitelistedImageSrc(imgSrc)}
                          className="object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md bg-[#301078]/10 px-2.5 py-1 font-bold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                  {item.category}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
                  <MapPin className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                  {item.location}
                </span>
              </div>

              <h1 className="mt-3 font-heading text-2xl leading-tight font-extrabold tracking-tight text-foreground sm:text-3xl">
                {item.name}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {item.description}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: Tag, label: "Brand", value: item.brand },
                  { icon: Wrench, label: "Model", value: item.model },
                  { icon: ShieldCheck, label: "Condition", value: item.condition },
                  {
                    icon: Package,
                    label: "Available Qty",
                    value: `${item.availableQuantity} / ${item.totalQuantity} units`,
                  },
                ].map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div
                      key={spec.label}
                      className="rounded-2xl border border-border bg-[#F5F5F8]/80 p-3.5 dark:bg-[#1A1340]/75"
                    >
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                        <Icon className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                        {spec.label}
                      </span>
                      <p className="mt-1.5 truncate font-heading text-sm font-bold text-foreground tabular-nums">
                        {spec.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
              <div className="flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                  <FileText className="size-5" />
                </span>
                <div>
                  <h2 className="font-heading text-lg font-extrabold text-foreground uppercase sm:text-xl">
                    Rental Terms &amp; Conditions
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Owner-documented guidelines verified prior to listing approval
                  </p>
                </div>
              </div>

              <ul className="mt-5 space-y-3">
                {item.rentalTerms.map((term) => (
                  <li
                    key={term}
                    className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-[#F5F5F8]/70 px-4 py-3 text-xs leading-relaxed text-foreground sm:text-sm dark:bg-[#1A1340]/60"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-[#301078] font-heading text-base font-extrabold text-[#A7F000]">
                    {ownerInitials}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-lg font-extrabold text-foreground">
                        {item.owner.company || item.owner.name}
                      </h2>
                      {item.owner.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-[#A7F000]">
                          <BadgeCheck className="size-3.5" />
                          Verified Owner
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Managed by <strong className="text-foreground">{item.owner.name}</strong> &bull;{" "}
                      <span className="inline-flex items-center gap-1 font-semibold text-foreground tabular-nums">
                        <Star className="size-3 fill-amber-400 text-amber-400" />
                        {item.owner.rating.toFixed(1)}
                      </span>{" "}
                      &bull; Replies {item.owner.responseTime.toLowerCase()}
                    </p>
                  </div>
                </div>

                <Link
                  href="/contact"
                  className={cn(
                    buttonVariants({ variant: "outline-purple", size: "sm" }),
                    "rounded-xl"
                  )}
                >
                  Ask Dispatch
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2">
                <a
                  href={`tel:${item.owner.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs transition-colors hover:border-[#301078] dark:hover:border-[#A7F000]"
                >
                  <Phone className="size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase">
                      Owner Phone
                    </p>
                    <p className="font-heading font-bold text-foreground tabular-nums">
                      {item.owner.phone}
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${item.owner.email}`}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs transition-colors hover:border-[#301078] dark:hover:border-[#A7F000]"
                >
                  <Mail className="size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase">
                      Owner Email
                    </p>
                    <p className="truncate font-semibold text-foreground">
                      {item.owner.email}
                    </p>
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Sticky Pricing, Stock Meter & Book Now Rail */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-lg">
              <div className="bg-gradient-to-br from-[#301078] via-[#260C62] to-[#17113B] p-6 text-white">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-white/70">
                      {activeTier.label} Rental Rate ({item.rentalType} Listing)
                    </p>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <motion.span
                        key={activeTier.price}
                        initial={prefersReduced ? false : { opacity: 0.5, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="font-heading text-4xl font-extrabold text-[#A7F000] tabular-nums"
                      >
                        {formatBDT(activeTier.price)}
                      </motion.span>
                      <span className="text-sm font-medium text-white/75">
                        {activeTier.unit}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/75">{activeTier.note}</p>
                  </div>

                  <span className="rounded-xl bg-white/12 px-3 py-1.5 text-right text-[11px] font-semibold text-white">
                    <span className="block text-[10px] text-white/65">Location</span>
                    {item.location.split(",")[0]}
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="Compare rental rate tiers"
                  className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#17113B]/70 p-1"
                >
                  {pricingTiers.map((tier) => {
                    const active = selectedPlan === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedPlan(tier.id)}
                        className={cn(
                          "relative cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors",
                          active
                            ? "text-[#17113B]"
                            : "text-white/75 hover:text-white"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="detailTierPill"
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 420, damping: 30 }
                            }
                            className="absolute inset-0 rounded-lg bg-[#A7F000]"
                          />
                        )}
                        <span className="relative z-10">{tier.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-5 p-6">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">
                      Live Available Quantity
                    </span>
                    <span className="font-heading font-extrabold text-[#301078] tabular-nums dark:text-[#A7F000]">
                      {item.availableQuantity} of {item.totalQuantity} units ready
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      style={{ width: `${stockRatio}%` }}
                      className={cn(
                        "h-full rounded-full transition-all",
                        stockRatio > 40
                          ? "bg-emerald-500 dark:bg-[#A7F000]"
                          : stockRatio > 0
                          ? "bg-amber-400"
                          : "bg-destructive"
                      )}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  {pricingTiers.map((tier) => (
                    <div
                      key={tier.id}
                      className={cn(
                        "rounded-xl border p-2.5 transition-colors",
                        selectedPlan === tier.id
                          ? "border-[#301078] bg-[#301078]/6 dark:border-[#A7F000] dark:bg-[#A7F000]/10"
                          : "border-border bg-background/60"
                      )}
                    >
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">
                        {tier.label}
                      </p>
                      <p className="mt-0.5 font-heading text-sm font-extrabold text-foreground tabular-nums">
                        {formatBDT(tier.price)}
                      </p>
                    </div>
                  ))}
                </div>

                {item.bookedDates && item.bookedDates.length > 0 && (
                  <div className="rounded-xl border border-border bg-[#F5F5F8] p-3.5 text-xs dark:bg-[#1A1340]">
                    <p className="flex items-center gap-1.5 font-bold text-foreground">
                      <CalendarCheck2 className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                      Upcoming Reserved Dates
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {item.bookedDates.map((d) => (
                        <span
                          key={d}
                          className="rounded-md bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  <Button
                    type="button"
                    variant="lime"
                    size="lg"
                    disabled={!canBook}
                    onClick={() => setBookingOpen(true)}
                    className="h-12 w-full rounded-xl text-sm font-bold shadow-md"
                  >
                    <CreditCard className="size-4.5" />
                    {canBook
                      ? "Book Now"
                      : item.status === "Pending"
                      ? "Awaiting Admin Approval"
                      : item.status === "Rejected"
                      ? "Listing Rejected"
                      : "Currently Unavailable"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline-purple"
                    size="lg"
                    disabled={togglingFav}
                    onClick={handleToggleFavorite}
                    className="h-11 w-full rounded-xl"
                  >
                    <Heart
                      className={cn(
                        "size-4",
                        favorited && "fill-current text-[#301078] dark:text-[#A7F000]"
                      )}
                    />
                    {favorited ? "Saved in Favorites" : "Save to Favorites"}
                  </Button>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-4 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                    Stripe BDT Checkout
                  </span>
                  <span>Live Stock Verification</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Approved Equipment */}
        {relatedItems.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground uppercase">
                  Similar Equipment in {item.category}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Other admin-approved machines ready for booking
                </p>
              </div>
              <Link
                href={`/equipment?category=${encodeURIComponent(item.category)}`}
                className="text-xs font-bold text-[#301078] hover:underline dark:text-[#A7F000]"
              >
                View All
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedItems.map((rel) => (
                <EquipmentCard key={rel.id} item={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Booking & Stripe Checkout Modal */}
      <BookingModal
        open={bookingOpen}
        onOpenChange={setBookingOpen}
        item={item}
        user={user}
      />
    </div>
  );
}
