import { Navbar } from "@/components/user/landing/Navbar";
import { Hero } from "@/components/user/landing/Hero";
import { ValueProps } from "@/components/user/landing/ValueProps";
import { TierPreview } from "@/components/user/landing/TierPreview";
import { HowItWorks } from "@/components/user/landing/HowItWorks";
import { TrustSection } from "@/components/user/landing/TrustSection";
import { Footer } from "@/components/user/landing/Footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <ValueProps />
      <TierPreview />
      <HowItWorks />
      <TrustSection />
      <Footer />
    </div>
  );
}
