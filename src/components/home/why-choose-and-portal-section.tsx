"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeDollarSign,
  CalendarRange,
  CheckCircle2,
  FileText,
  MapPin,
  Monitor,
  ShieldCheck,
  Truck,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  getDashboardPathForRole,
  useAppStore,
} from "@/providers/app-store-provider";

const WHY_PILLARS = [
  {
    icon: BadgeDollarSign,
    title: "Competitive Transparent Pricing",
    description:
      "Compare clear daily, weekly, and monthly rates directly from verified fleet owners with zero hidden booking markups.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Equipment Owners",
    description:
      "Every machine undergoes admin moderation before going live, complete with brand, model, condition, and safety terms.",
  },
  {
    icon: CalendarRange,
    title: "Flexible Rental Periods",
    description:
      "Book equipment for a single emergency shift, a multi-week build schedule, or a full-month commercial deployment.",
  },
  {
    icon: CreditCard,
    title: "Secure Stripe Payments",
    description:
      "Checkout seamlessly via Stripe with automated transaction logging, instant confirmation, and live booking tracking.",
  },
];

const DELIVERY_ZONES = [
  { label: "Within 25 km (Metro Core)", fee: "$120 est.", eta: "2–4 hrs", dot: "bg-[#A7F000]" },
  { label: "25 – 50 km (Industrial Ring)", fee: "$240 est.", eta: "Same day", dot: "bg-[#6D28D9]" },
  { label: "50 – 100 km (Regional Corridor)", fee: "$360 est.", eta: "Next morning", dot: "bg-[#301078]" },
];

