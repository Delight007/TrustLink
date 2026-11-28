import { Reveal } from "@/components/public/ScrollReveal";
import { FeatureHighlights } from "@/components/public/FeatureHighlights";
import { FinalCTASection } from "@/components/public/FinalCTASection";
import { HeroSection } from "@/components/public/HeroSection";
import { HowItWorksSection } from "@/components/public/HowItWorksSection";
import { ProductPreviewSection } from "@/components/public/ProductPreviewSection";
import { SecuritySection } from "@/components/public/SecuritySection";
import { TrustBenefitsBar } from "@/components/public/TrustBenefitsBar";

/** Public homepage — composes section components only. */
export default function PublicHomeScreen() {
  return (
    <>
      <HeroSection />
      <Reveal>
        <TrustBenefitsBar />
      </Reveal>
      <Reveal>
        <HowItWorksSection />
      </Reveal>
      <Reveal>
        <ProductPreviewSection />
      </Reveal>
      <Reveal>
        <FeatureHighlights />
      </Reveal>
      <Reveal>
        <SecuritySection />
      </Reveal>
      <Reveal>
        <FinalCTASection />
      </Reveal>
    </>
  );
}
