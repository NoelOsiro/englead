import Link from "next/link"
import { redirect } from "next/navigation"
import { Award, Check, Lock, ShieldCheck, Trophy } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { ProgressRing } from "@/components/progress-ring"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const TIERS = [
  { title: "Bronze", icon: Trophy, threshold: 10, blurb: "Your first milestone", gradient: "from-amber-700 to-amber-500", text: "text-amber-600" },
  { title: "Silver", icon: Trophy, threshold: 25, blurb: "Building momentum", gradient: "from-slate-500 to-slate-300", text: "text-slate-500" },
  { title: "Gold", icon: Award, threshold: 50, blurb: "A committed practitioner", gradient: "from-yellow-600 to-yellow-400", text: "text-yellow-600" },
  { title: "Platinum", icon: ShieldCheck, threshold: 100, blurb: "A leader in the profession", gradient: "from-teal-700 to-cyan-400", text: "text-teal-600" },
] as const

export default async function AwardsPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) redirect("/sign-in")

  const currentYear = new Date().getFullYear()
  const { data: summary } = await supabase
    .from("cpd_member_summary")
    .select("verified_points, pending_points, annual_target")
    .eq("user_id", user.id)
    .eq("year", currentYear)
    .maybeSingle()

  const points = Number(summary?.verified_points ?? 0)
  const pending = Number(summary?.pending_points ?? 0)
  const annualTarget = summary?.annual_target != null ? Number(summary.annual_target) : null

  const unlocked = TIERS.filter((t) => points >= t.threshold)
  const current = unlocked.at(-1) ?? null
  const next = TIERS.find((t) => points < t.threshold) ?? null
  const floor = current?.threshold ?? 0
  const tierPct = next ? ((points - floor) / (next.threshold - floor)) * 100 : 100

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl border border-border bg-linear-to-br from-primary/10 via-card to-card">
        <div className="flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
          <ProgressRing value={tierPct} size={132} stroke={11} tone={next ? "primary" : "success"} label={next ? `${Math.round(tierPct)} percent to ${next.title}` : "All awards unlocked"}>
            {current ? <current.icon className={cn("h-8 w-8", current.text)} /> : <Lock className="h-7 w-7 text-muted-foreground" />}
            <span className="mt-1 text-xs font-medium">{current?.title ?? "Member"}</span>
          </ProgressRing>
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-sm text-muted-foreground">Your {currentYear} rank</p>
            <h1 className="text-3xl font-semibold tracking-tight">{current ? `${current.title} member` : "Start earning awards"}</h1>
            <p className="text-sm text-muted-foreground">
              {next
                ? `${(next.threshold - points).toFixed(1)} more verified points to reach ${next.title}.`
                : "You have unlocked every award. Outstanding commitment."}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
              <span className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs"><strong className="tabular-nums">{points.toFixed(1)}</strong> verified points</span>
              {pending > 0 && <span className="rounded-full bg-warning/15 px-3 py-1 text-xs text-warning"><strong className="tabular-nums">{pending.toFixed(1)}</strong> pending</span>}
              {annualTarget && <span className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs">Annual target {annualTarget}</span>}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="ladder" className="space-y-4">
        <h2 id="ladder" className="text-lg font-semibold">Your journey</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((tier, i) => {
            const isUnlocked = points >= tier.threshold
            const prev = i === 0 ? 0 : TIERS[i - 1].threshold
            const pct = isUnlocked ? 100 : Math.max(0, Math.min(100, ((points - prev) / (tier.threshold - prev)) * 100))
            const Icon = tier.icon
            return (
              <li key={tier.title}>
                <Card className={cn("h-full overflow-hidden transition-all", isUnlocked ? "border-transparent shadow-md" : "border-dashed")}>
                  <div className={cn("flex h-24 items-center justify-center", isUnlocked ? `bg-linear-to-br ${tier.gradient} text-white` : "bg-muted text-muted-foreground")}>
                    {isUnlocked ? <Icon className="h-10 w-10 drop-shadow" /> : <Lock className="h-8 w-8" />}
                  </div>
                  <CardContent className="space-y-3 p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{tier.title}</h3>
                      {isUnlocked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-xs font-medium text-success">
                          <Check className="h-3 w-3" /> Unlocked
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{tier.blurb}</p>
                    <div className="space-y-1.5">
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                        <div className={cn("h-full rounded-full transition-all duration-700", isUnlocked ? "bg-success" : "bg-primary")} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {isUnlocked ? `${tier.threshold}+ points earned` : `${Math.max(tier.threshold - points, 0).toFixed(1)} pts to go · ${tier.threshold} required`}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ol>
      </section>

      {next && (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-medium">Earn points faster</p>
              <p className="text-sm text-muted-foreground">Finish a course to add verified CPD points straight to your ledger.</p>
            </div>
            <Link href="/dashboard/learn" className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90">
              Browse courses
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
