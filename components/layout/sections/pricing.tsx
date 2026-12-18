import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check } from "lucide-react";
import Link from "next/link";

interface PhaseProps {
  title: string;
  status: string;
  description: string;
  points: string[];
  buttonText: string;
  href: string;
}

const phases: PhaseProps[] = [
  {
    title: "Phase 0 foundation",
    status: "Foundation",
    description: "Identity, organization scope and core CPD records.",
    points: [
      "Member authentication and profiles",
      "IEK seeded as the default organization",
      "CPD ledger, rules and annual targets",
    ],
    buttonText: "Create an account",
    href: "/sign-up",
  },
  {
    title: "MVP learning scope",
    status: "MVP scope",
    description: "Multidisciplinary learning connected to CPD tracking.",
    points: [
      "Contracts & Law",
      "Government & Policy",
      "Professional Ethics",
      "SME-reviewed educational content",
    ],
    buttonText: "Explore the streams",
    href: "/streams",
  },
  {
    title: "Planned later phases",
    status: "Roadmap",
    description: "Potential additions are not represented as live MVP features.",
    points: [
      "CE Pathway portfolio workflows and mentor matching",
      "Finance & Economics and International Competitiveness streams",
      "AI tutor and external evidence workflows",
      "External integrations, subject to availability",
      "Contract Clause Checker, subject to legal review",
    ],
    buttonText: "See the roadmap",
    href: "/roadmap",
  },
];

export const PricingSection = () => {
  return (
    <section id="roadmap" className="container mx-auto py-24 sm:py-32">
      <h2 className="mb-2 text-center text-lg text-primary tracking-wider">
        Scope and roadmap
      </h2>

      <h2 className="mb-4 text-center text-3xl font-bold md:text-4xl">
        What belongs in the MVP
      </h2>

      <h3 className="mx-auto pb-14 text-center text-xl text-muted-foreground md:w-1/2">
        No pricing or feature availability is implied here. Phase 0 is the foundation; learning capabilities are defined as MVP scope, while later additions remain planned.
      </h3>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
        {phases.map(({ title, status, description, points, buttonText, href }) => (
          <Card key={title} className="h-full">
            <CardHeader>
              <Badge variant="secondary" className="mb-2 w-fit">{status}</Badge>
              <CardTitle className="pb-2">{title}</CardTitle>
              <CardDescription className="pb-4">{description}</CardDescription>
            </CardHeader>

            <CardContent className="flex">
              <ul className="flex flex-col gap-4">
                {points.map((point) => (
                  <li key={point} className="flex items-start">
                    <Check aria-hidden="true" className="mr-2 mt-1 shrink-0 text-primary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter className="mt-auto">
              <Button asChild className="w-full" variant="secondary">
                <Link href={href}>{buttonText}</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
};
