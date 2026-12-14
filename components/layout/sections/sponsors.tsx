"use client";

import { Icon } from "@/components/ui/icon";
import { Marquee } from "@devnomic/marquee";
import { icons } from "lucide-react";

interface FoundationItem {
  icon: string;
  name: string;
}

const foundations: FoundationItem[] = [
  { icon: "BookOpenCheck", name: "CPD ledger" },
  { icon: "SlidersHorizontal", name: "Configurable rules" },
  { icon: "UsersRound", name: "Member profiles" },
  { icon: "ClipboardCheck", name: "Review status" },
  { icon: "Building2", name: "Organization scope" },
  { icon: "ShieldCheck", name: "Row-level security" },
  { icon: "Target", name: "Annual targets" },
];

export const SponsorsSection = () => {
  return (
    <section id="sponsors" className="mx-auto max-w-[75%] pb-24 sm:pb-32">
      <h2 className="mb-6 text-center text-lg md:text-xl">
        Foundations for accountable CPD
      </h2>

      <div className="mx-auto">
        <Marquee
          className="gap-[3rem]"
          fade
          innerClassName="gap-[3rem]"
          pauseOnHover
        >
          {foundations.map(({ icon, name }) => (
            <div
              key={name}
              className="flex items-center text-xl font-medium md:text-2xl"
            >
              <Icon
                name={icon as keyof typeof icons}
                size={32}
                color="currentColor"
                className="mr-2 text-primary"
              />
              {name}
            </div>
          ))}
        </Marquee>
      </div>
    </section>
  );
};
