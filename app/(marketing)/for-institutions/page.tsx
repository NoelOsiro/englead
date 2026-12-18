import type { Metadata } from "next"
import Link from "next/link"
import { BadgeCheck, ClipboardCheck, ListChecks, Palette, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CtaBand } from "@/components/marketing/cta-band"
import { DiagramFrame } from "@/components/marketing/diagram-frame"
import { FeatureCard } from "@/components/marketing/feature-card"
import { PageHero } from "@/components/marketing/page-hero"
import { Section } from "@/components/marketing/section"

export const metadata: Metadata = {
  title: "For institutions | EngLead Kenya",
  description: "Oversight, content review and CPD verification for professional bodies such as the Institution of Engineers of Kenya.",
}

export default function ForInstitutionsPage() {
  return (
    <>
      <PageHero
        eyebrow="For institutions"
        title="Oversight without the paperwork"
        description="Give your members a modern CPD experience, and give your team a clear view of who is on track, what needs review and what members are learning."
      >
        <Button asChild size="lg"><Link href="/get-started">Get started</Link></Button>
        <Button asChild size="lg" variant="outline"><Link href="/platform">Explore the platform</Link></Button>
      </PageHero>

      <DiagramFrame
        name="content-approval"
        title="Animated swimlane of the content approval workflow"
        caption="A content admin submits a course, a reviewer approves it or sends it back with notes, and only approved courses become visible to members."
      />

      <Section title="Tools for your team" intro="Everything staff need to run CPD for an organisation, in one dashboard.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard icon={BadgeCheck} status="live" title="Compliance view">
            See each member&apos;s verified and pending points against their annual target.
          </FeatureCard>
          <FeatureCard icon={ListChecks} status="live" title="Ledger verification">
            A queue of logged activity for reviewers to verify or reject, with the member&apos;s details alongside.
          </FeatureCard>
          <FeatureCard icon={ClipboardCheck} status="live" title="Content approval">
            Review courses before publication. Changes to approved content send it back for review.
          </FeatureCard>
          <FeatureCard icon={Users} status="live" title="Member roles">
            Assign members, reviewers and admins so each person sees only what their role allows.
          </FeatureCard>
          <FeatureCard icon={Palette} status="live" title="Organisation branding">
            Set your organisation&apos;s name, logo and colours so the platform reflects your identity.
          </FeatureCard>
        </div>
      </Section>

      <Section title="Designed for a pilot" intro="EngLead is being shaped with IEK as the first organisation. Placeholder CPD rules will be confirmed with IEK and EBK before any pilot begins.">
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            ["You set the rules", "Activity types, point values and annual targets belong to your organisation and can be changed."],
            ["Your experts validate content", "Nothing reaches members until a reviewer approves it."],
            ["Your data stays yours", "Access is scoped to your organisation, and each member sees only their own record."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold">{t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </Section>
      <CtaBand title="Interested in a pilot?" text="Create an account to explore the platform, then reach out about running it with your members." />
    </>
  )
}
