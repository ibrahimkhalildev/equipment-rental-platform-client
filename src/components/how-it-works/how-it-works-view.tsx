"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { HeroDispatchStage } from "@/components/how-it-works/hero-dispatch-stage";
import { AnimatedWorkflowTimeline } from "@/components/how-it-works/animated-workflow-timeline";
import { BookingCostSimulator } from "@/components/how-it-works/booking-cost-simulator";
import { TrustArchitectureSection } from "@/components/how-it-works/trust-architecture-section";
import { HowItWorksFaq } from "@/components/how-it-works/how-it-works-faq";
import type { JourneyRole } from "@/components/how-it-works/how-it-works-data";
import type { Equipment } from "@/types";

export function HowItWorksView({ equipment }: { equipment: Equipment[] }) {
  const prefersReduced = useReducedMotion();
  const [role, setRole] = React.useState<JourneyRole>("renter");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div className="relative">
      {/* Subtle Scroll Reading Progress Hairline Below Sticky Header */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed top-[68px] right-0 left-0 z-30 h-[2.5px] origin-left bg-gradient-to-r from-[#301078] via-[#A7F000] to-[#A7F000]"
        />
      )}

      <HeroDispatchStage role={role} onRoleChange={setRole} />
      <AnimatedWorkflowTimeline role={role} onRoleChange={setRole} />
      <BookingCostSimulator equipment={equipment} />
      <TrustArchitectureSection />
      <HowItWorksFaq />
    </div>
  );
}
