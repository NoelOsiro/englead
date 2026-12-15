import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Database } from "@/app/types/database.types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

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

  return (
    <div className="space-y-8">
      {/* Top Summary Strip */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="sm:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <CardDescription>{currentYear} Verified CPD Progress</CardDescription>
                <CardTitle className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                  {verifiedPoints.toFixed(1)}{" "}
                  <span className="text-base font-normal text-muted-foreground">
                    / {annualTarget} pts
                  </span>
                </CardTitle>
              </div>
              <span className="text-sm font-medium tabular-nums text-muted-foreground">
                {Math.round(progressPct)}%
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>{verifiedHours.toFixed(1)} verified hrs</span>
              <span>{pendingPoints.toFixed(1)} pts pending review</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Organisation &amp; Role</CardDescription>
            <CardTitle className="text-lg font-semibold">
              {profile?.orgs?.name ?? "Institution of Engineers of Kenya"}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between pt-2">
            <Badge variant="outline" className="capitalize">
              {profile?.role ?? "member"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {profile?.reg_no ? `Reg. ${profile.reg_no}` : "No reg. set"}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Member Standing</CardDescription>
            <CardTitle className="text-lg font-semibold truncate">
              {profile?.full_name || user.email}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between pt-2">
            <span className="text-xs text-muted-foreground truncate">
              {[profile?.discipline, profile?.grade].filter(Boolean).join(" · ") ||
                "Complete profile details"}
            </span>
            <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
              <Link href="/dashboard/profile">
                Edit
                <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Courses Completed</CardDescription>
            <CardTitle className="text-lg font-semibold">
              {courseProgress?.filter((p) => p.passed).length ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between pt-2">
            <span className="text-xs text-muted-foreground">
              {courseProgress?.length ?? 0} enrolled
            </span>
            <span className="text-xs text-muted-foreground">
              {courseProgress?.filter((p) => p.passed).length ?? 0} passed
            </span>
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
