"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Clock, Headphones, Mail, Phone } from "lucide-react";
import { RENTORA_CONTACT } from "@/components/contact/contact-data";

export function ContactHeroBand() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#17113B] text-white">
      {/* Subtle Architectural Gradient & Coordinate Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-full bg-gradient-to-br from-[#301078]/85 via-[#230B5A]/75 to-[#17113B] lg:w-[55%]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-20 size-72 rounded-full bg-[#A7F000]/12 blur-3xl"
      />

      <div className="rentora-container relative z-10 py-11 sm:py-14">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          {/* Left: Direct Headline */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-xs font-semibold text-[#A7F000]">
              <span className="size-2 rounded-full bg-[#A7F000]" />
              <span>Rentora Dispatch &amp; Support Desk</span>
            </div>

            <h1 className="mt-4 font-heading text-3xl leading-[1.06] font-extrabold tracking-tight text-white uppercase sm:text-5xl">
              Direct Help for Active{" "}
              <span className="text-[#A7F000]">Rentals &amp; Fleets</span>
            </h1>

            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              Reach our coordination desk for booking changes, multi-unit
              quotes, owner onboarding, or Stripe payment assistance—no ticket
              mazes.
            </p>
          </motion.div>

          {/* Right: Fast-Action Hotline & SLA Chips */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1"
          >
            <a
              href={RENTORA_CONTACT.phoneHref}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 backdrop-blur-xs transition-colors hover:border-[#A7F000]/60 hover:bg-white/10"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#A7F000] text-[#17113B]">
                  <Phone className="size-4" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-white/65">
                    Dispatch Hotline
                  </p>
                  <p className="font-heading text-sm font-bold text-white tabular-nums group-hover:text-[#A7F000]">
                    {RENTORA_CONTACT.phone}
                  </p>
                </div>
              </div>
              <Headphones className="size-4 shrink-0 text-white/45 transition-colors group-hover:text-[#A7F000]" />
            </a>

            <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2 lg:col-span-1">
              <a
                href={RENTORA_CONTACT.emailHref}
                className="flex items-center gap-2.5 rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-xs transition-colors hover:border-[#A7F000]/50 hover:bg-white/8"
              >
                <Mail className="size-4 shrink-0 text-[#A7F000]" />
                <span className="truncate font-semibold text-white/90">
                  {RENTORA_CONTACT.email}
                </span>
              </a>

              <div className="flex items-center gap-2.5 rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-xs">
                <Clock className="size-4 shrink-0 text-[#A7F000]" />
                <span className="truncate font-medium text-white/85">
                  Avg. reply under 2 hrs
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
