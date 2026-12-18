import { cn } from "@/lib/utils"

export function StatusPill({ status }: Readonly<{ status: "live" | "planned" }>) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        status === "live" ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", status === "live" ? "bg-success" : "bg-muted-foreground/60")} />
      {status === "live" ? "Live" : "Planned"}
    </span>
  )
}