export function WhyChooseAndPortalSection() {
  const router = useRouter();
  const { isAuthenticated, user } = useAppStore();
  const [siteAddress, setSiteAddress] = React.useState("");
  const [matchedZone, setMatchedZone] = React.useState<number | null>(null);

  const handleEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteAddress.trim()) {
      toast.error("Enter a city or site address to check delivery zones.");
      return;
    }
    const lower = siteAddress.toLowerCase();
    const idx =
      lower.includes("dhaka") || lower.includes("banani") || lower.includes("gulshan")
        ? 0
        : lower.includes("gazipur") || lower.includes("savar") || lower.includes("narayanganj")
        ? 1
        : 2;
    setMatchedZone(idx);
    toast.success(`Matched delivery tier: ${DELIVERY_ZONES[idx].label}`);
  };

  const handleOpenPortal = () => {
    if (!isAuthenticated || !user) {
      toast.info("Sign in to open your Rentora dashboard.");
      router.push("/login?redirect=/dashboard/customer");
      return;
    }
    router.push(getDashboardPathForRole(user.role));
  };

  return (
    <section className="border-y border-border/70 bg-white py-16 sm:py-20 dark:bg-[#130E2E]">
      <div className="rentora-container space-y-16">
        {/* Part 1: Why Choose Us */}
        <div>
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
              Why Teams Choose Rentora
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Built for contractors, production studios, logistics managers, and
              event planners who cannot afford equipment downtime.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex flex-col rounded-2xl border border-border bg-[#F5F5F8]/70 p-6 transition-all duration-200 hover:border-[#301078]/35 hover:bg-card hover:shadow-sm dark:bg-[#1A1340]/70 dark:hover:border-[#A7F000]/40"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-[#301078] text-[#A7F000]">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 font-heading text-base font-bold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Part 2: Reference Section 06 Paired Panels (Delivery Estimator + Client Portal) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Delivery Zone Estimator */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-[#F5F5F8] p-6 dark:bg-[#1A1340] lg:col-span-6">
            <div>
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                  <Truck className="size-5" />
                </span>
                <div>
                  <h3 className="font-heading text-xl font-extrabold text-foreground uppercase">
                    Delivery Zone Estimator
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                    Enter your job-site city to preview indicative dispatch tiers
                    and delivery timelines.
                  </p>
                </div>
              </div>

              <form onSubmit={handleEstimate} className="mt-5 flex gap-2">
                <div className="relative flex-1">
                  <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#301078] dark:text-[#A7F000]" />
                  <input
                    type="text"
                    value={siteAddress}
                    onChange={(e) => setSiteAddress(e.target.value)}
                    placeholder="Enter site address or city (e.g., Banani, Gazipur)"
                    className="h-10.5 w-full rounded-xl border border-border bg-card pr-3 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-[#301078] dark:focus:border-[#A7F000]"
                  />
                </div>
                <Button type="submit" variant="purple" className="h-10.5 rounded-xl px-5">
                  Estimate
                </Button>
              </form>

              {/* Radial Zone Preview + Configured Tier List */}
              <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                {/* Crisp Geometric Coverage Radar Visual */}
                <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-xl border border-border bg-white sm:col-span-5 dark:bg-[#130E2E]">
                  <div className="absolute size-32 rounded-full border border-[#301078]/15 bg-[#301078]/5" />
                  <div className="absolute size-22 rounded-full border border-[#301078]/25 bg-[#301078]/10" />
                  <div className="absolute size-12 rounded-full border border-[#A7F000] bg-[#A7F000]/25" />
                  <span className="relative z-10 flex size-8 items-center justify-center rounded-full bg-[#301078] text-[#A7F000] shadow-md">
                    <MapPin className="size-4" />
                  </span>
                  <span className="absolute right-2.5 bottom-2 rounded bg-[#17113B]/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
                    Dispatch Radius
                  </span>
                </div>

                {/* Tier Breakdown */}
                <div className="space-y-2.5 sm:col-span-7">
                  {DELIVERY_ZONES.map((zone, idx) => (
                    <div
                      key={zone.label}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition-all ${
                        matchedZone === idx
                          ? "border-[#301078] bg-[#A7F000]/20 font-semibold dark:border-[#A7F000]"
                          : "border-border bg-card"
                      }`}
                    >
                      <span className="flex items-center gap-2 text-foreground">
                        <span className={`size-2.5 rounded-full ${zone.dot}`} />
                        {zone.label}
                      </span>
                      <span className="text-right tabular-nums">
                        <strong className="text-[#301078] dark:text-[#A7F000]">
                          {zone.fee}
                        </strong>
                        <span className="ml-1.5 text-[10px] text-muted-foreground">
                          ({zone.eta})
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-4 text-[11px] text-muted-foreground">
              Indicative zone tiers—final haulage fee is confirmed by the
              equipment owner based on machine weight and distance.
            </p>
          </div>

          {/* Right: Rentora Client Portal Preview */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-[#F5F5F8] p-6 dark:bg-[#1A1340] lg:col-span-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                    <Monitor className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-heading text-xl font-extrabold text-foreground uppercase">
                      Rentora Client Portal
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                      Manage active rentals, favorites, Stripe receipts, and
                      fleet analytics from one role-based dashboard.
                    </p>
                  </div>
                </div>
              </div>

              {/* Tablet Dashboard Preview Frame */}
              <div className="mt-5 overflow-hidden rounded-xl border-4 border-[#17113B] bg-white shadow-md dark:border-[#2C2266] dark:bg-[#130E2E]">
                <div className="grid grid-cols-12">
                  {/* Mini Dark Sidebar */}
                  <div className="col-span-4 hidden bg-[#17113B] p-3.5 text-white sm:block">
                    <p className="font-heading text-xs font-extrabold tracking-wide text-[#A7F000]">
                      Rentora Portal
                    </p>
                    <div className="mt-3 space-y-1.5 text-[11px]">
                      <div className="rounded-md bg-[#301078] px-2.5 py-1.5 font-semibold text-[#A7F000]">
                        My Rentals
                      </div>
                      <div className="px-2.5 py-1 text-white/65">Favorites</div>
                      <div className="px-2.5 py-1 text-white/65">Payments</div>
                      <div className="px-2.5 py-1 text-white/65">Profile</div>
                    </div>
                  </div>

                  {/* Mini Content Area */}
                  <div className="col-span-12 p-4 sm:col-span-8">
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-xs font-bold text-foreground">
                        Active Rentals
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenPortal}
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#301078] hover:underline dark:text-[#A7F000]"
                      >
                        Open Portal <ArrowRight className="size-3" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-[#F5F5F8] p-2.5 dark:bg-[#1A1340]">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src="/images/equipment/excavator-20t.jpg"
                          alt="Active rental preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-foreground">
                          CAT 320GC 20-Ton Excavator
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Ref #RNT-4821 &bull; Paid via Stripe
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#A7F000] px-2 py-0.5 text-[10px] font-bold text-[#17113B]">
                        <CheckCircle2 className="size-3" />
                        On Rent
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {["Rental Terms", "Stripe Invoice", "Inspection"].map(
                        (doc) => (
                          <div
                            key={doc}
                            className="flex items-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-[10px] font-medium text-muted-foreground"
                          >
                            <FileText className="size-3 text-[#301078] dark:text-[#A7F000]" />
                            <span className="truncate">{doc}</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Role views for Customers, Owners &amp; Admins
              </span>
              <Button
                type="button"
                variant="lime"
                size="sm"
                onClick={handleOpenPortal}
                className="rounded-lg"
              >
                {isAuthenticated ? "Go to Dashboard" : "Sign In to Portal"}
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
