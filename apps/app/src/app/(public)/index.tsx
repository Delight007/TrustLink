import { Redirect } from "expo-router";
import { Platform } from "react-native";

import { Reveal } from "@/components/public/ScrollReveal";
import { FeatureHighlights } from "@/components/public/FeatureHighlights";
import { FinalCTASection } from "@/components/public/FinalCTASection";
import { HeroSection } from "@/components/public/HeroSection";
import { HowItWorksSection } from "@/components/public/HowItWorksSection";
import { ProductPreviewSection } from "@/components/public/ProductPreviewSection";
import { SecuritySection } from "@/components/public/SecuritySection";
import { TrustBenefitsBar } from "@/components/public/TrustBenefitsBar";

/** Public homepage — web only. Native apps go straight to login. */
export default function PublicHomeScreen() {
  if (Platform.OS !== "web") {
    return <Redirect href="/login" />;
  }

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
