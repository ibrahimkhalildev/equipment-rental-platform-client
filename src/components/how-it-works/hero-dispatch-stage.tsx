"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  HardHat,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import {
  DISPATCH_STAGES,
  HERO_COPY,
  type JourneyRole,
} from "@/components/how-it-works/how-it-works-data";

interface HeroDispatchStageProps {
  role: JourneyRole;
  onRoleChange: (role: JourneyRole) => void;
}

const STAGE_INTERVAL_MS = 4600;

export function HeroDispatchStage({
  role,
  onRoleChange,
}: HeroDispatchStageProps) {
  const prefersReduced = useReducedMotion();
  const [stageState, setStageState] = React.useState<{
    role: JourneyRole;
    index: number;
  }>({ role, index: 0 });
  const [isPaused, setIsPaused] = React.useState(false);

  const stages = DISPATCH_STAGES[role];
  const stageIdx = stageState.role === role ? stageState.index : 0;
  const activeStage = stages[stageIdx] ?? stages[0];
  const copy = HERO_COPY[role];

  const setStageIdx = React.useCallback(
    (nextIndex: number) => {
      setStageState({ role, index: nextIndex });
    },
    [role]
  );

  React.useEffect(() => {
    if (prefersReduced || isPaused) return;
    const timer = window.setInterval(() => {
      setStageState((prev) => ({
        role,
        index:
          prev.role === role
            ? (prev.index + 1) % stages.length
            : 1 % stages.length,
      }));
    }, STAGE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [prefersReduced, isPaused, stages.length, role]);

  const statusToneClass =
    activeStage.statusTone === "lime"
      ? "bg-[#A7F000] text-[#17113B]"
      : activeStage.statusTone === "emerald"
      ? "bg-emerald-500 text-white"
      : "bg-[#301078] text-[#A7F000] ring-1 ring-[#A7F000]/40";

  return (
    <section className="relative overflow-hidden bg-[#17113B] text-white">
      {/* Atmospheric Right-Half Worksite Photo Backdrop */}
      <div className="absolute inset-0 overflow-hidden lg:left-[48%]">
        <AnimatePresence mode="wait">
          <motion.div
            key={role}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={copy.backdropImage}
              alt={copy.backdropAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover object-center opacity-35"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-br from-[#17113B]/92 via-[#230B5A]/75 to-[#17113B]/90" />
      </div>

      {/* Rentora Signature Diagonal Purple Architecture + Crisp Lime Seam */}
      <div
        aria-hidden="true"
        className="hero-diagonal-panel pointer-events-none absolute inset-y-0 left-0 hidden w-[56.4%] bg-[#A7F000]/85 lg:block"
      />
      <div
        aria-hidden="true"
        className="hero-diagonal-panel pointer-events-none absolute inset-y-0 left-0 hidden w-[56%] bg-gradient-to-br from-[#230B5A] via-[#301078] to-[#3B1691] lg:block"
      />

      {/* Subtle Structural Grid Accent on Right Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 opacity-[0.07] lg:block"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="rentora-container relative z-10 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Role Switcher + Direct Copy + CTAs */}
          <div className="lg:col-span-6">
            {/* Synchronized Role Toggle */}
            <div
              role="tablist"
              aria-label="Choose your Rentora workflow perspective"
              className="inline-flex items-center rounded-2xl border border-white/15 bg-[#17113B]/75 p-1.5 backdrop-blur-md"
            >
              {(
                [
                  { id: "renter", label: "Renting Equipment", icon: HardHat },
                  { id: "owner", label: "Listing a Fleet", icon: Building2 },
                ] as const
              ).map((option) => {
                const Icon = option.icon;
                const active = role === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onRoleChange(option.id)}
                    className={cn(
                      "relative flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors sm:text-sm",
                      active
                        ? "text-[#17113B]"
                        : "text-white/80 hover:text-white"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="heroRolePill"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 380, damping: 30 }
                        }
                        className="absolute inset-0 rounded-xl bg-[#A7F000] shadow-md"
                      />
                    )}
                    <Icon className="relative z-10 size-4" />
                    <span className="relative z-10">{option.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Animated Headline & Value Prop */}
            <div className="mt-7 min-h-[195px] sm:min-h-[210px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={role}
                  initial={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }
                  }
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="font-heading text-4xl leading-[1.04] font-extrabold tracking-tight text-white uppercase sm:text-5xl lg:text-[52px]">
                    {copy.headlineTop}{" "}
                    <span className="text-[#A7F000]">{copy.headlineAccent}</span>
                  </h1>
                  <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">
                    {copy.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Link
                href={copy.primaryCta.href}
                className={cn(
                  buttonVariants({ variant: "lime", size: "lg" }),
                  "h-12 rounded-xl px-6 text-sm font-bold shadow-lg shadow-black/25"
                )}
              >
                {copy.primaryCta.label}
                <ArrowRight className="size-4" />
              </Link>
              <a
                href={copy.secondaryCta.href}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 rounded-xl border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white hover:text-[#17113B]"
                )}
              >
                {copy.secondaryCta.label}
              </a>
            </div>

            {/* Concise Operational Proof Strip */}
            <div className="mt-9 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
              {copy.highlights.map((item) => (
                <div key={item.label}>
                  <p className="font-heading text-lg font-extrabold text-[#A7F000] sm:text-xl">
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-white/75">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Live Interactive 4-Stage Dispatch Simulator */}
          <div className="lg:col-span-6">
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#120C2E]/90 p-4 shadow-2xl shadow-black/45 backdrop-blur-md sm:p-5"
            >
              {/* Top Rail: Simulator Header + Play/Pause */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#A7F000]/15 text-[#A7F000]">
                    <Sparkles className="size-4" />
                  </span>
                  <div>
                    <p className="font-heading text-xs font-bold tracking-wide text-white uppercase">
                      Interactive {role === "renter" ? "Renter" : "Owner"} Preview
                    </p>
                    <p className="text-[11px] text-white/60">
                      Click any stage to inspect how Rentora responds
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? "Resume auto-preview" : "Pause auto-preview"}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-white/80 transition-colors hover:bg-white/12 hover:text-[#A7F000]"
                >
                  {isPaused ? (
                    <>
                      <Play className="size-3" />
                      Play
                    </>
                  ) : (
                    <>
                      <Pause className="size-3" />
                      Auto
                    </>
                  )}
                </button>
              </div>

              {/* Clickable 4-Step Sequence Track */}
              <div
                role="tablist"
                aria-label="Workflow preview stages"
                className="mt-4 grid grid-cols-4 gap-2"
              >
                {stages.map((stage, idx) => {
                  const isActive = idx === stageIdx;
                  const isCompleted = idx < stageIdx;
                  return (
                    <button
                      key={`${role}-${stage.step}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setStageIdx(idx)}
                      className={cn(
                        "group relative flex cursor-pointer flex-col items-start rounded-xl border p-2.5 text-left transition-all",
                        isActive
                          ? "border-[#A7F000]/70 bg-[#301078]/85 text-white shadow-sm"
                          : isCompleted
                          ? "border-white/15 bg-white/8 text-white/85 hover:bg-white/12"
                          : "border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/8 hover:text-white/85"
                      )}
                    >
                      <span
                        className={cn(
                          "font-heading text-xs font-extrabold tabular-nums",
                          isActive
                            ? "text-[#A7F000]"
                            : isCompleted
                            ? "text-[#A7F000]/80"
                            : "text-white/45"
                        )}
                      >
                        {stage.step}
                      </span>
                      <span className="mt-0.5 line-clamp-1 text-[11px] font-semibold">
                        {stage.shortTitle}
                      </span>

                      {/* Stage Progress Bar */}
                      <span className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/15">
                        {isActive ? (
                          <motion.span
                            key={`${role}-${stage.step}-${isPaused ? "paused" : "run"}`}
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                              duration:
                                isPaused || prefersReduced
                                  ? 0.2
                                  : STAGE_INTERVAL_MS / 1000,
                              ease: "linear",
                            }}
                            className="block h-full rounded-full bg-[#A7F000]"
                          />
                        ) : (
                          <span
                            className={cn(
                              "block h-full rounded-full transition-all",
                              isCompleted ? "w-full bg-[#A7F000]/65" : "w-0"
                            )}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Active Stage Viewport */}
              <div className="mt-4 overflow-hidden rounded-2xl border border-white/12 bg-[#1A1340]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${role}-${activeStage.step}`}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: 12, scale: 0.99 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: -10, scale: 0.99 }
                    }
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {/* Visual Media Frame */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#17113B]">
                      <motion.div
                        initial={prefersReduced ? false : { scale: 1.06 }}
                        animate={prefersReduced ? false : { scale: 1 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="relative size-full"
                      >
                        <Image
                          src={activeStage.image}
                          alt={activeStage.imageAlt}
                          fill
                          sizes="(max-width: 1024px) 100vw, 540px"
                          className="object-cover"
                        />
                      </motion.div>
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1340] via-[#1A1340]/20 to-transparent" />

                      {/* Step Tag + Live Status Badge */}
                      <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-[#17113B]/85 px-2.5 py-1 font-heading text-xs font-bold text-white backdrop-blur-xs tabular-nums">
                          Stage {activeStage.step} of 04
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-md",
                            statusToneClass
                          )}
                        >
                          <span className="size-1.5 rounded-full bg-current" />
                          {activeStage.statusLabel}
                        </span>
                      </div>

                      {/* Bottom Metadata Strip */}
                      <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#17113B]/85 px-3 py-2 text-xs backdrop-blur-md">
                        <span className="truncate font-medium text-white/85">
                          {activeStage.metaLeft}
                        </span>
                        <span className="shrink-0 font-heading font-extrabold text-[#A7F000] tabular-nums">
                          {activeStage.metaRight}
                        </span>
                      </div>
                    </div>

                    {/* Stage Details & Operational Checklist */}
                    <div className="p-4 sm:p-5">
                      <h2 className="font-heading text-lg font-bold text-white sm:text-xl">
                        {activeStage.title}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                        {activeStage.summary}
                      </p>

                      <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5">
                        {activeStage.checklist.map((point, idx) => (
                          <motion.li
                            key={point}
                            initial={
                              prefersReduced
                                ? false
                                : { opacity: 0, x: -8 }
                            }
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.25,
                              delay: idx * 0.08,
                            }}
                            className="flex items-start gap-2 text-xs text-white/90"
                          >
                            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#A7F000]" />
                            <span>{point}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
