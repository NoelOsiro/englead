import { cn } from "@/lib/utils"

type Props = Readonly<{
  value: number // 0-100
  size?: number
  stroke?: number
  label?: string
  className?: string
  tone?: "primary" | "success"
  children?: React.ReactNode
}>

export function ProgressRing({ value, size = 96, stroke = 8, label, className, tone = "primary", children }: Props) {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0))
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div
      role="img"
      aria-label={label ?? `${Math.round(pct)} percent`}
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-muted" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          className={cn("transition-[stroke-dashoffset] duration-700", tone === "success" ? "stroke-success" : "stroke-primary")}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  )
}
