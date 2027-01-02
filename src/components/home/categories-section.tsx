"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import type { CategoryMeta } from "@/types";

interface CategoriesSectionProps {
  categories: CategoryMeta[];
}

export function CategoriesSection({ categories }: CategoriesSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section className="py-16 sm:py-20">
      <div className="rentora-container">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#17113B] uppercase sm:text-4xl dark:text-white">
              Browse Rentora Categories
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Six specialized equipment sectors under one marketplace—compare
              vetted machines, check live stock, and reserve in minutes.
            </p>
          </div>
          <Link
            href="/equipment"
            className={cn(
              buttonVariants({ variant: "outline-purple", size: "lg" }),
              "w-fit rounded-xl"
            )}
          >
            See All Equipment
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* 6 Equal-Ratio Category Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.name}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
            >
              <Link
                href={`/equipment?category=${encodeURIComponent(cat.name)}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#301078]/40 hover:shadow-md dark:hover:border-[#A7F000]/45"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute right-3 bottom-3 rounded-lg bg-[#17113B]/85 px-2.5 py-1 text-[11px] font-semibold text-[#A7F000] backdrop-blur-xs tabular-nums">
                    {cat.count} {cat.count === 1 ? "Listing" : "Listings"}
                  </span>
                </div>

                <div className="flex flex-1 items-center justify-between gap-3 p-4.5">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-foreground transition-colors group-hover:text-[#301078] dark:group-hover:text-[#A7F000]">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {cat.examples}
                    </p>
                  </div>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#301078] text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-[#A7F000] group-hover:text-[#17113B] dark:bg-[#A7F000] dark:text-[#17113B]">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
