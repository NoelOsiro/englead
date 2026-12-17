import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { icons } from "lucide-react";

interface FeaturesProps {
  icon: string;
  title: string;
  description: string;
}

const featureList: FeaturesProps[] = [
  {
    icon: "TabletSmartphone",
    title: "Mobile-first by design",
    description:
      "A responsive experience for engineers who need to access their CPD record on the go.",
  },
  {
    icon: "ContactRound",
    title: "Member profiles",
    description:
      "Authenticated profiles connect member information to the correct organization and CPD history.",
  },
  {
    icon: "ListChecks",
    title: "An append-only record",
    description:
      "Entries are preserved; corrections and verification update the audit trail instead of rewriting history.",
  },
  {
    icon: "Settings2",
    title: "Rules that can change",
    description:
      "CPD categories, points and annual targets are configurable. Seeded values remain placeholders pending IEK and EBK confirmation.",
  },
  {
    icon: "ShieldCheck",
    title: "Organization-scoped access",
    description:
      "Supabase authentication and row-level security protect member data and keep access tied to roles and organization.",
  },
  {
    icon: "GraduationCap",
    title: "Reviewed, educational content",
    description:
      "The planned learning streams require subject-matter review. Their material is educational and is not legal advice.",
  },
];

export const FeaturesSection = () => {
  return (
    <section id="features" className="container mx-auto py-24 sm:py-32">
      <h2 className="mb-2 text-center text-3xl tracking-wider text-primary">
        Platform principles
      </h2>

      <h2 className="mb-4 text-center text-3xl font-bold md:text-4xl">
        Built for accountable professional development
      </h2>

      <h3 className="mx-auto mb-8 text-center text-xl text-muted-foreground md:w-1/2">
        The foundation keeps identity, CPD calculations and review status connected, with privacy and expert oversight in view.
      </h3>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featureList.map(({ icon, title, description }) => (
          <div key={title}>
            <Card className="h-full border-0 bg-background shadow-none">
              <CardHeader className="flex items-center justify-center">
                <div className="mb-4 rounded-full bg-primary/20 p-2 ring-8 ring-primary/10">
                  <Icon
                    name={icon as keyof typeof icons}
                    size={24}
                    color="hsl(var(--primary))"
                    className="text-primary"
                  />
                </div>

                <CardTitle>{title}</CardTitle>
              </CardHeader>

              <CardContent className="text-center text-muted-foreground">
                {description}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </section>
  );
};
