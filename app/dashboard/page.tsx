import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight, ArrowUpRight, BookOpen, GraduationCap, Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Database } from "@/app/types/database.types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ProgressRing } from "@/components/progress-ring"

type Profile = Database["public"]["Tables"]["profiles"]["Row"]
type CpdMemberSummary = Database["public"]["Views"]["cpd_member_summary"]["Row"]
type CpdTarget = Database["public"]["Tables"]["cpd_targets"]["Row"]
type LedgerEntry = Database["public"]["Tables"]["cpd_ledger"]["Row"]
type Org = Database["public"]["Tables"]["orgs"]["Row"]

function statusBadgeVariant(status: LedgerEntry["status"]) {
  if (status === "verified") return "default"
  if (status === "pending") return "secondary"
  return "destructive"
}

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/sign-in")
  }

  const currentYear = new Date().getFullYear()

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, orgs(name, slug)")
    .eq("user_id", user.id)
    .single<Profile & { orgs: Org | null }>()

  const [{ data: summary }, { data: targets }, { data: recentLedger }, { data: courseProgress }] =
    await Promise.all([
      supabase
        .from("cpd_member_summary")
        .select("*")
        .eq("user_id", user.id)
        .eq("year", currentYear)
        .maybeSingle<CpdMemberSummary>(),
      supabase
        .from("cpd_targets")
        .select("annual_points, grade")
        .eq("org_id", profile?.org_id ?? "")
        .order("annual_points", { ascending: false })
        .limit(1)
        .maybeSingle<CpdTarget>(),
      supabase
        .from("cpd_ledger")
        .select("id, title, activity_type, category, hours, points, source, status, occurred_on")
        .eq("user_id", user.id)
        .order("occurred_on", { ascending: false })
        .limit(5),
      supabase
        .from("my_course_progress")
        .select("*"),
    ])

  // Fallback: if no summary row for the year, default points to 0 and use cpd_targets
  const summaryForYear = summary
  const annualTarget = summaryForYear?.annual_target ??
    (profile?.org_id ? targets?.annual_points ?? 20 : 20)
  const verifiedPoints = Number(summaryForYear?.verified_points ?? 0)
  const pendingPoints = Number(summaryForYear?.pending_points ?? 0)
  const verifiedHours = Number(summaryForYear?.verified_hours ?? 0)
  const progressPct = annualTarget > 0 ? Math.min((verifiedPoints / annualTarget) * 100, 100) : 0
  const remaining = Math.max(annualTarget - verifiedPoints, 0)
  const firstName = profile?.full_name?.split(" ")[0] || "there"
  const progressRows = courseProgress ?? []
  const passedCourses = progressRows.filter((p) => p.passed).length
  const nextUp =
    progressRows.find((p) => !p.passed && Number(p.cards_done) > 0) ?? progressRows.find((p) => !p.passed) ?? null

  return (
    <div className="space-y-8">
      {/* Hero: annual progress + next up */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="overflow-hidden bg-linear-to-br from-primary/10 via-card to-card lg:col-span-2">
          <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <ProgressRing value={progressPct} size={140} stroke={11} label={`${Math.round(progressPct)} percent of annual CPD target`}>
              <span className="text-4xl font-semibold tabular-nums">{Math.round(progressPct)}%</span>
              <span className="text-xs text-muted-foreground">of {currentYear} target</span>
            </ProgressRing>
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Welcome back, {firstName}</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
                  {verifiedPoints.toFixed(1)} <span className="text-base font-normal text-muted-foreground">of {annualTarget} CPD points</span>
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {remaining > 0 ? `${remaining.toFixed(1)} points to reach your annual target.` : "You have reached your annual target. Well done."}
                </p>
              </div>
              <dl className="grid grid-cols-3 gap-3 text-sm">
                {[
                  ["Verified hours", verifiedHours.toFixed(1)],
                  ["Pending points", pendingPoints.toFixed(1)],
                  ["Courses passed", String(passedCourses)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-border bg-background/60 px-3 py-2">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="text-lg font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-2">
                <Button asChild>
                  <Link href="/dashboard/learn"><GraduationCap className="mr-2 h-4 w-4" />Browse learning</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/dashboard/ledger"><Plus className="mr-2 h-4 w-4" />Log CPD entry</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-1.5"><BookOpen className="h-4 w-4" />{nextUp && nextUp.cards_done ? "Continue learning" : "Up next"}</CardDescription>
            <CardTitle className="text-lg leading-snug">{nextUp?.title ?? "Start your first course"}</CardTitle>
          </CardHeader>
          <CardContent className="mt-auto space-y-4">
            {nextUp ? (
              <>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{nextUp.cards_done}/{nextUp.cards_total} cards</span>
                    <span>{Number(nextUp.cpd_hours)} CPD hrs</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${nextUp.cards_total ? (Number(nextUp.cards_done) / Number(nextUp.cards_total)) * 100 : 0}%` }} />
                  </div>
                </div>
                <Button asChild className="w-full">
                  <Link href={`/dashboard/learn/courses/${nextUp.course_id}`}>
                    {nextUp.cards_done ? "Continue" : "Start"} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">Earn CPD points by completing short courses on contracts, policy and ethics.</p>
                <Button asChild className="w-full"><Link href="/dashboard/learn">Explore courses</Link></Button>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Member details */}
      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Organisation and role</CardDescription>
            <CardTitle className="text-lg font-semibold">{profile?.orgs?.name ?? "Institution of Engineers of Kenya"}</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between pt-2">
            <Badge variant="outline" className="capitalize">{profile?.role ?? "member"}</Badge>
            <span className="text-xs text-muted-foreground">{profile?.reg_no ? `Reg. ${profile.reg_no}` : "No registration number set"}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Member</CardDescription>
            <CardTitle className="truncate text-lg font-semibold">{profile?.full_name || user.email}</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between pt-2">
            <span className="truncate text-xs text-muted-foreground">
              {[profile?.discipline, profile?.grade].filter(Boolean).join(" · ") || "Add your discipline and grade"}
            </span>
            <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
              <Link href="/dashboard/profile">Edit<ArrowUpRight className="ml-1 h-3.5 w-3.5" /></Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Recent Ledger Preview */}
      <section>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <CardTitle className="text-base font-semibold">Recent Ledger Activity</CardTitle>
              <CardDescription>
                Latest recorded entries across your CPD ledger.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/ledger">
                Open ledger
                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>

          <CardContent className="p-0">
            {recentLedger && recentLedger.length > 0 ? (
              <div className="divide-y divide-border">
                {recentLedger.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-muted/40"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {entry.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {entry.occurred_on} · {entry.category} · {entry.source}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <div className="text-right tabular-nums">
                        <p className="text-sm font-medium text-foreground">
                          +{Number(entry.points).toFixed(1)} pts
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {Number(entry.hours).toFixed(1)} hrs
                        </p>
                      </div>
                      <Badge variant={statusBadgeVariant(entry.status)} className="capitalize">
                        {entry.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-start justify-between gap-4 px-6 py-8 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">No CPD entries recorded yet</p>
                  <p className="text-xs text-muted-foreground">
                    Log a manual CPD activity in the ledger to start tracking points toward your annual target.
                  </p>
                </div>
                <Button size="sm" asChild>
                  <Link href="/dashboard/ledger">Log CPD entry</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
