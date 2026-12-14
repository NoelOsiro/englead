import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ManualCpdEntryForm } from "@/components/manual-cpd-entry-form"
import { Database } from "@/app/types/database.types"

type LedgerEntry = Database["public"]["Tables"]["cpd_ledger"]["Row"]
type LedgerStatus = LedgerEntry["status"]

const statusVariants: Record<LedgerStatus, "secondary" | "default" | "destructive"> = {
  pending: "secondary",
  verified: "default",
  rejected: "destructive",
}

function formatOccurredDate(isoDate: string): string {
  const parts = isoDate.split("-").map(Number)
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    const [year, month, day] = parts
    return new Date(year, month - 1, day).toLocaleDateString("en-KE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }
  return isoDate
}

export default async function LedgerPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/sign-in")
  }

  const currentYear = new Date().getFullYear()

  const [{ data: profile, error: profileError }, { data: ledger, error: ledgerError }, { data: summary }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("org_id")
        .eq("user_id", user.id)
        .single(),
      supabase
        .from("cpd_ledger")
        .select("*")
        .eq("user_id", user.id)
        .order("occurred_on", { ascending: false }),
      supabase
        .from("cpd_member_summary")
        .select("*")
        .eq("user_id", user.id)
        .eq("year", currentYear)
        .maybeSingle(),
    ])

  const entries: LedgerEntry[] = ledger ?? []
  const currentYearEntries = entries.filter((entry) =>
    entry.occurred_on.startsWith(`${currentYear}-`)
  )

  const currentYearHours = currentYearEntries
    .filter((entry) => entry.status !== "rejected")
    .reduce((sum, entry) => sum + Number(entry.hours), 0)

  const verifiedPoints = Number(summary?.verified_points ?? 0)
  const pendingPoints = Number(summary?.pending_points ?? 0)
  const annualTarget = summary?.annual_target

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Activity Ledger</h2>
          <p className="text-sm text-muted-foreground">
            Append-only CPD activity history for {currentYear}
          </p>
        </div>
      </div>

      {ledgerError && (
        <p className="text-sm text-destructive">
          Could not load ledger entries: {ledgerError.message}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Logged Hours ({currentYear})</CardTitle>
            <CardDescription>Excludes rejected entries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{currentYearHours.toFixed(1)}h</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Verified Points ({currentYear})</CardTitle>
            <CardDescription>
              {annualTarget != null
                ? `${pendingPoints.toFixed(2)} pts pending • Target ${Number(annualTarget)} pts`
                : `${pendingPoints.toFixed(2)} pts pending`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{verifiedPoints.toFixed(2)} pts</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
            <CardDescription>All recorded ledger rows</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{entries.length}</div>
          </CardContent>
        </Card>
      </div>

      {!profileError && profile && (
        <ManualCpdEntryForm userId={user.id} orgId={profile.org_id} />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Activity History</CardTitle>
          <CardDescription>Server-calculated points and status per entry</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 font-medium">Title</th>
                  <th className="pb-3 font-medium">Activity</th>
                  <th className="pb-3 font-medium">Source</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Hours</th>
                  <th className="pb-3 font-medium text-right">Points</th>
                  <th className="pb-3 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                {entries.length > 0 ? (
                  entries.map((entry) => (
                    <tr
                      key={entry.id}
                      className="border-b border-border/50 hover:bg-muted/50 transition-colors"
                    >
                      <td className="py-3 font-medium">{entry.title}</td>
                      <td className="py-3 text-muted-foreground">{entry.activity_type}</td>
                      <td className="py-3 text-muted-foreground capitalize">{entry.source}</td>
                      <td className="py-3">
                        <Badge variant={statusVariants[entry.status]}>
                          {entry.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">{Number(entry.hours)}h</td>
                      <td className="py-3 text-right">{Number(entry.points ?? 0).toFixed(2)} pts</td>
                      <td className="py-3 text-right text-muted-foreground">
                        {formatOccurredDate(entry.occurred_on)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted-foreground">
                      No CPD entries yet. Submit a manual entry to see it recorded here.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}