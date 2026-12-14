"use client";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";
import Image from "next/image";
import { AuthLinks } from "@/components/auth-links";

export const HeroSection = () => {
  const { theme } = useTheme();
  return (
    <section className="w-full px-4 sm:px-6">
      <div className="mx-auto grid w-full max-w-6xl place-items-center gap-8 py-16 sm:py-20 md:gap-10 md:py-24">
        <div className="flex w-full flex-col items-center gap-7 text-center sm:gap-8">
          <Badge variant="outline" className="py-2 text-sm">
            <span className="mr-2 text-primary">
              <Badge>CPD</Badge>
            </span>
            <span>Professional development, made trackable</span>
          </Badge>

          <h1 className="mx-auto max-w-4xl text-balance text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
            <span className="block">Your engineering practice</span>
            <span>
              deserves a clearer <span className="bg-gradient-to-r from-[#D247BF] to-primary bg-clip-text px-1 text-transparent">CPD path</span>
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
            EngLead Kenya helps engineers build multidisciplinary skills and keep eligible continuing professional development in one accountable record.
          </p>

          <div className="flex w-full max-w-md flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <AuthLinks prominent />
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            A mobile-first CPD platform designed for the professional needs of engineers in Kenya.
          </p>
        </div>

        <div className="relative mt-8 w-full sm:mt-12">
          <Image
            width={1250}
            height={900}
            priority
            className="relative mx-auto h-auto w-full rounded-lg border border-secondary border-t-2 border-t-primary/30"
            src={
              theme === "light"
                ? "/hero-image-light.jpeg"
                : "/hero-image-dark.jpeg"
            }
            alt="Generic template dashboard visual retained as an illustrative placeholder for EngLead Kenya"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 rounded-b-lg bg-gradient-to-b from-transparent to-background sm:h-20" />
        </div>
      </div>
    </section>
  );
};
