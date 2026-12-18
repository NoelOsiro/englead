import Link from "next/link"
import { Button } from "@/components/ui/button"

export function CtaBand({
  title = "Ready to see it for yourself?",
  text = "Create an account to explore the member experience, or sign in to continue.",
}: Readonly<{ title?: string; text?: string }>) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6">
      <div className="overflow-hidden rounded-3xl bg-linear-to-br from-primary to-primary/80 p-8 text-center text-primary-foreground sm:p-12">
        <h2 className="text-balance text-2xl font-bold sm:text-3xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-primary-foreground/85">{text}</p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" variant="secondary">
            <Link href="/sign-up">Create an account</Link>
          </Button>
          <Button asChild size="lg" variant="ghost" className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
