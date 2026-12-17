"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface WorkflowProps {
  name: string;
  stage: string;
  description: string;
}

const workflowList: WorkflowProps[] = [
  {
    name: "Record the activity",
    stage: "Member entry",
    description:
      "An eligible CPD activity is associated with the member and the organization on their profile.",
  },
  {
    name: "Apply the rule",
    stage: "Calculation",
    description:
      "The active rule for that activity and date determines its category and points, rather than a client-supplied total.",
  },
  {
    name: "Keep it auditable",
    stage: "Append-only ledger",
    description:
      "Entries are retained as a history. Platform completions and member-submitted entries follow different trusted paths.",
  },
  {
    name: "Review when needed",
    stage: "Verification",
    description:
      "Member-submitted entries begin pending; authorized reviewers can verify or reject them within their organization.",
  },
];

export const TestimonialSection = () => {
  return (
    <section id="testimonials" className="container mx-auto py-24 sm:py-32">
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-lg text-primary tracking-wider">
          How the ledger works
        </h2>

        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
          One record, with a clear history
        </h2>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          These are product workflow illustrations, not user testimonials. Portraits are generic template artwork, not IEK member profiles.
        </p>
      </div>

      <Carousel
        opts={{ align: "start" }}
        className="relative mx-auto w-[80%] sm:w-[90%] lg:max-w-screen-xl"
      >
        <CarouselContent>
          {workflowList.map((step) => (
            <CarouselItem key={step.name} className="md:basis-1/2 lg:basis-1/3">
              <Card className="h-full bg-muted/50 dark:bg-card">
                <CardContent className="pt-6 pb-0">
                  <p>{step.description}</p>
                </CardContent>

                <CardHeader>
                  <div className="flex flex-row items-center gap-4">
                    <Avatar>
                      <AvatarImage
                        src="https://avatars.githubusercontent.com/u/75042455?v=4"
                        alt="Generic template profile artwork, not an IEK member"
                      />
                      <AvatarFallback>CPD</AvatarFallback>
                    </Avatar>

                    <div className="flex flex-col">
                      <CardTitle className="text-lg">{step.name}</CardTitle>
                      <CardDescription>{step.stage}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </section>
  );
};
