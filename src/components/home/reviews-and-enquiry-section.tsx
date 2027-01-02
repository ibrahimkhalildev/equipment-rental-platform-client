"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Quote,
  Send,
  Star,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { submitEnquiryAction } from "@/actions/marketplace-actions";
import { EQUIPMENT_CATEGORIES } from "@/data/mock-data";
import { RentoraLogo } from "@/components/brand/rentora-logo";
import { Button } from "@/components/ui/button";
import type { Review } from "@/types";

interface ReviewsAndEnquirySectionProps {
  reviews: Review[];
}

export function ReviewsAndEnquirySection({
  reviews,
}: ReviewsAndEnquirySectionProps) {
  const prefersReduced = useReducedMotion();
  const [submitting, setSubmitting] = React.useState(false);
  const [formState, setFormState] = React.useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    equipmentNeeded: EQUIPMENT_CATEGORIES[0] as string,
    message: "",
  });

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.fullName.trim() || !formState.email.trim() || !formState.phone.trim()) {
      toast.error("Please fill in your name, email address, and phone number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubmitting(true);
    const result = await submitEnquiryAction({
      fullName: formState.fullName.trim(),
      companyName: formState.companyName.trim() || undefined,
      email: formState.email.trim(),
      phone: formState.phone.trim(),
      equipmentNeeded: formState.equipmentNeeded,
      message: formState.message.trim() || undefined,
    });
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error ?? "Could not submit your request. Please try again.");
      return;
    }

    toast.success(
      "Request sent! Rentora's coordination desk will follow up with matching owner availability."
    );
    setFormState({
      fullName: "",
      companyName: "",
      email: "",
      phone: "",
      equipmentNeeded: EQUIPMENT_CATEGORIES[0],
      message: "",
    });
  };

  return (
    <>
      {/* Customer Reviews Section */}
      <section className="border-y border-border/70 bg-white py-16 sm:py-20 dark:bg-[#130E2E]">
        <div className="rentora-container">
          <div className="max-w-xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
              What Rentora Renters Say
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Real feedback from civil engineers, film producers, warehouse
              leads, and event coordinators who rent through Rentora.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {reviews.map((review, idx) => (
              <motion.article
                key={review.id}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="flex h-full flex-col rounded-2xl border border-border bg-[#F5F5F8]/70 p-6 shadow-xs transition-all hover:border-[#301078]/35 hover:bg-card hover:shadow-md dark:bg-[#1A1340]/80 dark:hover:border-[#A7F000]/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="size-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="size-5 text-[#301078]/25 dark:text-[#A7F000]/30" />
                </div>

                <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground/90">
                  &ldquo;{review.comment}&rdquo;
                </p>

                <div className="mt-4 rounded-lg bg-[#301078]/6 px-2.5 py-1.5 text-[11px] font-semibold text-[#301078] dark:bg-[#A7F000]/12 dark:text-[#A7F000]">
                  Booked: {review.equipmentRented}
                </div>

                <div className="mt-4 flex items-center gap-3 border-t border-border/80 pt-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#301078] font-heading text-xs font-bold text-[#A7F000]">
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold text-foreground">
                      {review.customerName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {review.role}, {review.company}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Custom Fleet Request Section */}
      <section id="rentora-request" className="py-16 sm:py-20">
        <div className="rentora-container">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10 lg:grid-cols-12">
            {/* Left Copy + Rentora Request Preview Card */}
            <div className="flex flex-col gap-6 lg:col-span-6">
              <div>
                <h2 className="font-heading text-3xl leading-tight font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
                  Planning a Multi-Machine Deployment?
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Tell Rentora what your site, studio, or venue requires—we
                  connect you directly with verified owners holding ready stock.
                </p>
              </div>

              <div className="w-full max-w-sm rounded-2xl border-4 border-[#17113B] bg-[#F5F5F8] p-5 shadow-md dark:border-[#301078] dark:bg-[#140F33]">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <RentoraLogo size="sm" href="" />
                  <span className="rounded-full bg-[#A7F000] px-2 py-0.5 text-[10px] font-bold text-[#17113B]">
                    Rentora Desk
                  </span>
                </div>
                <p className="mt-3.5 font-heading text-sm font-bold text-foreground">
                  Custom Fleet Request
                </p>
                <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                  {[
                    "Specify Equipment Category",
                    "Set Target Dates & Duration",
                    "Share Site or Venue Location",
                    "Receive Verified Owner Options",
                  ].map((step) => (
                    <li key={step} className="flex items-center gap-2 text-foreground/90">
                      <CheckCircle2 className="size-4 shrink-0 text-[#301078] dark:text-[#A7F000]" />
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Request Form */}
            <div className="rounded-2xl border border-border bg-[#F5F5F8] p-6 dark:bg-[#1A1340] lg:col-span-6">
              <div className="flex items-center gap-2">
                <Zap className="size-4.5 text-[#301078] dark:text-[#A7F000]" />
                <h3 className="font-heading text-base font-extrabold tracking-wide text-foreground uppercase">
                  Send a Fleet Request
                </h3>
              </div>

              <form onSubmit={handleEnquirySubmit} className="mt-4 space-y-3.5">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="eq-full-name"
                      className="mb-1 block text-xs font-semibold text-foreground"
                    >
                      Your Name *
                    </label>
                    <input
                      id="eq-full-name"
                      type="text"
                      required
                      value={formState.fullName}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, fullName: e.target.value }))
                      }
                      placeholder="Full name"
                      className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="eq-company"
                      className="mb-1 block text-xs font-semibold text-foreground"
                    >
                      Organization
                    </label>
                    <input
                      id="eq-company"
                      type="text"
                      value={formState.companyName}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, companyName: e.target.value }))
                      }
                      placeholder="Company or team (optional)"
                      className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="eq-email"
                      className="mb-1 block text-xs font-semibold text-foreground"
                    >
                      Work Email *
                    </label>
                    <input
                      id="eq-email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder="name@company.com"
                      className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="eq-phone"
                      className="mb-1 block text-xs font-semibold text-foreground"
                    >
                      Contact Number *
                    </label>
                    <input
                      id="eq-phone"
                      type="tel"
                      required
                      value={formState.phone}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, phone: e.target.value }))
                      }
                      placeholder="+880 1XXX-XXXXXX"
                      className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="eq-category"
                    className="mb-1 block text-xs font-semibold text-foreground"
                  >
                    Equipment Category
                  </label>
                  <select
                    id="eq-category"
                    value={formState.equipmentNeeded}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        equipmentNeeded: e.target.value,
                      }))
                    }
                    className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                  >
                    {EQUIPMENT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="eq-message"
                    className="mb-1 block text-xs font-semibold text-foreground"
                  >
                    Brief Scope (Optional)
                  </label>
                  <textarea
                    id="eq-message"
                    rows={2}
                    maxLength={400}
                    value={formState.message}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, message: e.target.value }))
                    }
                    placeholder="Target dates, site location, or units required..."
                    className="w-full rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-[#301078] dark:focus:border-[#A7F000]"
                  />
                </div>

                <Button
                  type="submit"
                  variant="lime"
                  size="lg"
                  disabled={submitting}
                  className="w-full rounded-xl text-sm font-bold"
                >
                  {submitting ? (
                    "Sending Request..."
                  ) : (
                    <>
                      <Send className="size-4" />
                      Submit Fleet Request
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
