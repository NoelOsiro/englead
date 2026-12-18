import type { Metadata } from "next"
import Link from "next/link"
import { Bot, BookMarked, FileUp, Globe2, Landmark, PlugZap, Route } from "lucide-react"
import { Callout, Section } from "@/components/marketing/section"
import { CtaBand } from "@/components/marketing/cta-band"
import { DiagramFrame } from "@/components/marketing/diagram-frame"
import { FeatureCard } from "@/components/marketing/feature-card"
import { PageHero } from "@/components/marketing/page-hero"
import { StatusPill } from "@/components/marketing/status-pill"

export const metadata: Metadata = {
  title: "Roadmap | EngLead Kenya",
  description: "What is live in EngLead Kenya today and what is planned next.",
}

const live = [
  ["Foundation", "Member sign-in and profiles, IEK as the first organisation, and a CPD ledger with configurable rules and annual targets."],
  ["Learning", "Streams, courses, short cards and graded quizzes that credit CPD automatically."],
  ["Oversight", "Review and verification queues, content approval, member roles, compliance views and organisation branding."],
]

export default function RoadmapPage() {
  return (
    <>
      <PageHero
        eyebrow="Roadmap"
        title="What is live, and what comes next"
        description="We are clear about the difference between what you can use today and what is still planned."
      />

      <DiagramFrame
        name="roadmap"
        title="Animated roadmap from foundation to the CE Pathway"
        caption="Foundation, learning and oversight are live. Evidence handling, an AI tutor and the CE Pathway are planned."
        className="h-[300px] sm:h-[380px]"
      />

      <Section title="Live today">
        <div className="mx-auto grid max-w-4xl gap-4">
          {live.map(([t, d]) => (
            <div key={t} className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
              <div>
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </div>
              <StatusPill status="live" />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Planned" intro="These are intentions, not commitments, and none are available yet.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard icon={FileUp} status="planned" title="Evidence uploads">Attach certificates to logged activity, with assisted extraction of the details for reviewers to confirm.</FeatureCard>
          <FeatureCard icon={Bot} status="planned" title="AI tutor and insights">Answers drawn only from approved course content, plus strength profiles. <Link href="/insights" className="font-medium text-primary hover:underline">Preview the insights</Link>.</FeatureCard>
          <FeatureCard icon={Route} status="planned" title="CE Pathway">Portfolio workflows and mentor matching for engineers working toward Consulting Engineer status.</FeatureCard>
          <FeatureCard icon={Landmark} status="planned" title="Finance & Economics">A further stream on project finance and commercial viability.</FeatureCard>
          <FeatureCard icon={Globe2} status="planned" title="International Competitiveness">A stream on global standards and cross-border practice.</FeatureCard>
          <FeatureCard icon={PlugZap} status="planned" title="Integrations">Connections to external systems such as EBK, subject to an appropriate interface being available.</FeatureCard>
        </div>
      </Section>

      <Callout title="Subject to review">
        A Contract Clause Checker has been discussed. It is not planned for release until it can be validated through legal review.
      </Callout>
      <div className="h-8" />
      <CtaBand />
      <span className="sr-only"><BookMarked aria-hidden="true" /></span>
    </>
  )
}
