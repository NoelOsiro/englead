import type { Metadata } from "next"
import { ContactSection } from "@/components/layout/sections/contact"
import { PageHero } from "@/components/marketing/page-hero"

export const metadata: Metadata = {
  title: "Get started | EngLead Kenya",
  description: "Create an EngLead Kenya account or sign in to continue.",
}

export default function GetStartedPage() {
  return (
    <>
      <PageHero eyebrow="Get started" title="A clear first step" description="Create an account to explore the platform, or sign in to continue where you left off." />
      <ContactSection />
    </>
  )
}
