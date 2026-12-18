import { cn } from "@/lib/utils"

export function Section({
  title,
  intro,
  children,
  className,
}: Readonly<{ title?: string; intro?: string; children: React.ReactNode; className?: string }>) {
  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16", className)}>
      {(title || intro) && (
        <div className="mx-auto mb-10 max-w-2xl text-center">
          {title && <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>}
          {intro && <p className="mt-3 text-pretty text-muted-foreground">{intro}</p>}
        </div>
      )}
      {children}
    </section>
  )
}

export function Steps({ items }: Readonly<{ items: { title: string; text: string }[] }>) {
  return (
    <ol className="mx-auto grid max-w-3xl gap-4">
      {items.map((s, i) => (
        <li key={s.title} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span>
          <div>
            <h3 className="font-semibold">{s.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Callout({ title, children }: Readonly<{ title: string; children: React.ReactNode }>) {
  return (
    <aside className="mx-auto max-w-3xl rounded-2xl border border-warning/40 bg-warning/10 p-5 text-sm leading-relaxed">
      <p className="mb-1 font-semibold">{title}</p>
      <div className="text-muted-foreground">{children}</div>
    </aside>
  )
}
