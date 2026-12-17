import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertTriangle, Info } from "lucide-react"

type MemberCompliance = {
  user_id: string
  full_name: string | null
  reg_no: string | null
  discipline: string | null
  grade: string | null
  org_id: string
  org_name: string | null
  verified_points: number
  pending_points: number
  annual_target: number
  progress_pct: number
  compliance_status: "compliant" | "partial" | "non_compliant"
}

type CourseCompletionRate = {
  course_id: string
  course_title: string | null
  stream_slug: string | null
  stream_title: string | null
  enrolled_count: number
  passed_count: number
  completion_rate_pct: number
  cpd_hours: number | null
  pass_mark: number | null
}

type MemberSkillGap = {
  user_id: string
  full_name: string | null
  org_id: string
  category: string | null
  entry_count: number
  total_points: number | null
  total_hours: number | null
}

function statusVariant(status: string) {
  switch (status) {
    case "compliant": return "default"
    case "partial": return "secondary"
    case "non_compliant": return "destructive"
    default: return "outline"
  }
}

function complianceLabel(status: string) {
  switch (status) {
    case "compliant": return "Compliant"
    case "partial": return "Partial"
    case "non_compliant": return "Non-Compliant"
    default: return status
  }
}

export default async function CompliancePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/sign-in")
  }

  const currentYear = new Date().getFullYear()

  // Fetch compliance data (defensive - views may not exist yet)
  let complianceData: MemberCompliance[] = []
  let complianceError: string | null = null

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabaseAny = supabase as any

  const { data: complianceRaw, error: complianceErr } = await supabaseAny
    .from("member_compliance")
    .select("*")
    .order("full_name", { ascending: true })

  if (complianceErr) {
    complianceError = `member_compliance view not available: ${complianceErr.message}. Run the Phase 2 migration to enable compliance analytics.`
  } else {
    complianceData = (complianceRaw ?? []) as unknown as MemberCompliance[]
  }

  // Fetch course completion rates (defensive)
  let completionData: CourseCompletionRate[] = []
  let completionError: string | null = null

  const { data: completionRaw, error: completionErr } = await supabaseAny
    .from("course_completion_rates")
    .select("*")
    .order("completion_rate_pct", { ascending: false })

  if (completionErr) {
    completionError = `course_completion_rates view not available: ${completionErr.message}. Run the Phase 2 migration to enable completion analytics.`
  } else {
    completionData = (completionRaw ?? []) as unknown as CourseCompletionRate[]
  }

  // Fetch skill-gap data (defensive)
  let skillGapData: MemberSkillGap[] = []
  let skillGapError: string | null = null

  const { data: skillGapRaw, error: skillGapErr } = await supabaseAny
    .from("member_skill_gaps")
    .select("*")
    .order("total_points", { ascending: false })

  if (skillGapErr) {
    skillGapError = `member_skill_gaps view not available: ${skillGapErr.message}. Run the Phase 2 migration to enable skill-gap analytics.`
  } else {
    skillGapData = (skillGapRaw ?? []) as unknown as MemberSkillGap[]
  }

  const migrationPending = !!(complianceError || completionError || skillGapError)

  const compliantCount = complianceData.filter((c) => c.compliance_status === "compliant").length
  const partialCount = complianceData.filter((c) => c.compliance_status === "partial").length
  const nonCompliantCount = complianceData.filter((c) => c.compliance_status === "non_compliant").length
  const totalMembers = complianceData.length

  // Aggregate skill gaps by category for heatmap
  const categoryMap = new Map<string, { count: number; points: number; hours: number }>()
  skillGapData.forEach((gap) => {
    if (!gap.category) return
    const existing = categoryMap.get(gap.category) || { count: 0, points: 0, hours: 0 }
    existing.count += gap.entry_count
    existing.points += Number(gap.total_points ?? 0)
    existing.hours += Number(gap.total_hours ?? 0)
    categoryMap.set(gap.category, existing)
  })

  const categories = Array.from(categoryMap.entries()).map(([cat, data]) => ({
    category: cat,
    count: data.count,
    points: data.points,
    hours: data.hours,
  }))

  const maxPoints = Math.max(0, ...categories.map((c) => c.points), 1)
  const maxHours = Math.max(0, ...categories.map((c) => c.hours), 1)

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Compliance & Analytics</h1>
          <p className="text-muted-foreground">
            Member compliance summary, course completion rates, and CPD category coverage
          </p>
        </div>
        <Link href="/dashboard/admin" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          ← Back to admin
        </Link>
      </div>

      {migrationPending && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-900">Phase 2 Migration Pending</h3>
              <p className="text-sm text-yellow-800">
                Some analytics views do not exist yet in the database. Apply the Phase 2 migration
                to enable compliance reporting. Until then, all tables below will be empty.
              </p>
            </div>
            <Button variant="outline" size="sm">
              View migration SQL
            </Button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <CardDescription>Members with profiles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalMembers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Compliant</CardTitle>
            <CardDescription>Met annual target</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{compliantCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Partial</CardTitle>
            <CardDescription>In progress toward target</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{partialCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Non-Compliant</CardTitle>
            <CardDescription>No verified points yet</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{nonCompliantCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Member Compliance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Member Compliance Summary ({currentYear})</CardTitle>
          <CardDescription>
            Verified points vs annual target per member
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead className="text-center">Reg. No.</TableHead>
                  <TableHead className="text-center">Discipline / Grade</TableHead>
                  <TableHead className="text-center">Verified Pts</TableHead>
                  <TableHead className="text-center">Target</TableHead>
                  <TableHead className="text-center">Progress</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {complianceData.length > 0 ? (
                  complianceData.map((member) => (
                    <TableRow key={member.user_id}>
                      <TableCell>
                        <div className="font-medium">{member.full_name ?? "Unnamed"}</div>
                        <p className="text-xs text-muted-foreground">{member.org_name ?? "—"}</p>
                      </TableCell>
                      <TableCell className="text-center text-sm">
                        {member.reg_no ?? "—"}
                      </TableCell>
                      <TableCell className="text-center text-sm">
                        {[member.discipline, member.grade].filter(Boolean).join(" / ") || "—"}
                      </TableCell>
                      <TableCell className="text-center text-sm tabular-nums">
                        {member.verified_points.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-center text-sm tabular-nums">
                        {member.annual_target}
                      </TableCell>
                      <TableCell className="text-center text-sm tabular-nums">
                        {member.progress_pct.toFixed(0)}%
                      </TableCell>
                      <TableCell className="text-center text-sm">
                        <Badge variant={statusVariant(member.compliance_status)}>
                          {complianceLabel(member.compliance_status)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      {complianceError ? (
                        <span>No compliance data available. {complianceError}</span>
                      ) : (
                        "No members found."
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            asChild
            variant="outline"
            size="sm"
            disabled={migrationPending}
          >
            <Link href="/dashboard/admin/compliance/export">Export CSV</Link>
          </Button>
        </CardFooter>
      </Card>

      {/* Course Completion Rates */}
      <Card>
        <CardHeader>
          <CardTitle>Course Completion Rates</CardTitle>
          <CardDescription>
            Enrolment vs pass rate per course
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead className="text-center">Stream</TableHead>
                  <TableHead className="text-center">Enrolled</TableHead>
                  <TableHead className="text-center">Passed</TableHead>
                  <TableHead className="text-center">Completion Rate</TableHead>
                  <TableHead className="text-center">CPD Hrs</TableHead>
                  <TableHead className="text-center">Pass Mark</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {completionData.length > 0 ? (
                  completionData.map((course) => (
                    <TableRow key={course.course_id}>
                      <TableCell className="font-medium">{course.course_title ?? "Untitled"}</TableCell>
                      <TableCell className="text-center text-sm">{course.stream_title ?? "—"}</TableCell>
                      <TableCell className="text-center text-sm">{course.enrolled_count}</TableCell>
                      <TableCell className="text-center text-sm">{course.passed_count}</TableCell>
                      <TableCell className="text-center text-sm tabular-nums">
                        {course.completion_rate_pct.toFixed(0)}%
                      </TableCell>
                      <TableCell className="text-center text-sm">
                        {course.cpd_hours?.toFixed(1) ?? "—"}
                      </TableCell>
                      <TableCell className="text-center text-sm">
                        {course.pass_mark?.toFixed(0) ?? "—"}%
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      {completionError ? (
                        <span>No completion data available. {completionError}</span>
                      ) : (
                        "No courses found."
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Skill-Gap Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>CPD Category Skill-Gap Heatmap</CardTitle>
          <CardDescription>
            Verified points intensity by CPD category across all members
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categories.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>CPD Category</TableHead>
                    <TableHead className="text-center">Entries</TableHead>
                    <TableHead className="text-center">Total Points</TableHead>
                    <TableHead className="text-center">Total Hours</TableHead>
                    <TableHead className="text-center">Coverage Intensity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map((cat) => {
                    const pointsIntensity = Math.round((cat.points / maxPoints) * 100)
                    const hoursIntensity = Math.round((cat.hours / maxHours) * 100)
                    const avgIntensity = Math.round((pointsIntensity + hoursIntensity) / 2)

                    return (
                      <TableRow key={cat.category}>
                        <TableCell className="font-medium">{cat.category}</TableCell>
                        <TableCell className="text-center text-sm">{cat.count}</TableCell>
                        <TableCell className="text-center text-sm tabular-nums">
                          {cat.points.toFixed(1)}
                        </TableCell>
                        <TableCell className="text-center text-sm tabular-nums">
                          {cat.hours.toFixed(1)}
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{avgIntensity}%</span>
                            <div
                              className="h-2 w-full rounded-full bg-muted overflow-hidden"
                              title={`${cat.category}: ${avgIntensity}% intensity (${cat.points.toFixed(1)} pts, ${cat.hours.toFixed(1)} hrs, ${cat.count} entries)`}
                            >
                              <div
                                className="h-full bg-blue-600 transition-all"
                                style={{ width: `${Math.min(avgIntensity, 100)}%` }}
                              />
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Info className="h-6 w-6 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                {skillGapError ? skillGapError : "No skill-gap data available."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
