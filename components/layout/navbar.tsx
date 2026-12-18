"use client";
import { BookOpen, ChevronsDown, ListChecks, Menu, Radar, Route } from "lucide-react";
import React from "react";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { Separator } from "../ui/separator";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "../ui/navigation-menu";
import { Button } from "../ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ToggleTheme } from "./toogle-theme";
import { AuthLinks } from "@/components/auth-links";
import { cn } from "@/lib/utils";

interface RouteProps {
  href: string;
  label: string;
}

interface FeatureProps {
  href: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  description: string;
}

const routeList: RouteProps[] = [
  { href: "/streams", label: "CPD streams" },
  { href: "/for-institutions", label: "For institutions" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/faq", label: "FAQ" },
];

const platformLinks: FeatureProps[] = [
  {
    href: "/platform",
    icon: BookOpen,
    title: "Platform overview",
    description: "Learning, CPD records and oversight in one place.",
  },
  {
    href: "/how-it-works",
    icon: Route,
    title: "How it works",
    description: "From first sign-in to CPD on record.",
  },
  {
    href: "/cpd-ledger",
    icon: ListChecks,
    title: "The CPD ledger",
    description: "Calculated points and an auditable history.",
  },
  {
    href: "/insights",
    icon: Radar,
    title: "Skills insights",
    description: "Strength profiles and CPD habits (planned).",
  },
];

export const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  return (
    <header className="sticky top-4 z-40 mx-auto flex w-[92%] max-w-7xl items-center justify-between rounded-2xl border border-secondary bg-card p-2 shadow-inner sm:w-[88%]">
      <Link href="/" className="flex items-center text-lg font-bold">
        <ChevronsDown aria-hidden="true" className="mr-2 size-9 rounded-lg border border-secondary bg-gradient-to-tr from-primary via-primary/70 to-primary text-white" />
        <span>EngLead Kenya</span>
      </Link>
      <div className="flex items-center lg:hidden">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <button type="button" aria-label="Open navigation menu" className="cursor-pointer lg:hidden">
              <Menu aria-hidden="true" />
            </button>
          </SheetTrigger>

          <SheetContent
            side="left"
            className="flex flex-col justify-between rounded-tr-2xl rounded-br-2xl border-secondary bg-card"
          >
            <div>
              <SheetHeader className="mb-4 ml-4">
                <SheetTitle className="flex items-center">
                  <Link href="/" className="flex items-center" onClick={() => setIsOpen(false)}>
                    <ChevronsDown aria-hidden="true" className="mr-2 size-9 rounded-lg border border-secondary bg-gradient-to-tr from-primary via-primary/70 to-primary text-white" />
                    EngLead Kenya
                  </Link>
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-1">
                <p className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Platform</p>
                {platformLinks.map(({ href, title }) => (
                  <Button
                    key={href}
                    onClick={() => setIsOpen(false)}
                    asChild
                    variant="ghost"
                    className={cn("justify-start text-base", isActive(href) && "bg-muted text-primary")}
                  >
                    <Link href={href} aria-current={isActive(href) ? "page" : undefined}>{title}</Link>
                  </Button>
                ))}
                <p className="px-4 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Explore</p>
                {routeList.map(({ href, label }) => (
                  <Button
                    key={href}
                    onClick={() => setIsOpen(false)}
                    asChild
                    variant="ghost"
                    className={cn("justify-start text-base", isActive(href) && "bg-muted text-primary")}
                  >
                    <Link href={href} aria-current={isActive(href) ? "page" : undefined}>{label}</Link>
                  </Button>
                ))}
              </div>
            </div>

            <SheetFooter className="flex-col items-start justify-start sm:flex-col">
              <Separator className="mb-2" />
              <ToggleTheme />
              <AuthLinks />
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <NavigationMenu className="mx-auto hidden lg:block">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger className="bg-card text-base">
              Platform
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-[640px] grid-cols-5 gap-4 p-4">
                <div className="col-span-2 flex flex-col justify-between rounded-xl bg-linear-to-br from-primary to-primary/80 p-5 text-primary-foreground">
                  <div>
                    <p className="text-lg font-semibold leading-snug">One record for every engineer&apos;s CPD</p>
                    <p className="mt-2 text-sm text-primary-foreground/80">Learn, log and be verified, with an auditable history.</p>
                  </div>
                  <NavigationMenuLink asChild>
                    <Link href="/platform" className="mt-6 inline-flex w-fit items-center rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium hover:bg-white/25">
                      Explore the platform →
                    </Link>
                  </NavigationMenuLink>
                </div>
                <ul className="col-span-3 flex flex-col gap-1">
                  {platformLinks.map(({ href, icon: Icon, title, description }) => (
                    <li key={href}>
                      <NavigationMenuLink asChild>
                        <Link href={href} className="flex items-start gap-3 rounded-md p-3 text-sm hover:bg-muted">
                          <Icon aria-hidden={true} className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          <span>
                            <span className="mb-1 block font-semibold leading-none text-foreground">{title}</span>
                            <span className="line-clamp-2 text-muted-foreground">{description}</span>
                          </span>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            {routeList.map(({ href, label }) => (
              <NavigationMenuLink key={href} asChild>
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={cn("px-2 text-base transition-colors hover:text-primary", isActive(href) && "font-medium text-primary")}
                >
                  {label}
                </Link>
              </NavigationMenuLink>
            ))}
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      <div className="hidden items-center gap-3 lg:flex">
        <ToggleTheme />
        <AuthLinks />
      </div>
    </header>
  );
};
