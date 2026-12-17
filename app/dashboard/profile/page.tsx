import { redirect } from "next/navigation"
import { AlertCircle, Briefcase, Building2, CheckCircle2, GraduationCap, IdCard, Mail, ShieldCheck } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import type { Database } from "@/app/types/database.types"
import { updateProfile } from "@/app/lib/actions/profile"
import { ProgressRing } from "@/components/progress-ring"
import { SubmitButton } from "@/components/submit-button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"]
type OrgSummary = { name: string; slug: string }
type ProfileWithOrg = ProfileRow & { orgs: OrgSummary | OrgSummary[] | null }

const DISCIPLINES = ["Civil", "Structural", "Electrical", "Mechanical", "Chemical", "Mining", "Geospatial", "Environmental", "Agricultural", "ICT / Software"]
const GRADES = ["Graduate Engineer", "Professional Engineer", "Consulting Engineer", "Engineering Technologist", "Engineering Technician"]

function getOrgName(orgs: ProfileWithOrg["orgs"]): string {
  if (!orgs) return "IEK"
  if (Array.isArray(orgs)) return orgs[0]?.name ?? "IEK"
  return orgs.name || "IEK"
}

export default async function ProfilePage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ saved?: string; error?: string }> }>) {
  const { saved, error: formError } = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) redirect("/sign-in")

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*, orgs(name, slug)")
    .eq("user_id", user.id)
    .maybeSingle<ProfileWithOrg>()

  const orgName = getOrgName(profile?.orgs ?? null)
  const displayName = profile?.full_name?.trim() || user.email || "Member"
  const initial = displayName.charAt(0).toUpperCase() || "?"
  const role = profile?.role ?? "member"

  const checks = [
    { label: "Full name", done: !!profile?.full_name?.trim() },
    { label: "Registration number", done: !!profile?.reg_no?.trim() },
    { label: "Discipline", done: !!profile?.discipline?.trim() },
    { label: "Grade", done: !!profile?.grade?.trim() },
  ]
  const completeness = (checks.filter((c) => c.done).length / checks.length) * 100

  const details = [
    { icon: IdCard, label: "Registration no.", value: profile?.reg_no },
    { icon: Briefcase, label: "Discipline", value: profile?.discipline },
    { icon: GraduationCap, label: "Grade", value: profile?.grade },
    { icon: Building2, label: "Organisation", value: orgName },
    { icon: Mail, label: "Email", value: user.email },
  ]

  return (
    <div className="space-y-6">
      {saved && (
        <p role="status" className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/10 px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> Profile saved.
        </p>
      )}
      {(formError || profileError) && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" /> {formError ?? profileError?.message}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-linear-to-br from-primary/10 via-card to-card">
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary text-3xl font-semibold text-primary-foreground shadow-sm">
            {initial}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <h1 className="truncate text-2xl font-semibold tracking-tight">{displayName}</h1>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1.5"><Building2 className="h-3 w-3" />{orgName}</Badge>
              <Badge variant="outline" className="gap-1.5 capitalize">
                {role !== "member" && <ShieldCheck className="h-3 w-3" />}
                {role}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ProgressRing value={completeness} size={84} stroke={8} tone={completeness === 100 ? "success" : "primary"} label={`Profile ${Math.round(completeness)} percent complete`}>
              <span className="text-lg font-semibold tabular-nums">{Math.round(completeness)}%</span>
            </ProgressRing>
            <div className="text-sm">
              <p className="font-medium">Profile {completeness === 100 ? "complete" : "completeness"}</p>
              <p className="text-xs text-muted-foreground">
                {completeness === 100 ? "Your CPD target is matched to your grade." : "Add your grade so we apply the right CPD target."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Registration summary</CardTitle>
            <CardDescription>What IEK sees on your record</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="divide-y divide-border">
              {details.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 py-3 text-sm">
                  <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <dt className="w-32 shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 flex-1 truncate text-right font-medium">{value || <span className="font-normal text-muted-foreground">Not set</span>}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Edit details</CardTitle>
            <CardDescription>Keep these accurate. Your grade decides your annual CPD target.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={updateProfile} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full name</Label>
                <Input id="full_name" name="full_name" defaultValue={profile?.full_name ?? ""} placeholder="e.g. Jane Mwangi" autoComplete="name" required maxLength={120} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg_no">Registration number</Label>
                <Input id="reg_no" name="reg_no" defaultValue={profile?.reg_no ?? ""} placeholder="e.g. EBK or IEK number" maxLength={60} />
                <p className="text-xs text-muted-foreground">As shown on your EBK or IEK registration.</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="discipline">Discipline</Label>
                  <Input id="discipline" name="discipline" list="disciplines" defaultValue={profile?.discipline ?? ""} placeholder="Choose or type" maxLength={80} />
                  <datalist id="disciplines">{DISCIPLINES.map((d) => <option key={d} value={d} />)}</datalist>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="grade">Grade</Label>
                  <Input id="grade" name="grade" list="grades" defaultValue={profile?.grade ?? ""} placeholder="Choose or type" maxLength={80} />
                  <datalist id="grades">{GRADES.map((g) => <option key={g} value={g} />)}</datalist>
                </div>
              </div>

              <SubmitButton className="w-full sm:w-auto" pendingLabel="Saving...">Save changes</SubmitButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
