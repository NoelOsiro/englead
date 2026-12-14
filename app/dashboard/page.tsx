import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Database } from "@/app/types/database.types"
import { updateProfile } from "@/app/lib/actions/profile"
import { createLedgerEntry } from "@/app/lib/actions/ledger"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

type Profile = Database["public"]["Tables"]["profiles"]["Row"]
type LedgerEntry = Database["public"]["Tables"]["cpd_ledger"]["Row"]
type CpdMemberSummary = Database["public"]["Views"]["cpd_member_summary"]["Row"]
type CpdTarget = Database["public"]["Tables"]["cpd_targets"]["Row"]
type CpdRule = Database["public"]["Tables"]["cpd_rules"]["Row"]
type Org = Database["public"]["Tables"]["orgs"]["Row"]

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/sign-in")
  }

  const currentYear = new Date().getFullYear()
  const searchParamsError = ""

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*, orgs(name, slug)")
    .eq("user_id", user.id)
    .single<Profile & { orgs: Org | null }>()

  // Fetch CPD member summary for current year
  const { data: summary } = await supabase
    .from("cpd_member_summary")
    .select("*")
    .eq("user_id", user.id)
    .eq("year", currentYear)
    .maybeSingle<CpdMemberSummary>()

  // Fetch CPD targets for the org (fallback for annual points target)
  const { data: targets } = await supabase
    .from("cpd_targets")
    .select("annual_points, grade")
    .eq("org_id", profile?.org_id ?? "")
    .maybeSingle<CpdTarget>()

  // Fetch CPD ledger entries
  const { data: ledger } = await supabase
    .from("cpd_ledger")
    .select("*")
    .eq("user_id", user.id)
    .order("occurred_on", { ascending: false })
    .limit(20)

  // Fetch active CPD rules for manual entry form
  const { data: rules } = await supabase
    .from("cpd_rules")
    .select("activity_type, label, points_per_hour")
    .eq("active", true)
    .order("label")

  const totalPoints = summary?.verified_points ?? 0
  const annualTarget = targets?.annual_points ?? 0
  const progress = annualTarget > 0 ? Math.min((totalPoints / annualTarget) * 100, 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {profile?.full_name ?? user.email ?? "member"}
          </p>
        </div>
      </div>

      {/* CPD Overview Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total CPD Points</CardTitle>
            <CardDescription>This year ({currentYear})</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalPoints}</div>
            <p className="text-xs text-muted-foreground">of {annualTarget} annual target</p>
          </CardContent>
          <CardFooter>
            <div className="w-full bg-secondary/20 rounded-full h-2">
              <div className={`h-2 rounded-full bg-primary transition-all ${progress > 0 ? `w-[${progress}%]` : "w-0"}`} />
            </div>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Ledger Entries</CardTitle>
            <CardDescription>Manual &amp; platform activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{ledger?.length ?? 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Role</CardTitle>
            <CardDescription>{profile?.orgs?.name ?? "IEK"}</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="outline">{profile?.role ?? "member"}</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your member details</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateProfile} className="grid gap-4 md:grid-cols-4 items-end">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" name="full_name" defaultValue={profile?.full_name ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg_no">Reg. No.</Label>
              <Input id="reg_no" name="reg_no" defaultValue={profile?.reg_no ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discipline">Discipline</Label>
              <Input id="discipline" name="discipline" defaultValue={profile?.discipline ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade">Grade</Label>
              <Input id="grade" name="grade" defaultValue={profile?.grade ?? ""} />
            </div>
            <Button type="submit" className="w-full">Update profile</Button>
          </form>
        </CardContent>
      </Card>

      {/* Manual CPD Entry Form */}
      <Card>
        <CardHeader>
          <CardTitle>Add Manual CPD Entry</CardTitle>
          <CardDescription>Log a manual CPD activity</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createLedgerEntry} className="grid gap-4 md:grid-cols-4 items-end">
            <div className="space-y-2">
              <Label htmlFor="activity_type">Activity</Label>
              <Select>
                <SelectValue placeholder="Select activity" />
                <SelectTrigger id="activity_type" name="activity_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {rules?.map((rule) => (
                    <SelectItem key={rule.activity_type} value={rule.activity_type}>
                      {rule.label} ({rule.points_per_hour} pts/hr)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="hours">Hours</Label>
              <Input id="hours" name="hours" type="number" step="0.5" defaultValue="1" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="occurred_on">Date</Label>
              <Input id="occurred_on" name="occurred_on" type="date" defaultValue={new Date().toISOString().split("T")[0]} required />
            </div>
            <div className="md:col-span-4 space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={2} placeholder="Optional notes about this activity" />
            </div>
            <Button type="submit" className="w-full">Add entry</Button>
          </form>
        </CardContent>
      </Card>

      {/* Recent Ledger Entries */}
      <div className="grid">
        <Card>
          <CardHeader>
            <CardTitle>Recent CPD Entries</CardTitle>
          </CardHeader>
          <CardContent>
            {ledger && ledger.length > 0 ? (
              <div className="space-y-3">
                {ledger.map((entry) => (
                  <div key={entry.id} className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="font-medium">{entry.title}</h4>
                      <p className="text-xs text-muted-foreground">
                        {entry.activity_type} • {entry.source} • {entry.status}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(entry.occurred_on).toLocaleDateString()} • {entry.hours}h • {entry.points} pts
                      </p>
                    </div>
                    <Badge variant={entry.status === "verified" ? "default" : entry.status === "pending" ? "secondary" : "destructive"}>
                      {entry.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No CPD entries yet. Add your first manual entry above.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
