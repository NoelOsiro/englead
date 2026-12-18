import type { Metadata } from "next"
import Link from "next/link"
import { Award, BookOpen, ClipboardCheck, LayoutDashboard, ListChecks, ShieldCheck, UserCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CtaBand } from "@/components/marketing/cta-band"
import { DiagramFrame } from "@/components/marketing/diagram-frame"
import { FeatureCard } from "@/components/marketing/feature-card"
import { PageHero } from "@/components/marketing/page-hero"
import { Section } from "@/components/marketing/section"

export const metadata: Metadata = {
  title: "The platform | EngLead Kenya",
  description: "How EngLead Kenya brings learning, CPD records and institutional oversight together for engineers in Kenya.",
}

export default function PlatformPage() {
  return (
    <>
      <PageHero
        eyebrow="The platform"
        title="Learning and CPD records, in one accountable place"
        description="EngLead Kenya helps engineers build skills beyond the technical and keeps the resulting CPD in a single record that institutions can trust."
      >
        <Button asChild size="lg"><Link href="/sign-up">Create an account</Link></Button>
        <Button asChild size="lg" variant="outline"><Link href="/how-it-works">See how it works</Link></Button>
      </PageHero>

      <DiagramFrame
        name="platform-architecture"
        title="Animated diagram of the EngLead platform"
        caption="Engineers learn and log activity through the app. Institution staff review and verify. Every course pass and verified activity ends up in one CPD ledger, with points set by the organisation's rules."
      />

      <Section title="What is live today" intro="The foundation and the member and admin experiences are built and working. Anything not listed here is on the roadmap.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard icon={UserCheck} status="live" title="Member profiles and sign-in">
            Engineers sign in securely and keep their registration number, discipline and grade on their profile. Grade decides which annual CPD target applies.
          </FeatureCard>
          <FeatureCard icon={BookOpen} status="live" title="Short, practical learning">
            Courses are made of five-minute cards followed by a quiz, covering contracts, policy and professional ethics.
          </FeatureCard>
          <FeatureCard icon={ListChecks} status="live" title="A single CPD ledger">
            Passing a course credits CPD automatically. Engineers can also log other activity, which a reviewer verifies.
          </FeatureCard>
          <FeatureCard icon={ClipboardCheck} status="live" title="Review and verification">
            Reviewers verify or reject logged activity and approve learning content before it reaches members.
          </FeatureCard>
          <FeatureCard icon={LayoutDashboard} status="live" title="Institution dashboards">
            Admins see compliance, manage member roles, verify ledger entries and set the organisation&apos;s branding.
          </FeatureCard>
          <FeatureCard icon={Award} status="live" title="Awards">
            Bronze to Platinum recognition marks progress as verified points grow through the year.
          </FeatureCard>
        </div>
      </Section>

      <Section title="The stack, layer by layer" intro="A simple plan: identity and data at the base, the learning and CPD core in the middle, and planned insights on top.">
        <DiagramFrame
          name="platform-layers"
          title="Animated layer diagram of the platform"
          caption="Learning and CPD is the core. Insights are planned and built on approved content and verified records."
          className="h-[400px] sm:h-[480px]"
        />
      </Section>

      <Section title="Connects to what you already use" intro="Sign-in works today. Evidence and registry connections are planned and depend on what partner systems allow.">
        <DiagramFrame
          name="integrations"
          title="Animated integration map around the CPD ledger"
          caption="Google and email sign-in are live. Certificate uploads and an EBK registry sync are planned, and the registry link only if an interface is available."
        />
      </Section>

      <Section title="Built on trust" intro="A CPD record is only useful if people can rely on it.">
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
          {[
            ["Organisation-scoped access", "Records are protected by row-level security, so members see their own data and staff see only their organisation's."],
            ["Quizzes graded on the server", "Answers are checked by the system, never in the browser, so points cannot be edited or guessed."],
            ["An append-only history", "Ledger entries are not rewritten. Only their review status changes, which keeps the trail auditable."],
            ["Reviewed before published", "Learning content is approved by a reviewer before members can see it. Editing approved content sends it back for review."],
          ].map(([t, d]) => (
            <div key={t} className="flex gap-3 rounded-2xl border border-border bg-card p-5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
              <div>
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Go deeper" className="pb-4">
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            ["/how-it-works", "How it works", "From first sign-in to CPD on record."],
            ["/cpd-ledger", "The CPD ledger", "How points and verification work."],
            ["/for-institutions", "For institutions", "Oversight, review and reporting."],
          ].map(([href, t, d]) => (
            <Link key={href} href={href} className="group rounded-2xl border border-border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-md">
              <h3 className="font-semibold group-hover:text-primary">{t} →</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </Link>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  )
}
