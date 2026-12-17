import Header from "@/components/layout/header";
import Hero from "@/components/sections/hero";
import HeroPreview from "@/components/sections/hero-preview";
import FeatureIntro from "@/components/sections/feature-intro";
import ProblemSection from "@/components/sections/problem-section";
import FeaturesGrid from "@/components/sections/features-grid";
import DevResources from "@/components/sections/dev-resources";
import GlobalMetrics from "@/components/sections/global-metrics";
import MonetizationStack from "@/components/sections/monetization-stack";
import PartnerProgram from "@/components/sections/partner-program";
import Testimonials from "@/components/sections/testimonials";
import Comparison from "@/components/sections/comparison";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";

export default function MarketingPage() {
  return (
    <PageBackbone>
      <Header />
      <Hero />
      <HeroPreview />
      <div className="w-full border-t border-zinc-200" />
      <div className="relative max-w-7xl mx-auto">
        <FeatureIntro />
        <ProblemSection />
        <DevResources />
        <FeaturesGrid />
        <PartnerProgram />
        <MonetizationStack />
        <GlobalMetrics />
        <Testimonials />
        <Comparison />
      </div>
      <Footer />
    </PageBackbone>
  );
}