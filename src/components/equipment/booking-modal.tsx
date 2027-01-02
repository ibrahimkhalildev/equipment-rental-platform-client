"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Phone,
  Plus,
  StickyNote,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import {
  calculateBookingAction,
  createCheckoutSessionAction,
  type CalculateBookingResult,
} from "@/actions/marketplace-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBDT } from "@/lib/currency";
import type { Equipment, UserProfile } from "@/types";

function getIsoDateOffset(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function calculateRentalDays(startStr: string, endStr: string): number {
  if (!startStr || !endStr) return 0;
  const start = new Date(`${startStr}T00:00:00Z`);
  const end = new Date(`${endStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff + 1 : 0;
}

function calculateLocalEstimate(
  item: Equipment,
  days: number
): { perUnitCost: number; breakdownLabel: string } {
  if (days <= 0) {
    return { perUnitCost: 0, breakdownLabel: "Select valid dates" };
  }

  const dailyRate =
    item.rentalType === "Daily"
      ? item.rentalPrice
      : Math.max(1, Math.round(item.weeklyPrice / 6));

  if (days >= 30 && item.monthlyPrice > 0) {
    const months = Math.floor(days / 30);
    const remDays = days % 30;
    const cost = months * item.monthlyPrice + remDays * dailyRate;
    return {
      perUnitCost: cost,
      breakdownLabel:
        remDays > 0
          ? `${months} mo (${formatBDT(item.monthlyPrice)}) + ${remDays}d`
          : `${months} month${months > 1 ? "s" : ""} (${formatBDT(item.monthlyPrice)}/mo)`,
    };
  }

  if (days >= 7 && item.weeklyPrice > 0) {
    const weeks = Math.floor(days / 7);
    const remDays = days % 7;
    const cost = weeks * item.weeklyPrice + remDays * dailyRate;
    return {
      perUnitCost: cost,
      breakdownLabel:
        remDays > 0
          ? `${weeks} wk (${formatBDT(item.weeklyPrice)}) + ${remDays}d`
          : `${weeks} week${weeks > 1 ? "s" : ""} (${formatBDT(item.weeklyPrice)}/wk)`,
    };
  }

  return {
    perUnitCost: days * dailyRate,
    breakdownLabel: `${days} day${days > 1 ? "s" : ""} × ${formatBDT(dailyRate)}/day`,
  };
}

const bookingSchema = z
  .object({
    rentalStartDate: z.string().min(1, "Select a rental start date."),
    rentalEndDate: z.string().min(1, "Select a rental end date."),
    requiredQuantity: z
      .number()
      .int("Quantity must be a whole number.")
      .min(1, "At least 1 unit is required."),
    contactNumber: z
      .string()
      .trim()
      .min(7, "Enter a valid contact phone number."),
    deliveryAddress: z
      .string()
      .trim()
      .min(8, "Enter a complete delivery or worksite address."),
    additionalNotes: z
      .string()
      .trim()
      .max(400, "Additional notes must be 400 characters or fewer.")
      .optional(),
  })
  .refine(
    (data) => calculateRentalDays(data.rentalStartDate, data.rentalEndDate) >= 1,
    {
      message: "End date must be on or after the start date.",
      path: ["rentalEndDate"],
    }
  );

type BookingFormValues = z.infer<typeof bookingSchema>;

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Equipment;
  user: UserProfile;
}

export function BookingModal({
  open,
  onOpenChange,
  item,
  user,
}: BookingModalProps) {
  const [todayIso] = React.useState(() => getIsoDateOffset(0));
  const [defaultStart] = React.useState(() => getIsoDateOffset(1));
  const [defaultEnd] = React.useState(() => getIsoDateOffset(3));
  const [processingCheckout, setProcessingCheckout] = React.useState(false);
  const [calcState, setCalcState] = React.useState<{
    loading: boolean;
    key: string;
    data: CalculateBookingResult | null;
  }>({ loading: false, key: "", data: null });

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues: {
      rentalStartDate: defaultStart,
      rentalEndDate: defaultEnd,
      requiredQuantity: 1,
      contactNumber: user.phone || "",
      deliveryAddress: user.address || "",
      additionalNotes: "",
    },
  });

  const watchedStart = useWatch({ control, name: "rentalStartDate" }) ?? "";
  const watchedEnd = useWatch({ control, name: "rentalEndDate" }) ?? "";
  const watchedQty = useWatch({ control, name: "requiredQuantity" }) ?? 1;

  const localDays = calculateRentalDays(watchedStart, watchedEnd);
  const localEstimate = calculateLocalEstimate(item, localDays);
  const calcKey = `${item.id}|${watchedStart}|${watchedEnd}|${watchedQty}`;

  // Fetch authoritative server-side calculation & stock check from POST /api/bookings/calculate
  React.useEffect(() => {
    if (!open || localDays < 1 || watchedQty < 1) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setCalcState((prev) => ({ ...prev, loading: true }));
      void calculateBookingAction({
        equipmentId: item.id,
        rentalStartDate: watchedStart,
        rentalEndDate: watchedEnd,
        requiredQuantity: watchedQty,
      }).then((result) => {
        if (cancelled) return;
        setCalcState({
          loading: false,
          key: calcKey,
          data: result.ok ? result : null,
        });
      });
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, item.id, watchedStart, watchedEnd, watchedQty, localDays, calcKey]);

  const activeServerCalc =
    calcState.key === calcKey && calcState.data?.ok ? calcState.data : null;

  const rentalDays = activeServerCalc?.rentalDays ?? localDays;
  const totalAmount =
    activeServerCalc?.totalAmount ?? localEstimate.perUnitCost * watchedQty;
  const breakdownLabel =
    activeServerCalc?.breakdownLabel ?? localEstimate.breakdownLabel;
  const verifiedAvailableQty =
    activeServerCalc?.availableQuantity ?? item.availableQuantity;
  const stockSufficient =
    activeServerCalc?.available !== undefined
      ? activeServerCalc.available
      : verifiedAvailableQty > 0 && watchedQty <= verifiedAvailableQty;

  const updateQuantity = (nextQty: number) => {
    const safe = Math.max(1, nextQty);
    setValue("requiredQuantity", safe, { shouldValidate: true });
  };

  const onSubmit = async (values: BookingFormValues) => {
    if (values.requiredQuantity > verifiedAvailableQty) {
      toast.error(
        `Only ${verifiedAvailableQty} unit(s) available for ${item.name}.`
      );
      return;
    }

    const days = calculateRentalDays(
      values.rentalStartDate,
      values.rentalEndDate
    );
    if (days < 1) {
      toast.error("Rental end date must be on or after the start date.");
      return;
    }

    setProcessingCheckout(true);
    try {
      const checkoutRes = await createCheckoutSessionAction({
        equipmentId: item.id,
        rentalStartDate: values.rentalStartDate,
        rentalEndDate: values.rentalEndDate,
        requiredQuantity: values.requiredQuantity,
        contactNumber: values.contactNumber,
        deliveryAddress: values.deliveryAddress,
        additionalNotes: values.additionalNotes ?? "",
      });

      if (!checkoutRes.ok || !checkoutRes.url) {
        toast.error(
          checkoutRes.error ??
            "Unable to start Stripe Checkout right now. Please try again."
        );
        setProcessingCheckout(false);
        return;
      }

      toast.info("Redirecting to secure Stripe Checkout...");
      window.location.assign(checkoutRes.url);
    } catch {
      toast.error("Network error starting Stripe Checkout. Please try again.");
      setProcessingCheckout(false);
    }
  };

  const inputClass =
    "h-10.5 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl p-6 sm:max-w-2xl">
        <DialogHeader className="border-b border-border pb-4 text-left">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#301078]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#301078] uppercase dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
            <CreditCard className="size-3" />
            Rentora Booking &amp; Stripe Checkout
          </span>
          <DialogTitle className="mt-1 font-heading text-xl font-extrabold text-foreground sm:text-2xl">
            {item.name}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground sm:text-sm">
            Confirm rental dates, quantity, and site delivery details. Stock and
            total cost are verified via the Rentora API before Stripe Checkout
            opens.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {/* Dates Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-start-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-foreground"
              >
                <Calendar className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                Rental Start Date *
              </label>
              <input
                id="booking-start-date"
                type="date"
                min={todayIso}
                aria-invalid={Boolean(errors.rentalStartDate)}
                {...register("rentalStartDate")}
                className={cn(
                  inputClass,
                  errors.rentalStartDate && "border-destructive"
                )}
              />
              {errors.rentalStartDate && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.rentalStartDate.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="booking-end-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-foreground"
              >
                <Calendar className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                Rental End Date *
              </label>
              <input
                id="booking-end-date"
                type="date"
                min={watchedStart || todayIso}
                aria-invalid={Boolean(errors.rentalEndDate)}
                {...register("rentalEndDate")}
                className={cn(
                  inputClass,
                  errors.rentalEndDate && "border-destructive"
                )}
              />
              {errors.rentalEndDate && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.rentalEndDate.message}
                </p>
              )}
            </div>
          </div>

          {/* Quantity & Contact Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-bold text-foreground">
                  Required Quantity *
                </span>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {verifiedAvailableQty} unit(s) open
                </span>
              </div>
              <div className="flex h-10.5 items-center justify-between rounded-xl border border-border bg-background px-2">
                <button
                  type="button"
                  disabled={watchedQty <= 1}
                  onClick={() => updateQuantity(watchedQty - 1)}
                  aria-label="Decrease required quantity"
                  className="flex size-7.5 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:border-[#301078] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:border-[#A7F000]"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="font-heading text-base font-extrabold text-foreground tabular-nums">
                  {watchedQty}
                </span>
                <button
                  type="button"
                  disabled={watchedQty >= Math.max(verifiedAvailableQty, 1)}
                  onClick={() => updateQuantity(watchedQty + 1)}
                  aria-label="Increase required quantity"
                  className="flex size-7.5 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:border-[#301078] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:border-[#A7F000]"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
              {!stockSufficient && (
                <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
                  <AlertTriangle className="size-3.5" />
                  Exceeds available stock ({verifiedAvailableQty} left).
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="booking-contact-number"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-foreground"
              >
                <Phone className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                Contact Number *
              </label>
              <input
                id="booking-contact-number"
                type="tel"
                autoComplete="tel"
                placeholder="+880 1XXX-XXXXXX"
                aria-invalid={Boolean(errors.contactNumber)}
                {...register("contactNumber")}
                className={cn(
                  inputClass,
                  errors.contactNumber && "border-destructive"
                )}
              />
              {errors.contactNumber && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.contactNumber.message}
                </p>
              )}
            </div>
          </div>

          {/* Delivery Address */}
          <div>
            <label
              htmlFor="booking-delivery-address"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-foreground"
            >
              <MapPin className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
              Delivery / Site Address *
            </label>
            <input
              id="booking-delivery-address"
              type="text"
              placeholder="House / Plot, Road, Area, City"
              aria-invalid={Boolean(errors.deliveryAddress)}
              {...register("deliveryAddress")}
              className={cn(
                inputClass,
                errors.deliveryAddress && "border-destructive"
              )}
            />
            {errors.deliveryAddress && (
              <p className="mt-1 text-xs text-destructive">
                {errors.deliveryAddress.message}
              </p>
            )}
          </div>

          {/* Additional Notes */}
          <div>
            <label
              htmlFor="booking-notes"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-foreground"
            >
              <StickyNote className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
              Additional Notes (Optional)
            </label>
            <textarea
              id="booking-notes"
              rows={2}
              maxLength={400}
              placeholder="Gate access timing, operator requirements, power hookup..."
              {...register("additionalNotes")}
              className="w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20"
            />
          </div>

          {/* Live Cost & Stock Summary Box */}
          <div className="rounded-2xl bg-[#17113B] p-4 text-white sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3 text-xs">
              <span className="flex items-center gap-1.5 font-heading font-bold tracking-wide text-white/90 uppercase">
                Cost Breakdown
                {calcState.loading && (
                  <Loader2 className="size-3 animate-spin text-[#A7F000]" />
                )}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                  stockSufficient
                    ? "bg-emerald-500/20 text-[#A7F000]"
                    : "bg-red-500/25 text-red-200"
                )}
              >
                {stockSufficient ? (
                  <>
                    <CheckCircle2 className="size-3" />
                    {activeServerCalc ? "API Stock Verified" : "Stock Available"}
                  </>
                ) : (
                  <>
                    <AlertTriangle className="size-3" />
                    Insufficient Stock
                  </>
                )}
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-white/75">
                <span>Duration rate (per unit)</span>
                <span className="font-semibold text-white tabular-nums">
                  {breakdownLabel}
                </span>
              </div>
              <div className="flex items-center justify-between text-white/75">
                <span>Units requested</span>
                <span className="font-semibold text-white tabular-nums">
                  &times; {watchedQty} unit{watchedQty > 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/12 pt-3">
                <div>
                  <p className="font-semibold text-white">Total Due Today</p>
                  <p className="flex items-center gap-1 text-[11px] text-white/60">
                    <Lock className="size-3 text-[#A7F000]" />
                    Encrypted payment via Stripe Checkout
                  </p>
                </div>
                <p className="font-heading text-2xl font-extrabold text-[#A7F000] tabular-nums">
                  {formatBDT(totalAmount)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting || processingCheckout}
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="lime"
              size="lg"
              disabled={
                !stockSufficient ||
                rentalDays < 1 ||
                isSubmitting ||
                processingCheckout
              }
              className="rounded-xl font-bold"
            >
              {isSubmitting || processingCheckout ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Redirecting to Stripe...
                </>
              ) : (
                <>
                  <CreditCard className="size-4" />
                  Pay {formatBDT(totalAmount)} with Stripe
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
