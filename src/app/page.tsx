import { Suspense } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { HeroBanner } from "@/components/home/hero-banner";
import { StatsStrip } from "@/components/home/stats-strip";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedEquipmentSection } from "@/components/home/featured-equipment-section";
import { AvailabilityPackagesSection } from "@/components/home/availability-packages-section";
import { WhyChooseAndPortalSection } from "@/components/home/why-choose-and-portal-section";
import { HowItWorksAndCaseStudy } from "@/components/home/how-it-works-and-case-study";
import { ReviewsAndEnquirySection } from "@/components/home/reviews-and-enquiry-section";
import {
  fetchCategories,
  fetchFeaturedEquipment,
  fetchReviews,
} from "@/lib/api-server";

function SectionCardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <section className="py-16 sm:py-20">
      <div className="rentora-container">
        <div className="h-9 w-72 animate-pulse rounded-xl bg-muted" />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: count }).map((_, idx) => (
            <div
              key={idx}
              className="h-88 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

async function CategoriesServer() {
  const categories = await fetchCategories();
  return <CategoriesSection categories={categories} />;
}

async function FeaturedAndScheduleServer() {
  const featuredItems = await fetchFeaturedEquipment();
  return (
    <>
      <FeaturedEquipmentSection items={featuredItems} />
      <AvailabilityPackagesSection items={featuredItems} />
    </>
  );
}

async function ReviewsServer() {
  const reviews = await fetchReviews();
  return <ReviewsAndEnquirySection reviews={reviews} />;
}

export default function HomePage() {
  return (
    <PublicShell>
      <HeroBanner />
      <StatsStrip />
      <Suspense fallback={<SectionCardsSkeleton count={6} />}>
        <CategoriesServer />
      </Suspense>
      <Suspense fallback={<SectionCardsSkeleton count={6} />}>
        <FeaturedAndScheduleServer />
      </Suspense>
      <WhyChooseAndPortalSection />
      <HowItWorksAndCaseStudy />
      <Suspense fallback={<SectionCardsSkeleton count={4} />}>
        <ReviewsServer />
      </Suspense>
    </PublicShell>
  );
}
