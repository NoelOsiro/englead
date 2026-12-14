import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FAQProps {
  question: string;
  answer: string;
  value: string;
}

const FAQList: FAQProps[] = [
  {
    question: "How are CPD points calculated?",
    answer:
      "Points are calculated from the active rule for an activity type and date. The seeded point values and annual target are placeholders and must be confirmed with IEK and EBK before the pilot.",
    value: "item-1",
  },
  {
    question: "Can I change or delete a CPD ledger entry?",
    answer:
      "The ledger is append-only. A correction is recorded as a new entry or review action so the original history remains auditable.",
    value: "item-2",
  },
  {
    question: "Who reviews member-submitted activity?",
    answer:
      "Member-submitted external or manual entries begin pending. Authorized reviewers can verify or reject pending entries within their organization; platform-source entries follow a separate trusted server path.",
    value: "item-3",
  },
  {
    question: "What learning streams are in the MVP scope?",
    answer:
      "Contracts & Law, Government & Policy, and Professional Ethics. Content is intended for review by relevant IEK subject-matter experts before approval.",
    value: "item-4",
  },
  {
    question: "Does EngLead provide legal advice?",
    answer:
      "No. Contracts & Law material is for professional education only. It is not legal advice and does not replace advice from a qualified legal professional.",
    value: "item-5",
  },
  {
    question: "How is member data protected?",
    answer:
      "The foundation uses signed-in access and organization-scoped row-level security for database records. Evidence uploads and private file storage are planned for a later phase and are not described as available now.",
    value: "item-6",
  },
  {
    question: "What is planned for later phases?",
    answer:
      "CE Pathway portfolio workflows, mentor matching, Finance & Economics, International Competitiveness, AI tutor and evidence workflows, external integrations, and a Contract Clause Checker (subject to legal review) are roadmap items—not live MVP features. Any EBK integration depends on an available, appropriate API.",
    value: "item-7",
  },
];

export const FAQSection = () => {
  return (
    <section id="faq" className="mx-auto w-full max-w-[68rem] px-4 py-16 text-center sm:py-24 lg:py-32">
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-center text-lg tracking-wider text-primary">
          FAQ
        </h2>

        <h2 className="text-center text-3xl font-bold md:text-4xl">
          Common CPD questions
        </h2>
      </div>

      <Accordion type="single" collapsible className="AccordionRoot">
        {FAQList.map(({ question, answer, value }) => (
          <AccordionItem key={value} value={value}>
            <AccordionTrigger className="text-left">
              {question}
            </AccordionTrigger>

            <AccordionContent className="text-left">{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
};
