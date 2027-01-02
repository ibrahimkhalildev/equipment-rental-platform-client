"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  Loader2,
  Lock,
  Mail,
  Trash2,
  UploadCloud,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { Button } from "@/components/ui/button";
import {
  getDashboardPathForRole,
  useAppStore,
} from "@/providers/app-store-provider";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
  photo: z
    .string()
    .trim()
    .min(1, "Please upload a profile photo or enter an image URL.")
    .refine(
      (val) => {
        try {
          const parsed = new URL(val);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      },
      { message: "Photo must be a valid http:// or https:// image URL." }
    ),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long.")
    .refine((val) => /[A-Z]/.test(val), {
      message: "Password must include at least one uppercase letter.",
    })
    .refine((val) => /[a-z]/.test(val), {
      message: "Password must include at least one lowercase letter.",
    }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;
type PhotoMode = "upload" | "url";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4.5 shrink-0" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const { register: registerUser, loginWithGoogle } = useAppStore();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [photoMode, setPhotoMode] = React.useState<PhotoMode>("upload");
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const [uploadedFileName, setUploadedFileName] = React.useState<string | null>(
    null
  );
  const [previewFailedForUrl, setPreviewFailedForUrl] = React.useState<
    string | null
  >(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);

  const redirectParam = searchParams.get("redirect");
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") ? redirectParam : null;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      photo: "",
      password: "",
    },
  });

  const watchedPassword = useWatch({ control, name: "password" }) ?? "";
  const watchedPhoto = useWatch({ control, name: "photo" }) ?? "";

  const hasMinLength = watchedPassword.length >= 6;
  const hasUppercase = /[A-Z]/.test(watchedPassword);
  const hasLowercase = /[a-z]/.test(watchedPassword);

  const isPreviewableUrl = React.useMemo(() => {
    const trimmed = watchedPhoto.trim();
    if (!trimmed || previewFailedForUrl === trimmed) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, [watchedPhoto, previewFailedForUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file must be smaller than 5 MB.");
      return;
    }

    setUploadingPhoto(true);
    try {
      const body = new FormData();
      body.append("image", file);

      const response = await fetch("/api/upload/imgbb", {
        method: "POST",
        body,
      });
      const result = (await response.json()) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !result.url) {
        toast.error(
          result.error ?? "Photo upload failed. You can also paste an image URL."
        );
        return;
      }

      setValue("photo", result.url, {
        shouldValidate: true,
        shouldDirty: true,
      });
      clearErrors("photo");
      setUploadedFileName(file.name);
      setPreviewFailedForUrl(null);
      toast.success("Profile photo uploaded via imgbb.");
    } catch {
      toast.error("Network error during upload. Try pasting a direct image URL.");
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleClearPhoto = () => {
    setValue("photo", "", { shouldValidate: true });
    setUploadedFileName(null);
    setPreviewFailedForUrl(null);
  };

  const onSubmit = async (values: RegisterFormValues) => {
    const result = await registerUser({
      name: values.name,
      email: values.email,
      photo: values.photo,
      password: values.password,
    });

    if (!result.ok || !result.user) {
      toast.error(result.error ?? "Could not create your account.");
      return;
    }

    if (result.warning) {
      toast.warning(result.warning);
    }
    toast.success(`Welcome to Rentora, ${result.user.name}! Your account is ready.`);
    router.push(safeRedirect ?? getDashboardPathForRole(result.user.role));
    router.refresh();
  };

  const onInvalid = () => {
    toast.error("Please fix the highlighted fields before creating your account.");
  };

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    try {
      const result = await loginWithGoogle(safeRedirect ?? "/dashboard/customer");
      if (!result.ok) {
        toast.error(result.error ?? "Google sign-up failed. Please try again.");
        setGoogleLoading(false);
        return;
      }
      if (!result.redirected && result.user) {
        toast.success(`Signed up with Google as ${result.user.name}`);
        router.push(safeRedirect ?? getDashboardPathForRole(result.user.role));
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Google sign-up failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  const loginHref = safeRedirect
    ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
    : "/login";

  const passwordRules = [
    { label: "6+ characters", passed: hasMinLength },
    { label: "Uppercase (A–Z)", passed: hasUppercase },
    { label: "Lowercase (a–z)", passed: hasLowercase },
  ];

  return (
    <AuthSplitShell
      badge="Join Rentora Marketplace"
      panelTitle="Create Your Account. Book Verified Gear in Minutes."
      panelDescription="Start renting construction, cinema, vehicle, agricultural, electronics, and event equipment with transparent duration math and Stripe protection."
      highlights={[
        "Instant access to full equipment specs, rental terms, and booking modals.",
        "MongoDB-synced Favorites and live booking history inside your dashboard.",
        "Google sign-ups receive the Customer role automatically; request Owner access anytime.",
      ]}
    >
      <div className="mx-auto w-full max-w-md">
        <div>
          <span className="inline-flex rounded-full bg-[#301078]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#301078] uppercase dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
            New Account
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground">
            Create Your Rentora Account
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Register with your email or Google to reserve gear and track rentals.
          </p>
        </div>

        {/* Google OAuth Sign-Up */}
        <div className="mt-5">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={googleLoading || isSubmitting || uploadingPhoto}
            onClick={handleGoogleSignUp}
            className="h-11 w-full rounded-xl border-border bg-background font-semibold text-foreground hover:border-[#301078]/40 hover:bg-muted/60"
          >
            {googleLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            <span>Continue with Google</span>
          </Button>
          <p className="mt-1.5 text-center text-[11px] text-muted-foreground">
            Google accounts start with the Customer role by default.
          </p>
        </div>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            or register with email
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        {/* Registration Form */}
        <form
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          noValidate
          className="space-y-4"
        >
          {/* Full Name */}
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Full Name *
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Nadia Rahman"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
                className={cn(
                  "h-11 w-full rounded-xl border border-border bg-background pr-3 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20",
                  errors.name && "border-destructive"
                )}
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Email Address *
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
                className={cn(
                  "h-11 w-full rounded-xl border border-border bg-background pr-3 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20",
                  errors.email && "border-destructive"
                )}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Profile Photo: imgbb Upload OR Direct URL */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor={
                  photoMode === "url" ? "register-photo-url" : "register-photo-file"
                }
                className="text-xs font-bold text-foreground"
              >
                Profile Photo *
              </label>

              <div
                role="tablist"
                aria-label="Choose profile photo source"
                className="inline-flex items-center rounded-lg border border-border bg-muted/60 p-0.5 text-[11px]"
              >
                {(
                  [
                    { id: "upload", label: "imgbb Upload", icon: UploadCloud },
                    { id: "url", label: "Image URL", icon: Link2 },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = photoMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPhotoMode(mode.id)}
                      className={cn(
                        "relative flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-semibold transition-colors",
                        active
                          ? "text-white dark:text-[#17113B]"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="registerPhotoMode"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-md bg-[#301078] dark:bg-[#A7F000]"
                        />
                      )}
                      <Icon className="relative z-10 size-3" />
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-start gap-3">
              {/* Live Circular Avatar Preview */}
              <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
                {isPreviewableUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={watchedPhoto.trim()}
                    alt="Profile preview"
                    onError={() =>
                      setPreviewFailedForUrl(watchedPhoto.trim())
                    }
                    className="size-full object-cover"
                  />
                ) : (
                  <ImagePlus className="size-5 text-muted-foreground" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <AnimatePresence mode="wait">
                  {photoMode === "upload" ? (
                    <motion.div
                      key="mode-upload"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                    >
                      <input
                        ref={fileInputRef}
                        id="register-photo-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleFileChange}
                        className="sr-only"
                      />

                      {watchedPhoto && uploadedFileName ? (
                        <div className="flex h-12 items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/8 px-3 text-xs">
                          <div className="flex min-w-0 items-center gap-2">
                            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-[#A7F000]" />
                            <span className="truncate font-semibold text-foreground">
                              {uploadedFileName}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleClearPhoto}
                            aria-label="Remove uploaded photo"
                            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={uploadingPhoto}
                          onClick={() => fileInputRef.current?.click()}
                          className={cn(
                            "flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-[#301078] hover:bg-[#301078]/4 disabled:cursor-wait disabled:opacity-65 dark:hover:border-[#A7F000] dark:hover:bg-[#A7F000]/8",
                            errors.photo && "border-destructive"
                          )}
                        >
                          {uploadingPhoto ? (
                            <>
                              <Loader2 className="size-4 animate-spin text-[#301078] dark:text-[#A7F000]" />
                              <span>Uploading to imgbb...</span>
                            </>
                          ) : (
                            <>
                              <UploadCloud className="size-4 text-[#301078] dark:text-[#A7F000]" />
                              <span>
                                Choose photo (JPG, PNG, WebP &bull; max 5 MB)
                              </span>
                            </>
                          )}
                        </button>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="mode-url"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="relative"
                    >
                      <Link2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="register-photo-url"
                        type="url"
                        placeholder="https://i.ibb.co/your-photo.jpg"
                        aria-invalid={Boolean(errors.photo)}
                        {...register("photo", {
                          onChange: () => {
                            setUploadedFileName(null);
                            setPreviewFailedForUrl(null);
                          },
                        })}
                        className={cn(
                          "h-12 w-full rounded-xl border border-border bg-background pr-3 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20",
                          errors.photo && "border-destructive"
                        )}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {errors.photo && (
              <p className="mt-1 text-xs font-medium text-destructive">
                {errors.photo.message}
              </p>
            )}
          </div>

          {/* Password + Live Policy Checklist */}
          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Password *
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min 6 chars with uppercase & lowercase"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
                className={cn(
                  "h-11 w-full rounded-xl border border-border bg-background pr-10 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20",
                  errors.password && "border-destructive"
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            {/* Live Password Policy Checklist */}
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {passwordRules.map((rule) => (
                <div
                  key={rule.label}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors",
                    rule.passed
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-[#A7F000]/40 dark:bg-[#A7F000]/12 dark:text-[#A7F000]"
                      : "border-border bg-muted/40 text-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-3.5 shrink-0 items-center justify-center rounded-full",
                      rule.passed
                        ? "bg-emerald-600 text-white dark:bg-[#A7F000] dark:text-[#17113B]"
                        : "border border-muted-foreground/40"
                    )}
                  >
                    {rule.passed && <Check className="size-2.5 stroke-[3]" />}
                  </span>
                  <span className="truncate">{rule.label}</span>
                </div>
              ))}
            </div>

            {errors.password && (
              <p className="mt-1.5 text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="lime"
            size="lg"
            disabled={isSubmitting || googleLoading || uploadingPhoto}
            className="h-11.5 w-full rounded-xl text-sm font-bold"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                Create Rentora Account
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>

        {/* Cross-Link to Login Page */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have a Rentora account?{" "}
          <Link
            href={loginHref}
            className="font-bold text-[#301078] underline-offset-4 hover:underline dark:text-[#A7F000]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
}
