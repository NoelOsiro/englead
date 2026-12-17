import { Separator } from "@/components/ui/separator";
import { ChevronsDownIcon } from "lucide-react";
import Link from "next/link";

export const FooterSection = () => {
  return (
    <footer id="footer" className="container mx-auto py-24 sm:py-32">
      <div className="rounded-2xl border border-secondary bg-card p-10">
        <div className="grid grid-cols-2 gap-x-12 gap-y-8 md:grid-cols-4 xl:grid-cols-6">
          <div className="col-span-full xl:col-span-2">
            <Link href="/" className="flex items-center font-bold">
              <ChevronsDownIcon aria-hidden="true" className="mr-2 size-9 rounded-lg border border-secondary bg-gradient-to-tr from-primary via-primary/70 to-primary" />
              <span className="text-2xl">EngLead Kenya</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Continuing professional development for engineers in Kenya.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-bold">Platform</h3>
            <Link href="#benefits" className="opacity-60 hover:opacity-100">CPD foundation</Link>
            <Link href="#services" className="opacity-60 hover:opacity-100">MVP streams</Link>
            <Link href="#team" className="opacity-60 hover:opacity-100">How it works</Link>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-bold">Your account</h3>
            <Link href="/sign-up" className="opacity-60 hover:opacity-100">Create account</Link>
            <Link href="/sign-in" className="opacity-60 hover:opacity-100">Sign in</Link>
            <Link href="/dashboard" className="opacity-60 hover:opacity-100">Dashboard</Link>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-bold">Information</h3>
            <Link href="#faq" className="opacity-60 hover:opacity-100">CPD FAQ</Link>
            <Link href="#roadmap" className="opacity-60 hover:opacity-100">MVP and roadmap</Link>
            <Link href="#contact" className="opacity-60 hover:opacity-100">Getting started</Link>
          </div>
        </div>

        <Separator className="my-6" />
        <section>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} EngLead Kenya. Built by Manya Firm Technologies Ltd.
          </p>
        </section>
      </div>
    </footer>
  );
};
