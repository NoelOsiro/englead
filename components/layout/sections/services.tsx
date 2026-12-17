import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface StreamProps {
  title: string;
  description: string;
}

const streamList: StreamProps[] = [
  {
    title: "Contracts & Law",
    description:
      "Build practical understanding of contracts and legal concepts relevant to engineering work. Learning content is educational, not legal advice.",
  },
  {
    title: "Government & Policy",
    description:
      "Explore the public institutions, policy decisions and governance contexts that shape the engineering profession.",
  },
  {
    title: "Professional Ethics",
    description:
      "Strengthen ethical reasoning and professional judgment through material reviewed by relevant subject-matter experts.",
  },
];

export const ServicesSection = () => {
  return (
    <section id="services" className="container mx-auto py-24 sm:py-32">
      <h2 className="mb-2 text-center text-lg text-primary tracking-wider">
        MVP learning streams
      </h2>

      <h2 className="mb-4 text-center text-3xl font-bold md:text-4xl">
        Skills beyond the technical
      </h2>
      <h3 className="mx-auto mb-8 text-center text-xl text-muted-foreground md:w-1/2">
        Three multidisciplinary streams are in scope for the MVP. Content is intended for expert review before it is approved for members.
      </h3>

      <div className="mx-auto grid w-full gap-4 sm:grid-cols-2 lg:w-[80%] lg:grid-cols-3">
        {streamList.map(({ title, description }) => (
          <Card key={title} className="relative h-full bg-muted/60 dark:bg-card">
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <Badge variant="secondary" className="absolute -right-2 -top-2">
              MVP scope
            </Badge>
          </Card>
        ))}
      </div>
    </section>
  );
};
