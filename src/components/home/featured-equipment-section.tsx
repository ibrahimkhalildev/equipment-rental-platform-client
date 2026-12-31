"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { EquipmentCard } from "@/components/equipment/equipment-card";
import { buttonVariants } from "@/components/ui/button";
import { useAppStore } from "@/providers/app-store-provider";
import { cn } from "cn";

export function FeaturedEquipmentSection() {
  const { equipment } = useAppStore();
  const prefersReduced = useReducedMotion();

  // Mirrors MongoDB .limit(6) on approved equipment
  const featuredItems = equipment
    .filter((item) => item.status === "Approved")
    .slice(0, 6);

  return (
    <section className="border-y border-border/70 bg-white py-16 sm:py-20 dark:bg-[#130E2E]">
      <div className="rentora-container">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
              Featured Rentora Listings
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Hand-checked, admin-approved equipment ready for immediate
              reservation with clear daily, weekly, and monthly rates.
            </p>
          </div>
          <Link
            href="/equipment"
            className={cn(
              buttonVariants({ variant: "lime", size: "lg" }),
              "w-fit rounded-xl"
            )}
          >
            Open Full Marketplace
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* 6 Equal-Height Cards in Uniform 3-Column Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredItems.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="h-full"
            >
              <EquipmentCard item={item} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
