"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  HelpCircle,
  LayoutDashboard,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import {
  OFFICE_YARDS,
  SUPPORT_FAQS,
} from "@/components/contact/contact-data";
import {
  getDashboardPathForRole,
  useAppStore,
} from "@/providers/app-store-provider";

export function OfficeYardsAndFaq() {
  const prefersReduced = useReducedMotion();
  const { isAuthenticated, isHydrated, user } = useAppStore();

  const [activeYardId, setActiveYardId] = React.useState(OFFICE_YARDS[0].id);
  const [copiedAddress, setCopiedAddress] = React.useState(false);
  const [openFaqId, setOpenFaqId] = React.useState<string>(SUPPORT_FAQS[0].id);

  const activeYard =
    OFFICE_YARDS.find((yard) => yard.id === activeYardId) ?? OFFICE_YARDS[0];

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(activeYard.address);
      setCopiedAddress(true);
      toast.success("Office address copied to clipboard");
      window.setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      toast.error("Could not copy address—please copy it manually.");
    }
  };

  const dashboardHref = user
    ? getDashboardPathForRole(user.role)
    : "/dashboard/customer";

  const shortcuts = [
    {
      icon: Search,
      title: "Check Live Equipment Stock",
      description:
        "Filter verified listings by city, category, daily/weekly rate, and open unit counts.",
      cta: "Browse Catalog",
      href: "/equipment",
    },
    {
      icon: BookOpen,
      title: "Review Booking & Stripe Flow",
      description:
        "See our 4-step workflow guide and test real-time rental pricing before you book.",
      cta: "See How It Works",
      href: "/how-it-works",
    },
    {
      icon: LayoutDashboard,
      title:
        isHydrated && isAuthenticated
          ? "Manage Active Rentals"
          : "Access Your Workspace",
      description:
        isHydrated && isAuthenticated
          ? "Open your dashboard to view bookings, Stripe receipts, saved favorites, or listings."
          : "Sign in to inspect full equipment details, save favorites, and manage bookings.",
      cta: isHydrated && isAuthenticated ? "Open Dashboard" : "Sign In",
      href: isHydrated && isAuthenticated ? dashboardHref : "/login",
    },
  ];

  return (
    <>
      {/* Part 1: Office & Equipment Yard Directory */}
      <section className="border-y border-border/70 bg-white py-16 sm:py-20 dark:bg-[#130E2E]">
        <div className="rentora-container">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
                Offices &amp; Equipment Yards
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Visit our dispatch center or regional inspection depots for
                in-person consultations, fleet onboarding, and scheduled pickups.
              </p>
            </div>

            {/* Interactive Location Tabs */}
            <div
              role="tablist"
              aria-label="Choose Rentora office or yard"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-border bg-[#F5F5F8] p-1.5 dark:bg-[#1A1340]"
            >
              {OFFICE_YARDS.map((yard) => {
                const isActive = yard.id === activeYard.id;
                return (
                  <button
                    key={yard.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveYardId(yard.id);
                      setCopiedAddress(false);
                    }}
                    className={cn(
                      "relative cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-colors",
                      isActive
                        ? "text-white dark:text-[#17113B]"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="officeYardPill"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 400, damping: 30 }
                        }
                        className="absolute inset-0 rounded-xl bg-[#301078] dark:bg-[#A7F000]"
                      />
                    )}
                    <span className="relative z-10">{yard.city}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Yard Showcase Card */}
          <div className="mt-9 overflow-hidden rounded-3xl border border-border bg-[#F5F5F8] shadow-xs dark:bg-[#1A1340]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeYard.id}
                initial={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }
                }
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Left Real Depot Photography + Coordinate Tag */}
                <div className="relative min-h-[250px] bg-[#17113B] lg:col-span-5 lg:min-h-[360px]">
                  <Image
                    src={activeYard.image}
                    alt={activeYard.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover object-center"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17113B]/85 via-[#17113B]/20 to-transparent" />

                  <span className="absolute top-4 left-4 rounded-full bg-[#A7F000] px-3 py-1 text-[11px] font-bold text-[#17113B] shadow-md">
                    {activeYard.badge}
                  </span>

                  <div className="absolute right-4 bottom-4 left-4 rounded-2xl border border-white/15 bg-[#17113B]/80 p-3.5 text-white backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#A7F000]">
                        <Navigation className="size-3.5" />
                        GPS Coordinates
                      </span>
                      <span className="font-mono text-[11px] text-white/80 tabular-nums">
                        {activeYard.coordinatesLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Yard Details & Services */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                  <div>
                    <h3 className="font-heading text-2xl font-extrabold text-foreground">
                      {activeYard.name}
                    </h3>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5 text-xs">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                        <div>
                          <p className="font-semibold text-muted-foreground">
                            Address
                          </p>
                          <p className="mt-0.5 leading-snug font-medium text-foreground">
                            {activeYard.address}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5 text-xs">
                        <Clock className="mt-0.5 size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                        <div>
                          <p className="font-semibold text-muted-foreground">
                            Visiting Hours
                          </p>
                          <p className="mt-0.5 leading-snug font-medium text-foreground">
                            {activeYard.hours}
                          </p>
                        </div>
                      </div>

                      <a
                        href={activeYard.phoneHref}
                        className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-3.5 text-xs transition-colors hover:border-[#301078]/45 dark:hover:border-[#A7F000]/45"
                      >
                        <Phone className="size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                        <div>
                          <p className="font-semibold text-muted-foreground">
                            Direct Desk Phone
                          </p>
                          <p className="mt-0.5 font-heading font-bold text-foreground tabular-nums">
                            {activeYard.phone}
                          </p>
                        </div>
                      </a>

                      <a
                        href={`mailto:${activeYard.email}`}
                        className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-3.5 text-xs transition-colors hover:border-[#301078]/45 dark:hover:border-[#A7F000]/45"
                      >
                        <Mail className="size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                        <div className="min-w-0">
                          <p className="font-semibold text-muted-foreground">
                            Hub Email
                          </p>
                          <p className="mt-0.5 truncate font-semibold text-foreground">
                            {activeYard.email}
                          </p>
                        </div>
                      </a>
                    </div>

                    <div className="mt-5">
                      <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        Handled at this Location
                      </p>
                      <ul className="mt-2.5 space-y-2">
                        {activeYard.services.map((service) => (
                          <li
                            key={service}
                            className="flex items-start gap-2 text-xs text-foreground/90 sm:text-sm"
                          >
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                            <span>{service}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${activeYard.mapsQuery}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: "purple", size: "default" }),
                        "rounded-xl dark:bg-[#A7F000] dark:text-[#17113B] dark:hover:bg-[#94D600]"
                      )}
                    >
                      Open in Google Maps
                      <ExternalLink className="size-4" />
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "default" }),
                        "cursor-pointer rounded-xl"
                      )}
                    >
                      {copiedAddress ? (
                        <>
                          <Check className="size-4 text-emerald-600 dark:text-[#A7F000]" />
                          Address Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-4" />
                          Copy Address
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Part 2: Quick Self-Service Shortcuts & Support FAQ */}
      <section className="py-16 sm:py-20">
        <div className="rentora-container space-y-16">
          {/* 3 Self-Service Fast Paths */}
          <div>
            <div className="max-w-xl">
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-3xl dark:text-white">
                Faster Self-Service Options
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Many common booking, pricing, and account actions can be
                completed immediately online.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
              {shortcuts.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.32, delay: idx * 0.06 }}
                    className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-[#301078]/35 dark:hover:border-[#A7F000]/40"
                  >
                    <div>
                      <span className="flex size-11 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                        <Icon className="size-5" />
                      </span>
                      <h3 className="mt-4 font-heading text-lg font-bold text-foreground">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {card.description}
                      </p>
                    </div>

                    <div className="mt-5">
                      <Link
                        href={card.href}
                        className={cn(
                          buttonVariants({ variant: "outline-purple", size: "sm" }),
                          "rounded-lg"
                        )}
                      >
                        {card.cta}
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Focused Support FAQ Accordion */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                <HelpCircle className="size-5" />
              </span>
              <h2 className="mt-4 font-heading text-2xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-3xl dark:text-white">
                Support Quick Answers
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Answers to the questions our dispatch desk handles most often.
              </p>
            </div>

            <div className="space-y-3 lg:col-span-8">
              {SUPPORT_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={cn(
                      "overflow-hidden rounded-2xl border bg-card transition-colors",
                      isOpen
                        ? "border-[#301078]/45 shadow-xs dark:border-[#A7F000]/45"
                        : "border-border hover:border-[#301078]/25 dark:hover:border-[#A7F000]/25"
                    )}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`contact-faq-${faq.id}`}
                      onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                    >
                      <span className="font-heading text-sm font-bold text-foreground sm:text-base">
                        {faq.question}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: prefersReduced ? 0 : 0.22 }}
                        className={cn(
                          "flex size-7.5 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isOpen
                            ? "border-[#301078] bg-[#301078] text-[#A7F000] dark:border-[#A7F000] dark:bg-[#A7F000] dark:text-[#17113B]"
                            : "border-border bg-background text-muted-foreground"
                        )}
                      >
                        <ChevronDown className="size-4" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`contact-faq-${faq.id}`}
                          initial={
                            prefersReduced
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: "auto", opacity: 1 }}
                          exit={
                            prefersReduced
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{
                            duration: 0.25,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-border/70 px-5 pt-3.5 pb-5 text-sm leading-relaxed text-muted-foreground sm:px-6">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
