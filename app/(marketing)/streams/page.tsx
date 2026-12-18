import type { Metadata } from "next"
import Link from "next/link"
import { Landmark, Scale, UsersRound } from "lucide-react"
import { Callout, Section } from "@/components/marketing/section"
import { CtaBand } from "@/components/marketing/cta-band"
import { DiagramFrame } from "@/components/marketing/diagram-frame"
import { FeatureCard } from "@/components/marketing/feature-card"
import { PageHero } from "@/components/marketing/page-hero"

export const metadata: Metadata = {
  title: "CPD streams | EngLead Kenya",
  description: "Contracts & Law, Government & Policy and Professional Ethics: multidisciplinary learning for engineers in Kenya.",
}

export default function StreamsPage() {
  return (
    <>
      <PageHero
        eyebrow="CPD streams"
        title="Skills beyond the technical"
        description="Technical competence gets an engineer onto the project. These streams build the commercial, legal and ethical judgement that lets them lead it."
      />

      <DiagramFrame
        name="streams-structure"
        title="Animated diagram of how learning is organised"
        caption="Each stream holds courses. A course is a set of short cards and a quiz, and passing the quiz credits CPD to your ledger."
        className="h-[380px] sm:h-[460px]"
      />

      <Section title="Three streams to start" intro="Content is reviewed by relevant subject-matter experts before it is approved for members.">
        <div className="grid gap-4 md:grid-cols-3">
          <FeatureCard icon={Scale} title="Contracts & Law">
            Practical understanding of contracts, standard forms and the legal concepts that matter on engineering projects, from notices and variations to records and disputes.
          </FeatureCard>
          <FeatureCard icon={Landmark} title="Government & Policy">
            The public institutions, procurement processes and governance contexts that shape how engineering work is commissioned and delivered.
          </FeatureCard>
          <FeatureCard icon={UsersRound} title="Professional Ethics">
            Ethical reasoning and professional judgement, worked through realistic scenarios drawn from engineering practice.
          </FeatureCard>
        </div>
      </Section>

      <Section title="What a course looks like">
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            ["Short cards", "Around five minutes each, readable on a phone between site visits."],
            ["A graded quiz", "Unlocks after the last card. A pass mark applies, and you can retake it."],
            ["CPD hours", "Each course carries a set number of CPD hours, credited when you pass."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold">{t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          More streams, such as Finance &amp; Economics and International Competitiveness, are on the <Link href="/roadmap" className="font-medium text-primary hover:underline">roadmap</Link>.
        </p>
      </Section>

      <Callout title="Educational, not legal advice">
        Contracts &amp; Law material is for professional education only. It does not replace advice from a qualified legal professional.
      </Callout>
      <div className="h-8" />
      <CtaBand />
    </>
  )
}
