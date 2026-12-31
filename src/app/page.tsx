import { PublicShell } from "@/components/layout/public-shell";
import { HeroBanner } from "@/components/home/hero-banner";
import { StatsStrip } from "@/components/home/stats-strip";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedEquipmentSection } from "@/components/home/featured-equipment-section";
import { AvailabilityPackagesSection } from "@/components/home/availability-packages-section";
import { WhyChooseAndPortalSection } from "@/components/home/why-choose-and-portal-section";
import { HowItWorksAndCaseStudy } from "@/components/home/how-it-works-and-case-study";
import { ReviewsAndEnquirySection } from "@/components/home/reviews-and-enquiry-section";

export default function HomePage() {
  return (
    <PublicShell>
      <HeroBanner />
      <StatsStrip />
      <CategoriesSection />
      <FeaturedEquipmentSection />
      <AvailabilityPackagesSection />
      <WhyChooseAndPortalSection />
      <HowItWorksAndCaseStudy />
      <ReviewsAndEnquirySection />
    </PublicShell>
  );
}
