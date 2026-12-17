import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ArrowLeft, CheckCircle2, Clock, Play } from "lucide-react"

export default async function StreamPage({
  params,
}: Readonly<{ params: Promise<{ streamSlug: string }> }>) {
  const { streamSlug } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/sign-in")
  }

  const { data: stream, error: streamError } = await supabase
    .from("streams")
    .select("id, slug, title, description")
    .eq("slug", streamSlug)
    .eq("status", "approved")
    .single()

  if (streamError || !stream) {
    redirect("/dashboard/learn")
  }

  const [{ data: courses, error: coursesError }, { data: progress }] =
    await Promise.all([
      supabase
        .from("courses")
        .select("id, slug, title, summary, pass_mark, cpd_hours, sort_order, status")
        .eq("stream_id", stream.id)
        .eq("status", "approved")
        .order("sort_order", { ascending: true }),
      supabase
        .from("my_course_progress")
        .select("*")
        .eq("stream_id", stream.id),
    ])

  const courseList = courses ?? []
  const progressMap = new Map((progress ?? []).map((p) => [p.course_id, p]))

  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-4">
        <Link
          href="/dashboard/learn"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors w-fit"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to streams</span>
        </Link>
        <div>
          <h2 className="text-xl font-bold tracking-tight">{stream.title}</h2>
          <p className="text-sm text-muted-foreground">{stream.description}</p>
        </div>
      </div>

      {coursesError && (
        <p className="text-sm text-destructive">
          Could not load courses: {coursesError.message}
        </p>
      )}

      {courseList.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center space-y-2">
            <p className="text-sm font-medium text-foreground">
              No approved courses in this stream yet
            </p>
            <p className="text-xs text-muted-foreground max-w-sm">
              Courses appear here once authored and approved through the review queue[cite: 12, 13].
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courseList.map((course) => {
            const courseProgress = progressMap.get(course.id)
            const passed = courseProgress?.passed ?? false
            const cardsDone = Number(courseProgress?.cards_done ?? 0)
            const cardsTotal = Number(courseProgress?.cards_total ?? 0)
            const pct =
              cardsTotal > 0
                ? Math.min(Math.round((cardsDone / cardsTotal) * 100), 100)
                : 0

            return (
              <Link
                key={course.id}
                href={`/dashboard/learn/cards/${course.id}`}
                className="group block focus:outline-none"
              >
                <Card
                  className={cn(
                    "h-full flex flex-col justify-between transition-all duration-150 hover:border-primary/50 hover:shadow-xs group-focus-visible:ring-2 group-focus-visible:ring-ring",
                    passed ? "border-emerald-500/50" : ""
                  )}
                >
                  <CardHeader className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base font-semibold tracking-tight group-hover:text-primary transition-colors">
                        {course.title}
                      </CardTitle>
                      {passed ? (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-emerald-600">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Passed</span>
                        </span>
                      ) : (
                        <Play className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
                      )}
                    </div>
                    <CardDescription className="text-xs sm:text-sm line-clamp-3">
                      {course.summary}
                    </CardDescription>
                  </CardHeader>

                  <CardFooter className="flex-col items-stretch gap-2.5 pt-4 border-t border-border/60">
                    <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                      <div className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span>{Number(course.cpd_hours)} hrs</span>
                      </div>
                      <div className="text-center">
                        <span>Pass: {course.pass_mark}%</span>
                      </div>
                      <div className="text-right">
                        <span>
                          {cardsDone}/{cardsTotal} cards
                        </span>
                      </div>
                    </div>

                    {cardsTotal > 0 && (
                      <div
                        role="progressbar"
                        aria-label={`${course.title} card completion`}
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-1.5 w-full rounded-full bg-muted overflow-hidden"
                      >
                        <div
                          className="h-full bg-emerald-500 transition-all duration-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </CardFooter>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}