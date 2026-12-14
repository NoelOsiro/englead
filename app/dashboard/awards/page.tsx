import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Database } from "@/app/types/database.types"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Award, Trophy, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

type CpdMemberSummary = Database["public"]["Views"]["cpd_member_summary"]["Row"]
type CpdTarget = Database["public"]["Tables"]["cpd_targets"]["Row"]

const awards = [
  {
    title: "Bronze",
    icon: Trophy,
    threshold: 10,
    description: "Earned 10+ CPD points",
    color: "text-amber-600 border-amber-200 bg-amber-50 dark:bg-amber-900/20",
  },
  {
    title: "Silver",
    icon: Trophy,
    threshold: 25,
    description: "Earned 25+ CPD points",
    color: "text-slate-600 border-slate-200 bg-slate-50 dark:bg-slate-900/20",
  },
  {
    title: "Gold",
    icon: Award,
    threshold: 50,
    description: "Earned 50+ CPD points",
    color: "text-yellow-600 border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20",
  },
  {
    title: "Platinum",
    icon: ShieldCheck,
    threshold: 100,
    description: "Earned 100+ CPD points",
    color: "text-emerald-600 border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20",
  },
]

export default async function AwardsPage() {
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/sign-in")
  }

  const currentYear = new Date().getFullYear()

  const { data: summary } = await supabase
    .from("cpd_member_summary")
    .select("*")
    .eq("user_id", user.id)
    .eq("year", currentYear)
    .maybeSingle<CpdMemberSummary>()

  const { data: targets } = await supabase
    .from("cpd_targets")
    .select("annual_points, grade")
    .eq("org_id", summary?.org_id ?? "")
    .maybeSingle<CpdTarget>()

  const verifiedPoints = summary?.verified_points ?? 0
  const pendingPoints = summary?.pending_points ?? 0
  const annualTarget = targets?.annual_points ?? 0
  const progress = annualTarget > 0 ? Math.min((verifiedPoints / annualTarget) * 100, 100) : 0

  const unlockedAwards = awards.filter((a) => verifiedPoints >= a.threshold)
  const nextAward = awards.find((a) => verifiedPoints < a.threshold)

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Awards</h1>
          <p className="text-muted-foreground">
            Your CPD achievements and recognition
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Verified Points</CardTitle>
            <CardDescription>Approved CPD points this year</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{verifiedPoints} pts</div>
          </CardContent>
          <CardFooter>
            <div className="w-full bg-secondary/20 rounded-full h-2">
              <div className={`h-2 rounded-full bg-primary transition-all ${progress > 0 ? `w-[${progress}%]` : "w-0"}`} />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {progress.toFixed(0)}% of {annualTarget} annual target
            </p>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Pending Points</CardTitle>
            <CardDescription>Awaiting verification</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-secondary">{pendingPoints} pts</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Current Rank</CardTitle>
            <CardDescription>Based on verified points</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {unlockedAwards.length > 0 ? unlockedAwards[unlockedAwards.length - 1].title : "Member"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
          <CardDescription>Unlocked CPD awards</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            {awards.map((award) => {
              const unlocked = unlockedAwards.includes(award)
              const Icon = award.icon
              return (
                <Card key={award.title} className={cn(
                  "p-4 text-center transition-colors",
                  unlocked ? "bg-primary text-primary-foreground border border-primary" : "bg-muted/50 border border-secondary"
                )}>
                  <div className="mx-auto mb-2">
                    <Icon className={cn("h-8 w-8", unlocked ? "text-primary-foreground" : "text-muted-foreground")} />
                  </div>
                  <h3 className="font-semibold">{award.title}</h3>
                  <p className="text-xs">{award.description}</p>
                  <p className="text-xs mt-1">
                    {verifiedPoints >= award.threshold ? "Unlocked" : `${award.threshold} pts required`}
                  </p>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {nextAward && (
        <Card>
          <CardHeader>
            <CardTitle>Next Award</CardTitle>
            <CardDescription>Keep earning points</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <Trophy className="h-8 w-8 text-primary" />
            <div>
              <p className="font-medium">{nextAward.title} Award</p>
              <p className="text-sm text-muted-foreground">
                {nextAward.threshold - verifiedPoints} more points needed
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
