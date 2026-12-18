import type { Metadata } from "next"
import { Calculator, FileClock, GraduationCap, PenLine, ScrollText } from "lucide-react"
import { Callout, Section } from "@/components/marketing/section"
import { CtaBand } from "@/components/marketing/cta-band"
import { DiagramFrame } from "@/components/marketing/diagram-frame"
import { FeatureCard } from "@/components/marketing/feature-card"
import { PageHero } from "@/components/marketing/page-hero"

export const metadata: Metadata = {
  title: "The CPD ledger | EngLead Kenya",
  description: "How the EngLead CPD ledger records activity, calculates points and keeps an auditable history.",
}

export default function CpdLedgerPage() {
  return (
    <>
      <PageHero
        eyebrow="The CPD ledger"
        title="One record, calculated by the system"
        description="Every piece of CPD lives in a single ledger. Points are calculated, never typed in, and the history stays auditable."
      />

      <DiagramFrame
        name="ledger-lifecycle"
        title="Animated lifecycle of a CPD entry"
        caption="Logged activity starts as pending and is verified or rejected by a reviewer. Passing a course skips the queue: the system credits it as verified straight away."
      />

      <Section title="Two ways entries arrive">
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
          <FeatureCard icon={GraduationCap} title="Course completion">
            Pass a course quiz and the platform adds a verified entry for you, once per course. Because the system graded it, it needs no review.
          </FeatureCard>
          <FeatureCard icon={PenLine} title="Logged activity">
            Record a seminar, workshop or other activity with its hours and date. It stays pending until a reviewer verifies or rejects it.
          </FeatureCard>
        </div>
      </Section>

      <Section title="Why you can trust the numbers">
        <div className="grid gap-4 sm:grid-cols-3">
          <FeatureCard icon={Calculator} title="Points are calculated">
            Points equal hours multiplied by the rate for that activity type on that date. Members cannot set or change them.
          </FeatureCard>
          <FeatureCard icon={ScrollText} title="Append-only history">
            Entries are not rewritten or deleted. Only the review status changes, and rejected entries remain visible for transparency.
          </FeatureCard>
          <FeatureCard icon={FileClock} title="Rules change over time">
            Rates and annual targets are stored as dated rules, so a change next year does not alter what was recorded this year.
          </FeatureCard>
        </div>
      </Section>

      <Callout title="Placeholders until confirmed">
        Activity categories, point rates and the annual target are placeholders. They will be confirmed with IEK and EBK before the pilot.
      </Callout>
      <div className="h-8" />
      <CtaBand />
    </>
  )
}
