import { cn } from "@/lib/utils"

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  className,
}: Readonly<{ eyebrow: string; title: string; description: string; children?: React.ReactNode; className?: string }>) {
  return (
    <section className={cn("relative isolate overflow-hidden", className)}>
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-full bg-linear-to-b from-primary/10 via-transparent to-transparent" />
      <div className="mx-auto max-w-4xl px-4 pb-12 pt-16 text-center sm:px-6 sm:pb-16 sm:pt-24">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>
        <h1 className="text-balance text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">{title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">{description}</p>
        {children && <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{children}</div>}
      </div>
    </section>
  )
}
