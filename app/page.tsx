import { BenefitsSection } from "@/components/layout/sections/benefits";
import { CommunitySection } from "@/components/layout/sections/community";
import { ContactSection } from "@/components/layout/sections/contact";
import { FAQSection } from "@/components/layout/sections/faq";
import { FeaturesSection } from "@/components/layout/sections/features";
import { FooterSection } from "@/components/layout/sections/footer";
import { HeroSection } from "@/components/layout/sections/hero";
import { PricingSection } from "@/components/layout/sections/pricing";
import { ServicesSection } from "@/components/layout/sections/services";
import { SponsorsSection } from "@/components/layout/sections/sponsors";
import { TeamSection } from "@/components/layout/sections/team";
import { TestimonialSection } from "@/components/layout/sections/testimonial";

export const metadata = {
  title: "EngLead Kenya | CPD for Kenyan Engineers",
  description:
    "A mobile-first CPD platform foundation for engineers in Kenya, with member profiles, configurable rules and an auditable continuing professional development ledger.",
  openGraph: {
    type: "website",
    title: "EngLead Kenya | CPD for Kenyan Engineers",
    description:
      "Build multidisciplinary professional skills and keep eligible CPD activity in one accountable record.",
  },
  twitter: {
    card: "summary",
    title: "EngLead Kenya | CPD for Kenyan Engineers",
    description:
      "A CPD-centred platform foundation for the engineering profession in Kenya.",
  },
};

import { Navbar } from "@/components/layout/navbar";
// ... rest of imports
export default function Home() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <SponsorsSection />
      <BenefitsSection />
      <FeaturesSection />
      <ServicesSection />
      <TestimonialSection />
      <TeamSection />
      <CommunitySection />
      <PricingSection />
      <ContactSection />
      <FAQSection />
      <FooterSection />
    </>
  );
}
