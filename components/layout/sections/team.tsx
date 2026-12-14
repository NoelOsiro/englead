import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";

interface FoundationProps {
  imageUrl: string;
  title: string;
  description: string;
  caption: string;
}

const foundations: FoundationProps[] = [
  {
    imageUrl: "https://i.pravatar.cc/250?img=58",
    title: "Member identity",
    description: "Authenticated profiles connect engineers to their CPD record and organization.",
    caption: "Phase 0 foundation",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1528&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "Organization context",
    description: "IEK is seeded as the default organization, establishing the first tenant for the platform.",
    caption: "Tenant foundation",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=1760&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "One CPD ledger",
    description: "An append-only history keeps activity, points and verification status together.",
    caption: "Accountable records",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1573497161161-c3e73707e25c?q=80&w=1587&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "Configurable rules",
    description: "Activity categories, point values and annual targets are stored as changeable rules.",
    caption: "Confirm placeholders with IEK/EBK",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1616805765352-beedbad46b2a?q=80&w=1887&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "Contracts & Law",
    description: "An MVP stream for practical, multidisciplinary professional learning.",
    caption: "Planned MVP stream",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=1587&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "Government & Policy",
    description: "Explore the policy and public-sector context around engineering practice.",
    caption: "Planned MVP stream",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=1480&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "Professional Ethics",
    description: "Build ethical reasoning and professional judgment through reviewed learning.",
    caption: "Planned MVP stream",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1573497019236-17f8177b81e8?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "Expert oversight",
    description: "SME review and clear educational boundaries support responsible content quality.",
    caption: "Not legal advice",
  },
];

export const TeamSection = () => {
  return (
    <section id="team" className="mx-auto w-full max-w-[68rem] px-4 py-16 text-center sm:py-24 lg:py-32">
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-lg text-primary tracking-wider">The platform</h2>

        <h2 className="text-3xl font-bold md:text-4xl">
          A foundation for every CPD entry
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          The portraits are generic template artwork retained as placeholders; they do not depict IEK members, reviewers or staff.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8 xl:grid-cols-4">
        {foundations.map(({ imageUrl, title, description, caption }) => (
          <Card
            key={title}
            className="group/hoverimg flex h-full flex-col overflow-hidden bg-muted/60 dark:bg-card"
          >
            <CardHeader className="gap-0 p-0">
              <div className="h-full overflow-hidden">
                <Image
                  src={imageUrl}
                  alt="Generic template portrait placeholder; not an IEK member profile"
                  width={300}
                  height={300}
                  className="aspect-square size-full w-full object-cover saturate-0 transition-all duration-200 ease-linear group-hover/hoverimg:scale-[1.01] group-hover/hoverimg:saturate-100"
                />
              </div>
              <CardTitle className="px-6 py-6 pb-4">{title}</CardTitle>
            </CardHeader>

            <CardContent className="text-muted-foreground">
              {description}
            </CardContent>
            <CardFooter className="mt-auto text-sm text-muted-foreground">
              {caption}
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
};
