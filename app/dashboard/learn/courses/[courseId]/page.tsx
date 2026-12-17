import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, Award, Check, Clock, Lock, Target } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import CourseQuiz from "@/components/course-quiz"
import { ProgressRing } from "@/components/progress-ring"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export default async function CoursePage({
  params,
}: Readonly<{ params: Promise<{ courseId: string }> }>) {
  const { courseId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/sign-in")

  const { data: course } = await supabase
    .from("courses")
    .select("id, stream_id, title, summary, cpd_hours, pass_mark, status")
    .eq("id", courseId)
    .maybeSingle()
  if (!course) redirect("/dashboard/learn")

  const [{ data: cards }, { data: done }, { data: stats }, { data: stream }] = await Promise.all([
    supabase.from("cards").select("id, title, estimated_minutes, sort_order, status").eq("course_id", courseId).order("sort_order"),
    supabase.from("card_progress").select("card_id").eq("user_id", user.id),
    supabase.from("my_course_progress").select("passed, best_score").eq("course_id", courseId).maybeSingle(),
    supabase.from("streams").select("slug, title").eq("id", course.stream_id).maybeSingle(),
  ])

  const list = cards ?? []
  const doneIds = new Set((done ?? []).map((d) => d.card_id))
  const approved = list.filter((c) => c.status === "approved")
  const doneCount = approved.filter((c) => doneIds.has(c.id)).length
  const pct = approved.length ? (doneCount / approved.length) * 100 : 0
  const passed = !!stats?.passed
  const quizUnlocked = course.status === "approved" && approved.length > 0 && doneCount >= approved.length
  const nextCard = approved.find((c) => !doneIds.has(c.id)) ?? approved[0]

  const { data: questions } = quizUnlocked
    ? await supabase.from("quiz_questions").select("id, prompt, options, sort_order").eq("course_id", courseId).order("sort_order")
    : { data: [] }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <Link
        href={stream ? `/dashboard/learn/${stream.slug}` : "/dashboard/learn"}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {stream?.title ?? "All streams"}
      </Link>

      <section className="overflow-hidden rounded-2xl border border-border bg-linear-to-br from-primary/10 via-card to-card">
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <ProgressRing value={passed ? 100 : pct} size={112} stroke={9} tone={passed ? "success" : "primary"} label={`${Math.round(pct)} percent of cards completed`}>
            {passed ? (
              <Award className="h-8 w-8 text-success" />
            ) : (
              <>
                <span className="text-2xl font-semibold tabular-nums">{Math.round(pct)}%</span>
                <span className="text-[11px] text-muted-foreground">cards</span>
              </>
            )}
          </ProgressRing>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{course.title}</h1>
              {course.summary && <p className="mt-1.5 text-muted-foreground">{course.summary}</p>}
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-2.5 py-1">
                <Clock className="h-3.5 w-3.5" /> {course.cpd_hours} CPD hours
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-2.5 py-1">
                <Target className="h-3.5 w-3.5" /> Pass mark {course.pass_mark}%
              </span>
              {passed && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 font-medium text-success">
                  <Check className="h-3.5 w-3.5" /> Passed, best {Number(stats?.best_score ?? 0).toFixed(0)}%
                </span>
              )}
            </div>
          </div>
          {nextCard && !quizUnlocked && (
            <Link
              href={`/dashboard/learn/cards/${nextCard.id}`}
              className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
            >
              {doneCount > 0 ? "Continue" : "Start course"}
            </Link>
          )}
        </div>
      </section>

      <section aria-labelledby="cards-heading" className="space-y-3">
        <h2 id="cards-heading" className="text-lg font-semibold">Learning cards</h2>
        <ol className="space-y-2">
          {list.map((c, i) => {
            const isDone = doneIds.has(c.id)
            return (
              <li key={c.id}>
                <Link
                  href={`/dashboard/learn/cards/${c.id}`}
                  className={cn(
                    "group flex items-center gap-4 rounded-xl border bg-card px-4 py-3 transition-all hover:border-primary/40 hover:shadow-xs",
                    isDone ? "border-success/40" : "border-border"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                      isDone ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {isDone ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium group-hover:text-primary">{c.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {c.estimated_minutes} min
                      {c.status !== "approved" && ` · ${c.status === "draft" ? "Draft" : "In review"}`}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">{isDone ? "Done" : ""}</span>
                </Link>
              </li>
            )
          })}
          {list.length === 0 && <p className="text-sm text-muted-foreground">No cards in this course yet.</p>}
        </ol>
      </section>

      <section aria-labelledby="quiz-heading" className="space-y-3">
        <h2 id="quiz-heading" className="text-lg font-semibold">Quiz</h2>
        {quizUnlocked && (questions ?? []).length > 0 ? (
          <CourseQuiz courseId={course.id} questions={questions ?? []} passMark={course.pass_mark} alreadyPassed={passed} />
        ) : (
          <Card>
            <CardContent className="flex items-center gap-3 p-5 text-sm text-muted-foreground">
              <Lock className="h-4 w-4 shrink-0" />
              {course.status !== "approved"
                ? "This course is not published yet."
                : `Complete all ${approved.length} cards to unlock the quiz (${doneCount} done).`}
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  )
}
