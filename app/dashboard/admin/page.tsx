import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Database } from "@/app/types/database.types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ShieldCheck, FileText, Users, Clock } from "lucide-react"

type Profile = Database["public"]["Tables"]["profiles"]["Row"]

export default async function AdminPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/sign-in")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, org_id")
    .eq("user_id", user.id)
    .single<Profile>()

  const userRole = profile?.role
  const isAdminOrReviewer = userRole === "admin" || userRole === "reviewer"

  if (!isAdminOrReviewer) {
    redirect("/dashboard")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin & Analytics</h1>
          <p className="text-muted-foreground">
            Organisation oversight, content approval, and compliance monitoring
          </p>
        </div>
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          ← Back to dashboard
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              Compliance & Analytics
            </CardTitle>
            <CardDescription>
              Member compliance summary, completion rates, and skill-gap heatmap
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              asChild
              className="w-full"
              onClick={() => {}}
            >
              <Link href="/dashboard/admin/compliance">
                View Compliance & Analytics
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Content Approval Queue
            </CardTitle>
            <CardDescription>
              Review draft streams, courses, and cards awaiting approval
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              asChild
              className="w-full"
            >
              <Link href="/dashboard/admin/content-approval">
                View Approval Queue
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Ledger Verification
            </CardTitle>
            <CardDescription>
              Verify or reject pending CPD ledger entries
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              asChild
              className="w-full"
            >
              <Link href="/dashboard/admin/ledger-verification">
                View Pending Entries
              </Link>
            </Button>
          </CardContent>
        </Card>

        {userRole === "admin" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Org Branding
              </CardTitle>
              <CardDescription>
                Configure organisation branding and export reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                asChild
                className="w-full"
              >
                <Link href="/dashboard/admin/org-branding">
                  Configure Branding
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Your Role</CardTitle>
            <CardDescription>Current access level</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant={userRole === "admin" ? "destructive" : "default"}>
              {userRole?.charAt(0).toUpperCase() + userRole?.slice(1)}
            </Badge>
          </CardContent>
        </Card>

        {userRole === "admin" && (
          <Card>
            <CardHeader>
              <CardTitle>Member Role Management</CardTitle>
              <CardDescription>
                Assign admin, reviewer, or member roles to users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/dashboard/admin/member-roles">
                  Manage Member Roles
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
