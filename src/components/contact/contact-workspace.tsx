"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MessageSquare,
  Package,
  Phone,
  RotateCcw,
  Send,
  Truck,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { submitEnquiryAction } from "@/actions/marketplace-actions";
import { Button } from "@/components/ui/button";
import { UpperCodesLogoMark } from "@/components/brand/uppercodes-brand";
import { UPPERCODES_BRAND } from "@/data/mock-data";
import {
  INQUIRY_TOPICS,
  QUOTE_CATEGORIES,
  RENTORA_CONTACT,
  type InquiryTopicId,
} from "@/components/contact/contact-data";
import { useAppStore } from "@/providers/app-store-provider";

const TOPIC_ICONS: Record<InquiryTopicId, React.ComponentType<{ className?: string }>> = {
  booking: Truck,
  "fleet-quote": Package,
  "owner-onboarding": Building2,
  "billing-tech": CreditCard,
};

const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters)."),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(7, "Please provide a reachable phone number."),
  organization: z.string().trim().optional(),
  equipmentCategory: z.string().optional(),
  contextDetail: z.string().trim().optional(),
  message: z
    .string()
    .trim()
    .min(12, "Please share a few details (at least 12 characters).")
    .max(600, "Message must be 600 characters or fewer."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

interface SubmittedTicket {
  reference: string;
  topicLabel: string;
  routedDesk: string;
  sla: string;
  fullName: string;
  email: string;
}

let ticketSequence = 4810;

function generateSupportTicketId(): string {
  ticketSequence += 1;
  return `RNT-SUP-${ticketSequence}`;
}

export function ContactWorkspace() {
  const prefersReduced = useReducedMotion();
  const { user, isAuthenticated, isHydrated } = useAppStore();

  const [selectedTopic, setSelectedTopic] =
    React.useState<InquiryTopicId>("booking");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] =
    React.useState<SubmittedTicket | null>(null);

  const activeTopic =
    INQUIRY_TOPICS.find((t) => t.id === selectedTopic) ?? INQUIRY_TOPICS[0];

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      organization: "",
      equipmentCategory: QUOTE_CATEGORIES[0],
      contextDetail: "",
      message: "",
    },
  });

  const messageValue = useWatch({ control, name: "message" }) ?? "";

  const handleCopy = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success(`${label} copied to clipboard`);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      toast.error("Could not copy automatically—please select and copy manually.");
    }
  };

  const handleAutofillAccount = () => {
    if (!user) return;
    setValue("fullName", user.name, { shouldValidate: true });
    setValue("email", user.email, { shouldValidate: true });
    if (user.phone) {
      setValue("phone", user.phone, { shouldValidate: true });
    }
    toast.success("Filled your Rentora account details.");
  };

  const onSubmit = async (values: ContactFormValues) => {
    const result = await submitEnquiryAction({
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      companyName: values.organization || undefined,
      equipmentNeeded: values.equipmentCategory || QUOTE_CATEGORIES[0],
      message: values.contextDetail
        ? `[${activeTopic.label} - ${values.contextDetail}] ${values.message}`
        : `[${activeTopic.label}] ${values.message}`,
      topic: activeTopic.id,
      contextDetail: values.contextDetail || undefined,
    });

    if (!result.ok) {
      toast.error(result.error ?? "Could not send your message. Please try again.");
      return;
    }

    const refId = result.reference ?? generateSupportTicketId();

    setSubmittedTicket({
      reference: refId,
      topicLabel: activeTopic.label,
      routedDesk: activeTopic.routedDesk,
      sla: activeTopic.sla,
      fullName: values.fullName,
      email: values.email,
    });

    toast.success(`Inquiry received (${refId}) — routed to ${activeTopic.routedDesk}.`);
    reset();
  };

  const inputBaseClass =
    "h-10.5 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20";

  return (
    <section className="py-12 sm:py-16">
      <div className="rentora-container">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN (7 cols): Interactive Topic-Aware Contact Form */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              {/* Top Form Header & Topic Selector */}
              <div className="border-b border-border bg-[#F5F5F8]/80 p-5 sm:p-6 dark:bg-[#1A1340]/75">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-xl font-extrabold text-foreground uppercase sm:text-2xl">
                      Send a Message to Rentora
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                      Pick a topic so your request routes directly to the right team.
                    </p>
                  </div>

                  {isHydrated && isAuthenticated && user && !submittedTicket && (
                    <button
                      type="button"
                      onClick={handleAutofillAccount}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#301078]/25 bg-card px-3 py-1.5 text-xs font-semibold text-[#301078] transition-colors hover:border-[#301078] hover:bg-[#301078]/5 dark:border-[#A7F000]/35 dark:text-[#A7F000] dark:hover:bg-[#A7F000]/10"
                    >
                      <UserCheck className="size-3.5" />
                      Fill from Account
                    </button>
                  )}
                </div>

                {/* Animated Topic Switcher Tabs */}
                <div
                  role="tablist"
                  aria-label="Choose inquiry topic"
                  className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {INQUIRY_TOPICS.map((topic) => {
                    const Icon = TOPIC_ICONS[topic.id];
                    const isActive = selectedTopic === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          setSelectedTopic(topic.id);
                          setSubmittedTicket(null);
                        }}
                        className={cn(
                          "relative flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors",
                          isActive
                            ? "border-transparent text-white dark:text-[#17113B]"
                            : "border-border bg-card text-muted-foreground hover:border-[#301078]/35 hover:text-foreground"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="contactTopicPill"
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 400, damping: 30 }
                            }
                            className="absolute inset-0 rounded-xl bg-[#301078] dark:bg-[#A7F000]"
                          />
                        )}
                        <Icon className="relative z-10 size-3.5 shrink-0" />
                        <span className="relative z-10 truncate">
                          {topic.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Routing Helper Banner */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTopic.id}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
                    transition={{ duration: 0.2 }}
                    className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs"
                  >
                    <span className="text-muted-foreground">
                      {activeTopic.helperText}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#301078]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
                      <Clock className="size-3" />
                      {activeTopic.sla}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Form Body OR Confirmation Ticket State */}
              <div className="p-5 sm:p-7">
                <AnimatePresence mode="wait">
                  {submittedTicket ? (
                    <motion.div
                      key="ticket-confirmed"
                      initial={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.97, y: 10 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="rounded-2xl border border-[#301078]/20 bg-[#F5F5F8] p-6 text-center sm:p-8 dark:border-[#A7F000]/30 dark:bg-[#1A1340]"
                    >
                      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#A7F000] text-[#17113B] shadow-md">
                        <CheckCircle2 className="size-7" />
                      </span>
                      <h3 className="mt-4 font-heading text-2xl font-extrabold text-foreground">
                        Dispatch Request Logged
                      </h3>
                      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                        Thanks,{" "}
                        <span className="font-semibold text-foreground">
                          {submittedTicket.fullName}
                        </span>
                        . Your{" "}
                        <span className="font-semibold text-foreground">
                          {submittedTicket.topicLabel}
                        </span>{" "}
                        request is routed to{" "}
                        <span className="font-semibold text-[#301078] dark:text-[#A7F000]">
                          {submittedTicket.routedDesk}
                        </span>
                        .
                      </p>

                      <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3 text-left text-xs">
                        <div className="rounded-xl border border-border bg-card p-3">
                          <p className="text-muted-foreground">Ticket Reference</p>
                          <p className="mt-0.5 font-heading text-sm font-extrabold text-foreground tabular-nums">
                            {submittedTicket.reference}
                          </p>
                        </div>
                        <div className="rounded-xl border border-border bg-card p-3">
                          <p className="text-muted-foreground">Expected Reply</p>
                          <p className="mt-0.5 font-heading text-sm font-extrabold text-[#301078] dark:text-[#A7F000]">
                            {submittedTicket.sla}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-xs text-muted-foreground">
                        A confirmation copy is ready for{" "}
                        <span className="font-medium text-foreground">
                          {submittedTicket.email}
                        </span>
                        .
                      </p>

                      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <Button
                          type="button"
                          variant="purple"
                          onClick={() => setSubmittedTicket(null)}
                          className="rounded-xl dark:bg-[#A7F000] dark:text-[#17113B] dark:hover:bg-[#94D600]"
                        >
                          <RotateCcw className="size-4" />
                          Send Another Message
                        </Button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="contact-form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      onSubmit={handleSubmit(onSubmit)}
                      noValidate
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-full-name"
                            className="mb-1.5 block text-xs font-semibold text-foreground"
                          >
                            Full Name *
                          </label>
                          <input
                            id="contact-full-name"
                            type="text"
                            autoComplete="name"
                            placeholder="Nadia Rahman"
                            aria-invalid={!!errors.fullName}
                            {...register("fullName")}
                            className={cn(
                              inputBaseClass,
                              errors.fullName && "border-destructive"
                            )}
                          />
                          {errors.fullName && (
                            <p className="mt-1 text-xs text-destructive">
                              {errors.fullName.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="contact-email"
                            className="mb-1.5 block text-xs font-semibold text-foreground"
                          >
                            Email Address *
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            autoComplete="email"
                            placeholder="name@company.com"
                            aria-invalid={!!errors.email}
                            {...register("email")}
                            className={cn(
                              inputBaseClass,
                              errors.email && "border-destructive"
                            )}
                          />
                          {errors.email && (
                            <p className="mt-1 text-xs text-destructive">
                              {errors.email.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-phone"
                            className="mb-1.5 block text-xs font-semibold text-foreground"
                          >
                            Phone / WhatsApp Number *
                          </label>
                          <input
                            id="contact-phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="+880 1XXX-XXXXXX"
                            aria-invalid={!!errors.phone}
                            {...register("phone")}
                            className={cn(
                              inputBaseClass,
                              errors.phone && "border-destructive"
                            )}
                          />
                          {errors.phone && (
                            <p className="mt-1 text-xs text-destructive">
                              {errors.phone.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="contact-org"
                            className="mb-1.5 block text-xs font-semibold text-foreground"
                          >
                            Company or Team (Optional)
                          </label>
                          <input
                            id="contact-org"
                            type="text"
                            autoComplete="organization"
                            placeholder="Contractor, studio, or fleet name"
                            {...register("organization")}
                            className={inputBaseClass}
                          />
                        </div>
                      </div>

                      {/* Topic-Aware Contextual Field Row */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-context"
                            className="mb-1.5 block text-xs font-semibold text-foreground"
                          >
                            {activeTopic.contextFieldLabel}
                          </label>
                          <input
                            id="contact-context"
                            type="text"
                            placeholder={activeTopic.contextPlaceholder}
                            {...register("contextDetail")}
                            className={inputBaseClass}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="contact-category"
                            className="mb-1.5 block text-xs font-semibold text-foreground"
                          >
                            Equipment Sector
                          </label>
                          <select
                            id="contact-category"
                            {...register("equipmentCategory")}
                            className={inputBaseClass}
                          >
                            {QUOTE_CATEGORIES.map((category) => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label
                            htmlFor="contact-message"
                            className="text-xs font-semibold text-foreground"
                          >
                            How Can We Help? *
                          </label>
                          <span className="text-[11px] text-muted-foreground tabular-nums">
                            {messageValue.length} / 600
                          </span>
                        </div>
                        <textarea
                          id="contact-message"
                          rows={4}
                          maxLength={600}
                          placeholder={activeTopic.messagePlaceholder}
                          aria-invalid={!!errors.message}
                          {...register("message")}
                          className={cn(
                            "w-full rounded-xl border border-border bg-background p-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#301078] focus:ring-2 focus:ring-[#301078]/15 dark:focus:border-[#A7F000] dark:focus:ring-[#A7F000]/20",
                            errors.message && "border-destructive"
                          )}
                        />
                        {errors.message && (
                          <p className="mt-1 text-xs text-destructive">
                            {errors.message.message}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-start justify-between gap-3 pt-2 sm:flex-row sm:items-center">
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MessageSquare className="size-3.5 text-[#301078] dark:text-[#A7F000]" />
                          Routes to{" "}
                          <strong className="text-foreground">
                            {activeTopic.routedDesk}
                          </strong>
                        </p>

                        <Button
                          type="submit"
                          variant="lime"
                          size="lg"
                          disabled={isSubmitting}
                          className="w-full rounded-xl font-bold sm:w-auto"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="size-4 animate-spin" />
                              Sending Request...
                            </>
                          ) : (
                            <>
                              <Send className="size-4" />
                              Send Dispatch Request
                              <ArrowRight className="size-4" />
                            </>
                          )}
                        </Button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Direct Channels, Hours & UpperCodes Desk */}
          <div className="space-y-5 lg:col-span-5">
            {/* Direct Contact Card with Copy-to-Clipboard */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs">
              <h2 className="font-heading text-lg font-extrabold text-foreground uppercase">
                Direct Channels
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Call or copy our dispatch details straight to your notes.
              </p>

              <div className="mt-4 space-y-3">
                {/* Phone Row */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-[#F5F5F8]/80 p-3.5 dark:bg-[#1A1340]/75">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#301078] text-[#A7F000]">
                      <Phone className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Phone &amp; WhatsApp Dispatch
                      </p>
                      <a
                        href={RENTORA_CONTACT.phoneHref}
                        className="block truncate font-heading text-sm font-bold text-foreground tabular-nums hover:text-[#301078] dark:hover:text-[#A7F000]"
                      >
                        {RENTORA_CONTACT.phone}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy("phone", RENTORA_CONTACT.phone, "Phone number")
                    }
                    aria-label="Copy phone number"
                    className="flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-[#301078] hover:text-[#301078] dark:hover:border-[#A7F000] dark:hover:text-[#A7F000]"
                  >
                    {copiedKey === "phone" ? (
                      <Check className="size-4 text-emerald-600 dark:text-[#A7F000]" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </div>

                {/* Email Row */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-[#F5F5F8]/80 p-3.5 dark:bg-[#1A1340]/75">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#301078] text-[#A7F000]">
                      <Mail className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Bookings &amp; Fleet Quotes
                      </p>
                      <a
                        href={RENTORA_CONTACT.emailHref}
                        className="block truncate font-heading text-sm font-bold text-foreground hover:text-[#301078] dark:hover:text-[#A7F000]"
                      >
                        {RENTORA_CONTACT.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy("email", RENTORA_CONTACT.email, "Email address")
                    }
                    aria-label="Copy email address"
                    className="flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-[#301078] hover:text-[#301078] dark:hover:border-[#A7F000] dark:hover:text-[#A7F000]"
                  >
                    {copiedKey === "email" ? (
                      <Check className="size-4 text-emerald-600 dark:text-[#A7F000]" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Operating Hours Card */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <Clock className="size-4.5 text-[#301078] dark:text-[#A7F000]" />
                <h2 className="font-heading text-base font-extrabold text-foreground uppercase">
                  Dispatch &amp; Support Hours
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {RENTORA_CONTACT.supportHours.map((slot) => (
                  <div
                    key={slot.days}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border/80 bg-background/70 px-3.5 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-foreground">{slot.days}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {slot.note}
                      </p>
                    </div>
                    <span className="shrink-0 font-heading font-bold text-[#301078] tabular-nums dark:text-[#A7F000]">
                      {slot.hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* UpperCodes IT Solution Engineering & Platform Support Card */}
            <div className="rounded-3xl bg-[#17113B] p-6 text-white shadow-md">
              <div className="flex items-center gap-3">
                <UpperCodesLogoMark className="size-10" />
                <div>
                  <p className="text-[11px] font-medium text-white/60">
                    Platform Engineering &amp; Tech Support
                  </p>
                  <p className="font-heading text-base font-extrabold text-white">
                    {UPPERCODES_BRAND.company}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-white/75">
                For custom integrations, enterprise fleet portals, or technical
                bug reports, connect directly with the UpperCodes engineering
                team.
              </p>

              <div className="mt-4 space-y-2 border-t border-white/12 pt-4 text-xs text-white/85">
                <a
                  href={UPPERCODES_BRAND.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 transition-colors hover:text-[#A7F000]"
                >
                  <Globe className="size-3.5 text-[#A7F000]" />
                  <span>{UPPERCODES_BRAND.websiteDisplay}</span>
                  <ExternalLink className="size-3 opacity-60" />
                </a>
                <a
                  href={UPPERCODES_BRAND.emailHref}
                  className="flex items-center gap-2 transition-colors hover:text-[#A7F000]"
                >
                  <Mail className="size-3.5 text-[#A7F000]" />
                  <span>{UPPERCODES_BRAND.email}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
