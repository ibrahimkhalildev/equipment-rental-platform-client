"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { AboutHeroMosaic } from "@/components/about/about-hero-mosaic";
import { ImpactCountersStrip } from "@/components/about/impact-counters-strip";
import { StoryAndComparison } from "@/components/about/story-and-comparison";
import { RegionalHubsShowcase } from "@/components/about/regional-hubs-showcase";
import { TeamAndStudioSection } from "@/components/about/team-and-studio-section";
import type { CategoryMeta } from "@/types";

export function AboutView({ categories }: { categories: CategoryMeta[] }) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div className="relative">
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed top-[68px] right-0 left-0 z-30 h-[2.5px] origin-left bg-gradient-to-r from-[#301078] via-[#A7F000] to-[#A7F000]"
        />
      )}

      <AboutHeroMosaic />
      <ImpactCountersStrip />
      <StoryAndComparison />
      <RegionalHubsShowcase categories={categories} />
      <TeamAndStudioSection />
    </div>
  );
}
