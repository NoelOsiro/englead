import type { Metadata } from "next"
import { FAQSection } from "@/components/layout/sections/faq"
import { CtaBand } from "@/components/marketing/cta-band"
import { PageHero } from "@/components/marketing/page-hero"

export const metadata: Metadata = {
  title: "FAQ | EngLead Kenya",
  description: "Answers about CPD points, the ledger, review, learning content, privacy and what is planned.",
}

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Questions, answered" description="How CPD points work, who reviews activity, how data is protected and what is still to come." />
      <FAQSection />
      <CtaBand />
    </>
  )
}
