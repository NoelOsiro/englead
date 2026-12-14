import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import type { Database } from "@/app/types/database.types"
import { updateProfile } from "@/app/lib/actions/profile"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"]
type OrgSummary = {
  name: string
  slug: string
}

type ProfileWithOrg = ProfileRow & {
  orgs: OrgSummary | OrgSummary[] | null
}

function getOrgName(orgs: ProfileWithOrg["orgs"]): string {
  if (!orgs) return "IEK"
  if (Array.isArray(orgs)) return orgs[0]?.name ?? "IEK"
  return orgs.name || "IEK"
}

export default async function ProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/sign-in")
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*, orgs(name, slug)")
    .eq("user_id", user.id)
    .maybeSingle<ProfileWithOrg>()

  const orgName = getOrgName(profile?.orgs ?? null)
  const displayName = profile?.full_name?.trim() || user.email || "Member"
  const avatarInitial = displayName.charAt(0).toUpperCase() || "?"

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
          <p className="text-sm text-muted-foreground">
            Manage your EngLead Kenya member details
          </p>
        </div>
        <Badge variant="secondary" className="w-fit">
          {orgName} • {(profile?.role ?? "member").toUpperCase()}
        </Badge>
      </div>

      {profileError && (
        <Card className="border-destructive/50">
          <CardContent className="pt-6 text-sm text-destructive">
            Could not load profile details ({profileError.message}).
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Member Profile</CardTitle>
            <CardDescription>Your account and registration summary</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
                  {avatarInitial}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <dt className="text-muted-foreground">Registration No.</dt>
                  <dd className="font-medium text-foreground">{profile?.reg_no || "—"}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <dt className="text-muted-foreground">Discipline</dt>
                  <dd className="font-medium text-foreground">{profile?.discipline || "—"}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <dt className="text-muted-foreground">Grade</dt>
                  <dd className="font-medium text-foreground">{profile?.grade || "—"}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <dt className="text-muted-foreground">Organization</dt>
                  <dd className="font-medium text-foreground">{orgName}</dd>
                </div>
                <div className="flex items-center justify-between pb-1">
                  <dt className="text-muted-foreground">Role</dt>
                  <dd>
                    <Badge variant="outline">{profile?.role ?? "member"}</Badge>
                  </dd>
                </div>
              </dl>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Update Profile</CardTitle>
            <CardDescription>
              Edit your full name, registration number, discipline, and grade
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={updateProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full name</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  defaultValue={profile?.full_name ?? ""}
                  placeholder="e.g. Jane Mwangi"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg_no">Registration No.</Label>
                <Input
                  id="reg_no"
                  name="reg_no"
                  defaultValue={profile?.reg_no ?? ""}
                  placeholder="e.g. EBK / IEK registration number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discipline">Discipline</Label>
                <Input
                  id="discipline"
                  name="discipline"
                  defaultValue={profile?.discipline ?? ""}
                  placeholder="e.g. Civil, Electrical, Mechanical"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="grade">Grade</Label>
                <Input
                  id="grade"
                  name="grade"
                  defaultValue={profile?.grade ?? ""}
                  placeholder="e.g. Consulting Engineer, Graduate Engineer"
                />
              </div>

              <Button type="submit" className="w-full">
                Save changes
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}