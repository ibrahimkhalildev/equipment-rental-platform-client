"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ImagePlus,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UploadCloud,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { updateProfileAction } from "@/actions/dashboard-actions";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useAppStore } from "@/providers/app-store-provider";
import type { UserProfile } from "@/types";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters."),
  photo: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val || val.startsWith("/")) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      },
      { message: "Enter a valid http(s):// image URL or upload a photo." }
    ),
  phone: z.string().trim().max(30, "Phone number is too long."),
  address: z.string().trim().max(200, "Address must be 200 characters or fewer."),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileSettingsViewProps {
  initialProfile: UserProfile;
}

export function ProfileSettingsView({
  initialProfile,
}: ProfileSettingsViewProps) {
  const router = useRouter();
  const { refreshSession } = useAppStore();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [photoMode, setPhotoMode] = React.useState<"url" | "upload">("url");
  const [uploading, setUploading] = React.useState(false);
  const [previewFailedUrl, setPreviewFailedUrl] = React.useState<string | null>(
    null
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialProfile.name ?? "",
      photo: initialProfile.photo ?? "",
      phone: initialProfile.phone ?? "",
      address: initialProfile.address ?? "",
    },
  });

  const watchedPhoto = useWatch({ control, name: "photo" }) ?? "";
  const watchedName = useWatch({ control, name: "name" }) ?? initialProfile.name;

  const canShowImage =
    Boolean(watchedPhoto.trim()) &&
    previewFailedUrl !== watchedPhoto.trim() &&
    (/^https?:\/\//i.test(watchedPhoto.trim()) ||
      watchedPhoto.trim().startsWith("/"));

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a JPG, PNG, WebP, or GIF image.");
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
        toast.error(data.error ?? "Upload failed. Try pasting an image URL.");
        return;
      }
      setValue("photo", data.url, { shouldDirty: true, shouldValidate: true });
      setPreviewFailedUrl(null);
      toast.success("Profile photo uploaded — click Save Changes to apply.");
    } catch {
      toast.error("Could not upload photo right now.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    const nextPhoto = values.photo.trim() || "/images/brand/rentora-mark.png";
    const result = await updateProfileAction({
      name: values.name.trim(),
      photo: nextPhoto,
      phone: values.phone.trim(),
      address: values.address.trim(),
    });

    if (!result.ok) {
      toast.error(result.error ?? "Could not update profile settings.");
      return;
    }

    // Keep BetterAuth user session fields aligned too
    try {
      await authClient.updateUser({
        name: values.name.trim(),
        image: nextPhoto,
        phone: values.phone.trim(),
        address: values.address.trim(),
      });
    } catch {
      // Backend MongoDB profile is already updated
    }

    reset({
      name: values.name.trim(),
      photo: nextPhoto,
      phone: values.phone.trim(),
      address: values.address.trim(),
    });
    await refreshSession();
    router.refresh();
    toast.success("Profile settings updated.");
  };

  const inputClass =
    "h-11 w-full rounded-xl border border-border bg-background pr-3.5 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-3xl dark:text-white">
          Account &amp; Profile Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep your name, avatar, contact number, and default delivery address
          up to date across all bookings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
            <div className="h-24 bg-gradient-to-br from-[#301078] via-[#260C62] to-[#17113B]" />
            <div className="-mt-12 px-6 pb-6">
              <div className="flex size-22 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-[#301078] shadow-md">
                {canShowImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={watchedPhoto.trim()}
                    alt={watchedName}
                    referrerPolicy="no-referrer"
                    onError={() => setPreviewFailedUrl(watchedPhoto.trim())}
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="font-heading text-2xl font-extrabold text-[#A7F000]">
                    {watchedName.slice(0, 2).toUpperCase() || "RN"}
                  </span>
                )}
              </div>

              <div className="mt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-xl font-extrabold text-foreground">
                    {watchedName || initialProfile.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                    {initialProfile.role}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {initialProfile.email}
                </p>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <BadgeCheck className="size-4 text-[#301078] dark:text-[#A7F000]" />
                    Account Status
                  </span>
                  <span className="font-bold text-emerald-600 dark:text-[#A7F000]">
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-4 text-[#301078] dark:text-[#A7F000]" />
                    Joined
                  </span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {initialProfile.createdAt}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="size-4 text-[#301078] dark:text-[#A7F000]" />
                    Role Guard
                  </span>
                  <span className="font-semibold capitalize text-foreground">
                    {initialProfile.role} Access
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7"
          >
            <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
              Personal Details
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Changes save directly to your Rentora account profile via the API.
            </p>

            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="profile-name"
                      type="text"
                      aria-invalid={Boolean(errors.name)}
                      {...register("name")}
                      className={cn(
                        inputClass,
                        errors.name && "border-destructive"
                      )}
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="profile-email"
                      type="email"
                      value={initialProfile.email}
                      readOnly
                      disabled
                      className="h-11 w-full cursor-not-allowed rounded-xl border border-border bg-muted/60 pr-3.5 pl-10 text-sm text-muted-foreground"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="profile-photo"
                    className="text-xs font-bold text-foreground"
                  >
                    Profile Image
                  </label>
                  <div className="inline-flex rounded-lg border border-border bg-muted/60 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPhotoMode("url")}
                      className={cn(
                        "flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-semibold transition-colors",
                        photoMode === "url"
                          ? "bg-[#301078] text-white dark:bg-[#A7F000] dark:text-[#17113B]"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Link2 className="size-3" />
                      Image URL
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoMode("upload")}
                      className={cn(
                        "flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-semibold transition-colors",
                        photoMode === "upload"
                          ? "bg-[#301078] text-white dark:bg-[#A7F000] dark:text-[#17113B]"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <UploadCloud className="size-3" />
                      Upload
                    </button>
                  </div>
                </div>

                {photoMode === "url" ? (
                  <div className="relative">
                    <ImagePlus className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="profile-photo"
                      type="url"
                      placeholder="https://i.ibb.co/your-avatar.jpg"
                      aria-invalid={Boolean(errors.photo)}
                      {...register("photo", {
                        onChange: () => setPreviewFailedUrl(null),
                      })}
                      className={cn(
                        inputClass,
                        errors.photo && "border-destructive"
                      )}
                    />
                  </div>
                ) : (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-[#301078] dark:hover:border-[#A7F000]"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="size-4 animate-spin text-[#301078] dark:text-[#A7F000]" />
                          Uploading to imgbb...
                        </>
                      ) : (
                        <>
                          <UploadCloud className="size-4 text-[#301078] dark:text-[#A7F000]" />
                          Upload new profile photo (JPG, PNG, WebP &bull; max 5 MB)
                        </>
                      )}
                    </button>
                  </div>
                )}

                {errors.photo && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.photo.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-phone"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="profile-phone"
                      type="tel"
                      placeholder="+880 1XXX-XXXXXX"
                      {...register("phone")}
                      className={inputClass}
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="profile-address"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    Default Delivery Address
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="profile-address"
                      type="text"
                      placeholder="House, Road, Area, City"
                      {...register("address")}
                      className={inputClass}
                    />
                  </div>
                  {errors.address && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.address.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CheckCircle2 className="size-4 text-[#301078] dark:text-[#A7F000]" />
                {isDirty ? "You have unsaved changes" : "Profile is up to date"}
              </p>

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
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
