"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Shield,
  User,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { Button } from "@/components/ui/button";
import {
  getDashboardPathForRole,
  useAppStore,
} from "@/providers/app-store-provider";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  {
    label: "Customer",
    email: "nadia.rahman@rentora.io",
    password: "Password123",
    icon: User,
  },
  {
    label: "Owner",
    email: "tariq@apexfleet.com",
    password: "Password123",
    icon: Wrench,
  },
  {
    label: "Admin",
    email: "admin@rentora.com",
    password: "Password123",
    icon: Shield,
  },
];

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

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, loginWithGoogle } = useAppStore();
  const [showPassword, setShowPassword] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);

  const redirectParam = searchParams.get("redirect");
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") ? redirectParam : null;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    const result = await login(values);
    if (!result.ok || !result.user) {
      toast.error(result.error ?? "Invalid email or password.");
      return;
    }
    if (result.warning) {
      toast.warning(result.warning);
    }
    toast.success(`Welcome back, ${result.user.name}!`);
    router.push(safeRedirect ?? getDashboardPathForRole(result.user.role));
    router.refresh();
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const result = await loginWithGoogle(safeRedirect ?? "/");
      if (!result.ok) {
        toast.error(result.error ?? "Google sign-in failed. Please try again.");
        setGoogleLoading(false);
        return;
      }
      if (!result.redirected && result.user) {
        toast.success(`Signed in with Google as ${result.user.name}`);
        router.push(safeRedirect ?? getDashboardPathForRole(result.user.role));
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Google sign-in failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  const fillDemoAccount = (email: string, password: string, label: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", password, { shouldValidate: true });
    toast.info(`Filled ${label} credentials — click Sign In to continue.`);
  };

  const registerHref = safeRedirect
    ? `/register?redirect=${encodeURIComponent(safeRedirect)}`
    : "/register";

  return (
    <AuthSplitShell
      badge="Secure Marketplace Access"
      panelTitle="Rent Smarter. Manage Every Machine in One Place."
      panelDescription="Sign in to check live equipment availability, book rentals with Stripe Checkout, track active deliveries, or manage your fleet."
      highlights={[
        "Role-aware dashboards for Renters, Equipment Owners, and Admins.",
        "Saved favorites, booking timelines, and verified Stripe payment receipts.",
        "Persistent sessions so reloading private routes never interrupts your work.",
      ]}
    >
      <div className="mx-auto w-full max-w-md">
        <div>
          <span className="inline-flex rounded-full bg-[#301078]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#301078] uppercase dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
            Account Login
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground">
            Welcome Back to Rentora
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Enter your credentials to access bookings, favorites, and your
            role dashboard.
          </p>
        </div>

        {/* Google Social Login */}
        <div className="mt-6">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={googleLoading || isSubmitting}
            onClick={handleGoogleLogin}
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
            New Google sign-ups automatically receive the Customer role.
          </p>
        </div>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            or sign in with email
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
                className="h-11 w-full rounded-xl border border-border bg-background pr-3 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
                className="h-11 w-full rounded-xl border border-border bg-background pr-10 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20"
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
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="lime"
            size="lg"
            disabled={isSubmitting || googleLoading}
            className="h-11.5 w-full rounded-xl text-sm font-bold"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                Sign In to Rentora
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>

        {/* Quick Demo Access Pills */}
        <div className="mt-6 rounded-2xl border border-border bg-[#F5F5F8]/80 p-3.5 dark:bg-[#140F33]">
          <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
            Quick Demo Accounts
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acct) => {
              const Icon = acct.icon;
              return (
                <button
                  key={acct.label}
                  type="button"
                  onClick={() =>
                    fillDemoAccount(acct.email, acct.password, acct.label)
                  }
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[#301078] hover:text-[#301078] dark:hover:border-[#A7F000] dark:hover:text-[#A7F000]"
                >
                  <Icon className="size-3.5" />
                  {acct.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Link to Register Page */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to Rentora?{" "}
          <Link
            href={registerHref}
            className="font-bold text-[#301078] underline-offset-4 hover:underline dark:text-[#A7F000]"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
}
