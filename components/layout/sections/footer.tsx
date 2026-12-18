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
            <Link href="/platform" className="opacity-60 hover:opacity-100">Overview</Link>
            <Link href="/how-it-works" className="opacity-60 hover:opacity-100">How it works</Link>
            <Link href="/cpd-ledger" className="opacity-60 hover:opacity-100">CPD ledger</Link>
            <Link href="/insights" className="opacity-60 hover:opacity-100">Skills insights</Link>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-bold">Explore</h3>
            <Link href="/streams" className="opacity-60 hover:opacity-100">CPD streams</Link>
            <Link href="/for-institutions" className="opacity-60 hover:opacity-100">For institutions</Link>
            <Link href="/roadmap" className="opacity-60 hover:opacity-100">Roadmap</Link>
            <Link href="/faq" className="opacity-60 hover:opacity-100">FAQ</Link>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-bold">Your account</h3>
            <Link href="/get-started" className="opacity-60 hover:opacity-100">Get started</Link>
            <Link href="/sign-up" className="opacity-60 hover:opacity-100">Create account</Link>
            <Link href="/sign-in" className="opacity-60 hover:opacity-100">Sign in</Link>
            <Link href="/dashboard" className="opacity-60 hover:opacity-100">Dashboard</Link>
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
