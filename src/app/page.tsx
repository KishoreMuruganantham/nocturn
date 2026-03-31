import AnimatedShaderHero from "@/components/ui/animated-shader-hero";
import { Features8 } from "@/components/blocks/features-8";
import { TrustedBy } from "@/components/landing/trusted-by";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { PageTransition } from "@/components/ui/page-transition";
import PricingSection from "@/components/ui/pricing-section-4";

export default function LandingPage() {
  return (
    <PageTransition>
      <div className="flex min-h-screen flex-col bg-[#0a0a0a]">
        <Navbar />

        {/* Shader Hero */}
        <AnimatedShaderHero
          trustBadge={{
            text: "Trusted by 10,000+ students worldwide",
            icons: ["✨"],
          }}
          headline={{
            line1: "Study Smarter",
            line2: "With Nocturn",
          }}
          subtitle="Your AI-powered night study companion. Get step-by-step homework help across every subject — math, science, English, and more. Works offline."
          buttons={{
            primary: {
              text: "Start Studying Free",
              href: "/chat",
            },
            secondary: {
              text: "View Dashboard",
              href: "/dashboard",
            },
          }}
        />

        <div id="features">
          <Features8 />
        </div>
        <TrustedBy />
        <div id="how-it-works">
          <HowItWorks />
        </div>
        <div id="pricing">
          <PricingSection />
        </div>
        <div id="footer">
          <Footer />
        </div>
      </div>
    </PageTransition>
  );
}
