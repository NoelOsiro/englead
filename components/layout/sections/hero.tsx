"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";

export const HeroSection = () => {
  const { theme } = useTheme();
  return (
    <section className="w-full px-4 sm:px-6">
      <div className="mx-auto grid w-full max-w-6xl place-items-center gap-8 py-16 sm:py-20 md:gap-10 md:py-24">
        <div className="flex w-full flex-col items-center gap-7 text-center sm:gap-8">
          <Badge variant="outline" className="py-2 text-sm">
            <span className="mr-2 text-primary">
              <Badge>New</Badge>
            </span>
            <span>Design is out now!</span>
          </Badge>

          <h1 className="mx-auto max-w-4xl text-balance text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
            <span className="block">Experience</span>
            <span>
              the{" "}
              <span className="bg-gradient-to-r from-[#D247BF] to-primary bg-clip-text px-1 text-transparent">
                Shadcn
              </span>{" "}
              landing page
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
            We&apos;re more than just a tool, we&apos;re a community of passionate
            creators. Get access to exclusive resources, tutorials, and support.
          </p>

          <div className="flex w-full max-w-md flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button className="w-full font-bold group/arrow sm:w-48">
              Get Started
              <ArrowRight className="ml-2 size-5 transition-transform group-hover/arrow:translate-x-1" />
            </Button>

            <Button
              asChild
              variant="secondary"
              className="w-full font-bold sm:w-48"
            >
              <Link
                href="https://github.com/nobruf/shadcn-landing-page.git"
                target="_blank"
                rel="noreferrer"
              >
                Github respository
              </Link>
            </Button>
          </div>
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
            alt="Music dashboard preview showing album artwork and playlists"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 rounded-b-lg bg-gradient-to-b from-transparent to-background sm:h-20" />
        </div>
      </div>
    </section>
  );
};
