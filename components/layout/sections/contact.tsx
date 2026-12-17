import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpenCheck, Landmark, ShieldCheck } from "lucide-react";
import Link from "next/link";

export const ContactSection = () => {
  return (
    <section id="contact" className="container mx-auto py-24 sm:py-32">
      <section className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          <div className="mb-4">
            <h2 className="mb-2 text-lg tracking-wider text-primary">
              Getting started
            </h2>

            <h2 className="text-3xl font-bold md:text-4xl">A clear first step</h2>
          </div>
          <p className="mb-8 text-muted-foreground lg:w-5/6">
            EngLead Kenya is being shaped around the CPD needs of engineers in Kenya. Create an account to access the current member foundation, or sign in to continue.
          </p>

          <div className="flex flex-col gap-4">
            <div>
              <div className="mb-1 flex gap-2">
                <Landmark aria-hidden="true" />
                <div className="font-bold">Built around the IEK tenant</div>
              </div>
              <div className="text-muted-foreground">IEK is seeded as the platform&apos;s default organization.</div>
            </div>

            <div>
              <div className="mb-1 flex gap-2">
                <BookOpenCheck aria-hidden="true" />
                <div className="font-bold">Three MVP streams</div>
              </div>
              <div className="text-muted-foreground">Contracts &amp; Law, Government &amp; Policy, and Professional Ethics.</div>
            </div>

            <div>
              <div className="mb-1 flex gap-2">
                <ShieldCheck aria-hidden="true" />
                <div className="font-bold">Confirm the CPD rules</div>
              </div>
              <div className="text-muted-foreground">Placeholder points and targets need IEK/EBK confirmation before the pilot.</div>
            </div>
          </div>
        </div>

        <Card className="bg-muted/60 dark:bg-card">
          <CardHeader>
            <CardTitle>Access your EngLead account</CardTitle>
            <CardDescription>
              Your account provides the authenticated entry point to the member experience.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="leading-relaxed text-muted-foreground">
              Use the account routes to continue. Share only information needed for your professional profile and confirm applicable CPD rules with IEK/EBK.
            </p>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className="w-full">
              <Link href="/sign-up">Create an account</Link>
            </Button>
            <Button asChild variant="secondary" className="w-full">
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </CardFooter>
        </Card>
      </section>
    </section>
  );
};
