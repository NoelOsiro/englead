import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { icons } from "lucide-react";

interface BenefitsProps {
  icon: string;
  title: string;
  description: string;
}

const benefitList: BenefitsProps[] = [
  {
    icon: "BookOpenCheck",
    title: "One CPD ledger",
    description:
      "Keep eligible professional development activity together in a member-level, append-only record.",
  },
  {
    icon: "SlidersHorizontal",
    title: "Configurable rules",
    description:
      "Apply organization-specific activity categories and points-per-hour rules without hard-coding them into the interface.",
  },
  {
    icon: "ClipboardCheck",
    title: "Clear review status",
    description:
      "Distinguish pending entries from verified activity, with reviewer decisions recorded for accountability.",
  },
  {
    icon: "UserRoundCheck",
    title: "Member-first access",
    description:
      "Start with authenticated member profiles and organization-scoped access designed for a mobile-first experience.",
  },
];

export const BenefitsSection = () => {
  return (
    <section id="benefits" className="container mx-auto py-24 sm:py-32">
      <div className="grid place-items-center lg:grid-cols-2 lg:gap-24">
        <div className="text-center">
          <h2 className="mb-2 text-3xl tracking-wider text-primary">The foundation</h2>

          <h2 className="mb-4 text-3xl font-bold md:text-4xl">
            CPD that is easier to follow
          </h2>
          <p className="mb-8 text-xl text-muted-foreground">
            Learning activity, configurable rules and review status come together around one clear record of professional development.
          </p>
        </div>

        <div className="grid w-full gap-4 lg:grid-cols-2">
          {benefitList.map(({ icon, title, description }, index) => (
            <Card
              key={title}
              className="group/number bg-muted/50 transition-all delay-75 hover:bg-background dark:bg-card"
            >
              <CardHeader>
                <div className="flex justify-between">
                  <Icon
                    name={icon as keyof typeof icons}
                    size={32}
                    color="hsl(var(--primary))"
                    className="mb-6 text-primary"
                  />
                  <span className="text-5xl font-medium text-muted-foreground/15 transition-all delay-75 group-hover/number:text-muted-foreground/30">
                    0{index + 1}
                  </span>
                </div>

                <CardTitle>{title}</CardTitle>
              </CardHeader>

              <CardContent className="text-muted-foreground">
                {description}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
