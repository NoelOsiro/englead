import type { LucideIcon } from "lucide-react"
import { StatusPill } from "@/components/marketing/status-pill"

export function FeatureCard({
  icon: Icon,
  title,
  children,
  status,
}: Readonly<{ icon: LucideIcon; title: string; children: React.ReactNode; status?: "live" | "planned" }>) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {status && <StatusPill status={status} />}
      </div>
      <h3 className="text-lg font-semibold leading-snug">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  )
}
