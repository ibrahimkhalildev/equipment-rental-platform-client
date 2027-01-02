"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  ImagePlus,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  UploadCloud,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { createEquipmentAction } from "@/actions/dashboard-actions";
import { Button } from "@/components/ui/button";
import { EQUIPMENT_CATEGORIES } from "@/data/mock-data";
import { formatBDT } from "@/lib/currency";
import type { Equipment, EquipmentCategory, RentalType, UserProfile } from "@/types";

const CONDITION_OPTIONS: Equipment["condition"][] = [
  "Like New",
  "Excellent",
  "Good",
  "Heavy-Duty Ready",
];

const RENTAL_TYPE_OPTIONS: RentalType[] = ["Daily", "Weekly", "Monthly"];

const addEquipmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(4, "Equipment name must be at least 4 characters."),
  description: z
    .string()
    .trim()
    .min(20, "Provide a clear description (at least 20 characters)."),
  category: z.enum([
    "Construction Equipment",
    "Photography Equipment",
    "Vehicles & Transportation",
    "Agriculture Equipment",
    "Electronics",
    "Event Equipment",
  ]),
  location: z
    .string()
    .trim()
    .min(3, "Specify the equipment location or city hub."),
  rentalPrice: z
    .number({ message: "Enter a valid BDT rental price." })
    .min(100, "Rental price must be at least ৳100."),
  rentalType: z.enum(["Daily", "Weekly", "Monthly"]),
  availableQuantity: z
    .number({ message: "Enter available stock count." })
    .int("Quantity must be a whole number.")
    .min(1, "At least 1 unit is required."),
  condition: z.enum(["Like New", "Excellent", "Good", "Heavy-Duty Ready"]),
  brand: z.string().trim().min(2, "Brand is required."),
  model: z.string().trim().min(1, "Model identifier is required."),
  image: z
    .string()
    .trim()
    .min(1, "Upload an image via imgbb or provide a valid image URL.")
    .refine(
      (val) => {
        if (val.startsWith("/")) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      },
      {
        message:
          "Enter a valid http(s):// image URL, a local /images/... path, or upload via imgbb.",
      }
    ),
  rentalTermsText: z
    .string()
    .trim()
    .min(10, "Add at least one rental term or condition."),
});

type AddEquipmentValues = z.infer<typeof addEquipmentSchema>;

