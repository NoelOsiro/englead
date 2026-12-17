import Link from "next/link"
import { redirect } from "next/navigation"
import { Clock, GraduationCap, Hourglass, ListChecks, PenLine, Target } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { ManualCpdEntryForm } from "@/components/manual-cpd-entry-form"
import { ProgressRing } from "@/components/progress-ring"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Database } from "@/app/types/database.types"

type LedgerEntry = Database["public"]["Tables"]["cpd_ledger"]["Row"]
type LedgerStatus = LedgerEntry["status"]

const FILTERS: { key: "all" | LedgerStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "verified", label: "Verified" },
  { key: "pending", label: "Pending" },
  { key: "rejected", label: "Rejected" },
]

const statusStyles: Record<LedgerStatus, string> = {
  verified: "bg-success/15 text-success",
  pending: "bg-warning/15 text-warning",
  rejected: "bg-destructive/15 text-destructive",
}

const sourceLabels: Record<LedgerEntry["source"], string> = {
  platform: "Course",
  external: "External",
  manual: "Manual",
}

function StatusPill({ status }: Readonly<{ status: LedgerStatus }>) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusStyles[status])}>
      {status}
    </span>
  )
}

function formatOccurredDate(isoDate: string): string {
  const parts = isoDate.split("-").map(Number)
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    const [year, month, day] = parts
    return new Date(year, month - 1, day).toLocaleDateString("en-KE", { year: "numeric", month: "short", day: "numeric" })
  }
  return isoDate
}

