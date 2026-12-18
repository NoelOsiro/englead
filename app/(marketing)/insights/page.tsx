import type { Metadata } from "next"
import Link from "next/link"
import { Bot, EyeOff, Library, Quote, Target, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Callout, Section } from "@/components/marketing/section"
import { CtaBand } from "@/components/marketing/cta-band"
import { DiagramFrame } from "@/components/marketing/diagram-frame"
import { FeatureCard } from "@/components/marketing/feature-card"
import { PageHero } from "@/components/marketing/page-hero"

export const metadata: Metadata = {
  title: "Skills insights | EngLead Kenya",
  description: "A planned view of each engineer's strengths and CPD habits, built from verified records and quiz results.",
}

export default function InsightsPage() {
  return (
    <>
      <PageHero
        eyebrow="Skills insights · Planned"
        title="See strengths, spot gaps, choose what to learn next"
        description="Verified CPD and quiz results already tell a story about each engineer. Insights will turn that story into a clear profile and practical next steps."
      >
        <Button asChild size="lg"><Link href="/roadmap">See the roadmap</Link></Button>
        <Button asChild size="lg" variant="outline"><Link href="/cpd-ledger">How the data is recorded</Link></Button>
      </PageHero>

      <Callout title="This is a preview, not a live feature">
        Skills insights are planned. The charts on this page use illustrative sample data, not real members or real results.
      </Callout>

      <Section title="A profile of strengths">
        <div className="space-y-6">
          <DiagramFrame
            name="member-strengths"
            title="Animated radar chart of a sample strength profile"
            caption="A sample member compared with the cohort average and a target level across six competency areas. The gap on International and Finance would suggest where to focus next."
          />
          <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
            <FeatureCard icon={Target} title="Measured against a target">
              Each area is shown against a target level, so progress is clear rather than a vague sense of &quot;doing well&quot;.
            </FeatureCard>
            <FeatureCard icon={TrendingUp} title="Grows with every pass">
              Course passes and verified activity feed the profile, so it stays current without extra effort.
            </FeatureCard>
            <FeatureCard icon={Library} title="Linked to real learning">
              Every gap points to approved courses that address it, rather than generic advice.
            </FeatureCard>
          </div>
        </div>
      </Section>

      <Section title="Habits, not just totals" intro="CPD works best when it is spread across the year.">
        <DiagramFrame
          name="cpd-effort"
          title="Animated polar chart of sample CPD hours by month"
          caption="Sample hours by month. A quiet stretch in May stands out, which is the kind of pattern a gentle reminder could help with."
        />
      </Section>

      <Section title="Where AI fits" intro="AI is planned as a helper that explains the profile, never as a source of unreviewed answers.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard icon={Bot} status="planned" title="Plain-language explanations">
            Summarise a profile and suggest the next course, in words an engineer can act on.
          </FeatureCard>
          <FeatureCard icon={Quote} status="planned" title="Answers from approved content only">
            A tutor that answers from reviewed course material and cites the card it used. If there is no approved source, it says so.
          </FeatureCard>
          <FeatureCard icon={EyeOff} status="planned" title="Privacy by design">
            Institutions would see aggregated trends only, and small groups would be hidden so no individual can be identified.
          </FeatureCard>
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
          What exists today is the foundation: a verified CPD ledger and graded quiz results for every course.
        </p>
      </Section>
      <CtaBand />
    </>
  )
}