export function OwnerAddEquipmentView({ user }: { user: UserProfile }) {
  const router = useRouter();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [imageMode, setImageMode] = React.useState<"upload" | "url">("upload");
  const [uploading, setUploading] = React.useState(false);
  const [uploadedName, setUploadedName] = React.useState<string | null>(null);
  const [failedPreviewUrl, setFailedPreviewUrl] = React.useState<string | null>(
    null
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<AddEquipmentValues>({
    resolver: zodResolver(addEquipmentSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      description: "",
      category: EQUIPMENT_CATEGORIES[0] as EquipmentCategory,
      location: "Dhaka Industrial Hub",
      rentalPrice: 8500,
      rentalType: "Daily",
      availableQuantity: 2,
      condition: "Excellent",
      brand: "",
      model: "",
      image: "",
      rentalTermsText:
        "Pre-handover inspection checklist signed by both parties.\nReturn equipment clean and in verified working condition.",
    },
  });

  const watchedName = useWatch({ control, name: "name" }) ?? "";
  const watchedCategory = useWatch({ control, name: "category" }) ?? EQUIPMENT_CATEGORIES[0];
  const watchedLocation = useWatch({ control, name: "location" }) ?? "";
  const watchedPrice = useWatch({ control, name: "rentalPrice" }) ?? 0;
  const watchedType = useWatch({ control, name: "rentalType" }) ?? "Daily";
  const watchedQty = useWatch({ control, name: "availableQuantity" }) ?? 1;
  const watchedCondition = useWatch({ control, name: "condition" }) ?? "Excellent";
  const watchedBrand = useWatch({ control, name: "brand" }) ?? "";
  const watchedImage = useWatch({ control, name: "image" }) ?? "";

  const handleImgbbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Only JPG, PNG, WebP, or GIF images are supported.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload/imgbb", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        toast.error(
          data.error ?? "imgbb upload failed. Try pasting a direct image URL."
        );
        return;
      }
      setValue("image", data.url, { shouldValidate: true, shouldDirty: true });
      clearErrors("image");
      setUploadedName(file.name);
      setFailedPreviewUrl(null);
      toast.success("Equipment image uploaded via imgbb.");
    } catch {
      toast.error("Network error uploading photo. You can also paste an image URL.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (values: AddEquipmentValues) => {
    const parsedTerms = values.rentalTermsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const result = await createEquipmentAction({
      name: values.name,
      description: values.description,
      category: values.category,
      location: values.location,
      rentalPrice: values.rentalPrice,
      rentalType: values.rentalType,
      availableQuantity: values.availableQuantity,
      condition: values.condition,
      brand: values.brand,
      model: values.model,
      image: values.image,
      rentalTerms: parsedTerms,
    });

    if (!result.ok) {
      toast.error(result.error ?? "Unable to publish listing right now.");
      return;
    }

    toast.success(
      `"${result.equipment?.name ?? values.name}" submitted! Status set to Pending admin approval.`
    );
    router.push("/dashboard/owner/my-equipment");
    router.refresh();
  };

  const inputClass =
    "h-10.5 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-3xl dark:text-white">
            Add New Equipment
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish a machine to Rentora with BDT pricing and imgbb imagery. New
            listings start in <strong>Pending</strong> status for admin review.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-800 dark:text-amber-300">
          <Clock className="size-3.5" />
          Default Status: Pending
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Form (8 cols) */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7 lg:col-span-8"
        >
          {/* Basic Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="eq-name"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Equipment Name *
              </label>
              <input
                id="eq-name"
                type="text"
                placeholder="e.g. Caterpillar 320GC 20-Ton Hydraulic Excavator"
                {...register("name")}
                className={cn(inputClass, errors.name && "border-destructive")}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="eq-category"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Category *
              </label>
              <select
                id="eq-category"
                {...register("category")}
                className={inputClass}
              >
                {EQUIPMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="eq-location"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Location / Hub *
              </label>
              <input
                id="eq-location"
                type="text"
                placeholder="e.g. Tejgaon Industrial Area, Dhaka"
                {...register("location")}
                className={cn(
                  inputClass,
                  errors.location && "border-destructive"
                )}
              />
              {errors.location && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.location.message}
                </p>
              )}
            </div>
          </div>

          {/* Pricing & Quantity */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="eq-price"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Rental Price (BDT ৳) *
              </label>
              <input
                id="eq-price"
                type="number"
                min={100}
                step={100}
                {...register("rentalPrice", { valueAsNumber: true })}
                className={cn(
                  inputClass,
                  "tabular-nums",
                  errors.rentalPrice && "border-destructive"
                )}
              />
              {errors.rentalPrice && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.rentalPrice.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="eq-rental-type"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Rental Type *
              </label>
              <select
                id="eq-rental-type"
                {...register("rentalType")}
                className={inputClass}
              >
                {RENTAL_TYPE_OPTIONS.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="eq-qty"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Available Quantity *
              </label>
              <input
                id="eq-qty"
                type="number"
                min={1}
                {...register("availableQuantity", { valueAsNumber: true })}
                className={cn(
                  inputClass,
                  "tabular-nums",
                  errors.availableQuantity && "border-destructive"
                )}
              />
              {errors.availableQuantity && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.availableQuantity.message}
                </p>
              )}
            </div>
          </div>

          {/* Condition, Brand, Model */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="eq-condition"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Condition *
              </label>
              <select
                id="eq-condition"
                {...register("condition")}
                className={inputClass}
              >
                {CONDITION_OPTIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="eq-brand"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Brand *
              </label>
              <input
                id="eq-brand"
                type="text"
                placeholder="e.g. Caterpillar, JCB, CinePro"
                {...register("brand")}
                className={cn(inputClass, errors.brand && "border-destructive")}
              />
              {errors.brand && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.brand.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="eq-model"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Model *
              </label>
              <input
                id="eq-model"
                type="text"
                placeholder="e.g. 320GC Tier-4"
                {...register("model")}
                className={cn(inputClass, errors.model && "border-destructive")}
              />
              {errors.model && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.model.message}
                </p>
              )}
            </div>
          </div>

          {/* Equipment Image Upload via imgbb OR URL */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-foreground">
                Equipment Image (imgbb Upload or URL) *
              </label>
              <div className="inline-flex rounded-lg border border-border bg-muted/60 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setImageMode("upload")}
                  className={cn(
                    "flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition-colors",
                    imageMode === "upload"
                      ? "bg-[#301078] text-white dark:bg-[#A7F000] dark:text-[#17113B]"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <UploadCloud className="size-3" />
                  imgbb Upload
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode("url")}
                  className={cn(
                    "flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition-colors",
                    imageMode === "url"
                      ? "bg-[#301078] text-white dark:bg-[#A7F000] dark:text-[#17113B]"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Link2 className="size-3" />
                  Direct URL
                </button>
              </div>
            </div>

            {imageMode === "upload" ? (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImgbbUpload}
                  className="sr-only"
                />
                {watchedImage && uploadedName ? (
                  <div className="flex h-12 items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/8 px-3.5 text-xs">
                    <span className="flex min-w-0 items-center gap-2">
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-[#A7F000]" />
                      <span className="truncate font-semibold text-foreground">
                        {uploadedName}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setValue("image", "", { shouldValidate: true });
                        setUploadedName(null);
                      }}
                      className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-[#301078] dark:hover:border-[#A7F000]",
                      errors.image && "border-destructive"
                    )}
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="size-4 animate-spin text-[#301078] dark:text-[#A7F000]" />
                        Uploading to imgbb...
                      </>
                    ) : (
                      <>
                        <UploadCloud className="size-4 text-[#301078] dark:text-[#A7F000]" />
                        Upload equipment photo via imgbb (JPG, PNG, WebP &bull; max 5 MB)
                      </>
                    )}
                  </button>
                )}
              </div>
            ) : (
              <input
                type="url"
                placeholder="https://i.ibb.co/your-equipment.jpg or /images/equipment/excavator-20t.jpg"
                {...register("image", {
                  onChange: () => {
                    setUploadedName(null);
                    setFailedPreviewUrl(null);
                  },
                })}
                className={cn(inputClass, errors.image && "border-destructive")}
              />
            )}
            {errors.image && (
              <p className="mt-1 text-xs text-destructive">
                {errors.image.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="eq-desc"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Equipment Description *
            </label>
            <textarea
              id="eq-desc"
              rows={3}
              placeholder="Detail capabilities, attachments included, power/fuel specs, and ideal jobsite applications..."
              {...register("description")}
              className={cn(
                "w-full rounded-xl border border-border bg-background p-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20",
                errors.description && "border-destructive"
              )}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Rental Terms & Conditions */}
          <div>
            <label
              htmlFor="eq-terms"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-foreground"
            >
              <FileText className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
              Rental Terms &amp; Conditions (one term per line) *
            </label>
            <textarea
              id="eq-terms"
              rows={3}
              {...register("rentalTermsText")}
              className={cn(
                "w-full rounded-xl border border-border bg-background p-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20",
                errors.rentalTermsText && "border-destructive"
              )}
            />
            {errors.rentalTermsText && (
              <p className="mt-1 text-xs text-destructive">
                {errors.rentalTermsText.message}
              </p>
            )}
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              variant="lime"
              size="lg"
              disabled={isSubmitting || uploading}
              className="rounded-xl font-bold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Submitting Listing...
                </>
              ) : (
                <>
                  <Plus className="size-4" />
                  Submit Equipment for Approval
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Right Live Preview & Owner Info (4 cols) */}
        <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
          {/* Live Listing Card Preview */}
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
            <div className="border-b border-border bg-muted/50 px-5 py-3">
              <p className="font-heading text-xs font-extrabold tracking-wide text-foreground uppercase">
                Live Catalog Card Preview
              </p>
            </div>
            <div className="p-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-muted">
                {watchedImage &&
                failedPreviewUrl !== watchedImage.trim() &&
                (watchedImage.trim().startsWith("/") ||
                  /^https?:\/\//i.test(watchedImage.trim())) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={watchedImage.trim()}
                    alt={watchedName || "Equipment preview"}
                    onError={() => setFailedPreviewUrl(watchedImage.trim())}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
                    <ImagePlus className="size-7" />
                    <span className="text-xs font-medium">
                      {failedPreviewUrl === watchedImage.trim() && watchedImage
                        ? "Image URL could not be loaded"
                        : "Upload photo to preview"}
                    </span>
                  </div>
                )}
                <span className="absolute top-2.5 left-2.5 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold text-[#17113B]">
                  Pending Review
                </span>
                <span className="absolute bottom-2.5 left-2.5 rounded-md bg-[#17113B]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                  {watchedCategory}
                </span>
              </div>

              <div className="mt-3.5">
                <p className="text-[11px] font-semibold text-[#301078] dark:text-[#A7F000]">
                  {watchedBrand || "Brand"} &bull; {watchedCondition}
                </p>
                <p className="mt-1 line-clamp-2 font-heading text-base font-bold text-foreground">
                  {watchedName || "Your Equipment Title"}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-1 text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                    <span className="truncate">
                      {watchedLocation || "Location"}
                    </span>
                  </span>
                  <span className="shrink-0 font-heading text-base font-extrabold text-foreground tabular-nums">
                    {formatBDT(Number(watchedPrice) || 0)}
                    <span className="text-[11px] font-normal text-muted-foreground">
                      /{watchedType.toLowerCase()}
                    </span>
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground tabular-nums">
                  Stock declared: {Number(watchedQty) || 1} unit(s)
                </p>
              </div>
            </div>
          </div>

          {/* Owner Information Card (Auto-attached) */}
          <div className="rounded-3xl border border-border bg-card p-5 shadow-xs">
            <h2 className="font-heading text-sm font-extrabold text-foreground uppercase">
              Attached Owner Information
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Automatically linked from your authenticated Owner account.
            </p>
            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-foreground">
                <User className="size-4 text-[#301078] dark:text-[#A7F000]" />
                <span className="font-semibold">{user?.name}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="size-4 text-[#301078] dark:text-[#A7F000]" />
                <span className="truncate">{user?.email}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground tabular-nums">
                <Phone className="size-4 text-[#301078] dark:text-[#A7F000]" />
                <span>{user?.phone || "+880 1819-665412"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