export default async function LedgerPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ status?: string }> }>) {
  const { status } = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) redirect("/sign-in")

  const currentYear = new Date().getFullYear()

  const [{ data: profile, error: profileError }, { data: ledger, error: ledgerError }, { data: summary }] = await Promise.all([
    supabase.from("profiles").select("org_id").eq("user_id", user.id).single(),
    supabase.from("cpd_ledger").select("*").eq("user_id", user.id).order("occurred_on", { ascending: false }),
    supabase.from("cpd_member_summary").select("*").eq("user_id", user.id).eq("year", currentYear).maybeSingle(),
  ])

  const entries: LedgerEntry[] = ledger ?? []
  const counts: Record<string, number> = {
    all: entries.length,
    verified: entries.filter((e) => e.status === "verified").length,
    pending: entries.filter((e) => e.status === "pending").length,
    rejected: entries.filter((e) => e.status === "rejected").length,
  }
  const active = FILTERS.some((f) => f.key === status) ? (status as "all" | LedgerStatus) : "all"
  const visible = active === "all" ? entries : entries.filter((e) => e.status === active)

  const yearEntries = entries.filter((e) => e.occurred_on.startsWith(`${currentYear}-`) && e.status !== "rejected")
  const loggedHours = yearEntries.reduce((sum, e) => sum + Number(e.hours), 0)
  const verifiedPoints = Number(summary?.verified_points ?? 0)
  const pendingPoints = Number(summary?.pending_points ?? 0)
  const annualTarget = summary?.annual_target != null ? Number(summary.annual_target) : null
  const pct = annualTarget ? Math.min((verifiedPoints / annualTarget) * 100, 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">CPD ledger</h1>
          <p className="text-sm text-muted-foreground">Your {currentYear} activity. Points and status are calculated by the system.</p>
        </div>
        <Link
          href="#log"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          <PenLine className="h-4 w-4" /> Log an activity
        </Link>
      </div>

      {ledgerError && <p role="alert" className="text-sm text-destructive">Could not load ledger entries: {ledgerError.message}</p>}

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="bg-linear-to-br from-primary/10 via-card to-card">
          <CardContent className="flex items-center gap-4 p-5">
            <ProgressRing value={pct} size={84} stroke={8} label={`${Math.round(pct)} percent of target`}>
              <span className="text-lg font-semibold tabular-nums">{Math.round(pct)}%</span>
            </ProgressRing>
            <div>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Target className="h-3.5 w-3.5" />Verified points</p>
              <p className="text-2xl font-semibold tabular-nums">{verifiedPoints.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">{annualTarget ? `of ${annualTarget} target` : "No target set"}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning/15 text-warning"><Hourglass className="h-5 w-5" /></span>
            <div>
              <p className="text-xs text-muted-foreground">Pending review</p>
              <p className="text-2xl font-semibold tabular-nums">{pendingPoints.toFixed(1)} <span className="text-sm font-normal text-muted-foreground">pts</span></p>
              <p className="text-xs text-muted-foreground">{counts.pending} {counts.pending === 1 ? "entry" : "entries"} awaiting verification</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><Clock className="h-5 w-5" /></span>
            <div>
              <p className="text-xs text-muted-foreground">Hours logged in {currentYear}</p>
              <p className="text-2xl font-semibold tabular-nums">{loggedHours.toFixed(1)} <span className="text-sm font-normal text-muted-foreground">hrs</span></p>
              <p className="text-xs text-muted-foreground">Excludes rejected entries</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section id="log" className="scroll-mt-24">
        {!profileError && profile && <ManualCpdEntryForm userId={user.id} orgId={profile.org_id} />}
      </section>

      <Card>
        <CardHeader className="gap-4 border-b border-border sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Activity history</CardTitle>
            <CardDescription>{visible.length} of {entries.length} entries</CardDescription>
          </div>
          <nav aria-label="Filter by status" className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <Link
                key={f.key}
                href={f.key === "all" ? "/dashboard/ledger" : `/dashboard/ledger?status=${f.key}`}
                aria-current={active === f.key ? "page" : undefined}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active === f.key ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {f.label} <span className="opacity-70">{counts[f.key]}</span>
              </Link>
            ))}
          </nav>
        </CardHeader>

        <CardContent className="p-0">
          {visible.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground"><ListChecks className="h-5 w-5" /></span>
              <p className="font-medium">{entries.length === 0 ? "No CPD entries yet" : `No ${active} entries`}</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {entries.length === 0
                  ? "Log an activity above, or complete a course to earn verified points automatically."
                  : "Try another filter to see the rest of your history."}
              </p>
              {entries.length === 0 && (
                <Link href="/dashboard/learn" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                  <GraduationCap className="h-4 w-4" /> Browse courses
                </Link>
              )}
            </div>
          ) : (
            <>
              <ul className="divide-y divide-border md:hidden">
                {visible.map((e) => (
                  <li key={e.id} className="space-y-2 px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium leading-snug">{e.title}</p>
                      <StatusPill status={e.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">{formatOccurredDate(e.occurred_on)} · {sourceLabels[e.source]} · {e.category}</p>
                    <p className="text-sm tabular-nums">{Number(e.hours)} hrs · <span className="font-semibold">+{Number(e.points ?? 0).toFixed(2)} pts</span></p>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <tr className="border-b border-border">
                      <th className="px-6 py-3 font-medium">Activity</th>
                      <th className="px-3 py-3 font-medium">Source</th>
                      <th className="px-3 py-3 font-medium">Status</th>
                      <th className="px-3 py-3 text-right font-medium">Hours</th>
                      <th className="px-3 py-3 text-right font-medium">Points</th>
                      <th className="px-6 py-3 text-right font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {visible.map((e) => (
                      <tr key={e.id} className="transition-colors hover:bg-muted/40">
                        <td className="px-6 py-3.5">
                          <p className="font-medium">{e.title}</p>
                          <p className="text-xs capitalize text-muted-foreground">{e.category.replace("_", " ")}</p>
                        </td>
                        <td className="px-3 py-3.5 text-muted-foreground">{sourceLabels[e.source]}</td>
                        <td className="px-3 py-3.5"><StatusPill status={e.status} /></td>
                        <td className="px-3 py-3.5 text-right tabular-nums">{Number(e.hours)}</td>
                        <td className="px-3 py-3.5 text-right font-medium tabular-nums">{Number(e.points ?? 0).toFixed(2)}</td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-right text-muted-foreground">{formatOccurredDate(e.occurred_on)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
