import type { Metadata } from "next"
import { Callout, Section, Steps } from "@/components/marketing/section"
import { CtaBand } from "@/components/marketing/cta-band"
import { DiagramFrame } from "@/components/marketing/diagram-frame"
import { PageHero } from "@/components/marketing/page-hero"

export const metadata: Metadata = {
  title: "How it works | EngLead Kenya",
  description: "From signing in to having CPD on record: how learning, quizzes and the CPD ledger work together.",
}

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="From first sign-in to CPD on record"
        description="Learn in short sessions, prove it with a quiz, and let the platform do the bookkeeping."
      />

      <DiagramFrame
        name="how-it-works"
        title="Animated five-step journey"
        caption="Sign in, learn, take the quiz, earn CPD and stay on track. Each step builds on the last, and the ledger updates without any paperwork."
        className="h-[300px] sm:h-[380px]"
      />

      <Section title="The journey in detail">
        <Steps
          items={[
            { title: "Sign in and complete your profile", text: "Use your Google account or email. Add your registration number, discipline and grade so the right annual CPD target is applied to you." },
            { title: "Learn in short cards", text: "Courses are split into cards of around five minutes each. Read at your own pace, on your phone or laptop, and mark each card complete as you go." },
            { title: "Take the quiz", text: "Once every card is done, the quiz unlocks. It is graded by the system, and you need the pass mark to earn the course's CPD hours. You can retake it, and a pass is credited only once." },
            { title: "CPD is credited to your ledger", text: "A passed course adds a verified entry to your CPD ledger automatically, with points set by your organisation's rules. No forms, no waiting." },
            { title: "Log other activity and stay on track", text: "Attended a seminar or workshop? Log it with hours and date. A reviewer verifies it, and your dashboard shows verified and pending points against your annual target." },
          ]}
        />
      </Section>

      <Section title="What counts toward your target">
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            ["Course passes", "Credited automatically and verified by the system."],
            ["Logged activity", "Seminars, workshops and similar. Pending until a reviewer verifies them."],
            ["Rejected entries", "Stay on your record for transparency but do not count toward your target."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold">{t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Callout title="Points and targets are being confirmed">
        Point values and the annual target currently shown are placeholders. They will be set with IEK and EBK before the pilot, and the platform lets them be changed without rebuilding anything.
      </Callout>
      <div className="h-8" />
      <CtaBand />
    </>
  )
}
