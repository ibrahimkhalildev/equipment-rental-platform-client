"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { RentoraLogo } from "@/components/brand/rentora-logo";
import { UPPERCODES_BRAND } from "@/data/mock-data";

interface AuthSplitShellProps {
  badge: string;
  panelTitle: string;
  panelDescription: string;
  highlights: string[];
  children: React.ReactNode;
}

export function AuthSplitShell({
  badge,
  panelTitle,
  panelDescription,
  highlights,
  children,
}: AuthSplitShellProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative min-h-[calc(100vh-110px)] bg-[#F5F5F8] py-10 sm:py-14 dark:bg-[#0E0A21]">
      <div className="rentora-container">
        <div className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-border bg-card shadow-xl lg:grid-cols-12">
          {/* Left Industrial Brand Showcase Panel */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-[#17113B] p-9 text-white lg:col-span-5 lg:flex">
            <Image
              src="/images/hero/auth-industrial.jpg"
              alt="Rentora commercial equipment fleet yard at twilight"
              fill
              priority
              sizes="45vw"
              className="object-cover object-center opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#301078]/90 via-[#17113B]/82 to-[#17113B]/96" />

            {/* Top Brand & Badge */}
            <div className="relative z-10">
              <RentoraLogo variant="dark" showSubtitle size="md" />

              <span className="mt-8 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#A7F000] uppercase backdrop-blur-xs">
                <ShieldCheck className="size-3.5" />
                {badge}
              </span>

              <h2 className="mt-4 font-heading text-3xl leading-tight font-extrabold tracking-tight text-white">
                {panelTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                {panelDescription}
              </p>

              <ul className="mt-6 space-y-3">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-white/90"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#A7F000]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bottom Subtle Return & Attribution */}
            <div className="relative z-10 mt-10 flex items-center justify-between border-t border-white/15 pt-5 text-[11px] text-white/65">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-medium text-white/80 transition-colors hover:text-[#A7F000]"
              >
                <ArrowLeft className="size-3.5" />
                Back to Marketplace
              </Link>
              <span>Engineered by {UPPERCODES_BRAND.company.split(" ")[0]}</span>
            </div>
          </div>

          {/* Right Form Container */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
