import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, ArrowRight, Award, Check, Clock } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { ProgressRing } from "@/components/progress-ring"
import { cn } from "@/lib/utils"

export default async function StreamPage({
  params,
}: Readonly<{ params: Promise<{ streamSlug: string }> }>) {
  const { streamSlug } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/sign-in")

  const { data: stream } = await supabase
    .from("streams")
    .select("id, slug, title, description")
    .eq("slug", streamSlug)
    .eq("status", "approved")
    .maybeSingle()
  if (!stream) redirect("/dashboard/learn")

  const [{ data: courses }, { data: progress }] = await Promise.all([
    supabase
      .from("courses")
      .select("id, title, summary, pass_mark, cpd_hours, sort_order")
      .eq("stream_id", stream.id)
      .eq("status", "approved")
      .order("sort_order"),
    supabase.from("my_course_progress").select("*").eq("stream_id", stream.id),
  ])

  const list = courses ?? []
  const byCourse = new Map((progress ?? []).map((p) => [p.course_id, p]))
  const passedCount = list.filter((c) => byCourse.get(c.id)?.passed).length
  const totalHours = list.reduce((sum, c) => sum + Number(c.cpd_hours), 0)

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <Link href="/dashboard/learn" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All streams
      </Link>

      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{stream.title}</h1>
        {stream.description && <p className="max-w-2xl text-muted-foreground">{stream.description}</p>}
        <p className="text-sm text-muted-foreground">
          {list.length} {list.length === 1 ? "course" : "courses"} · {totalHours.toFixed(1)} CPD hours · {passedCount} passed
        </p>
      </header>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
          No courses are published in this stream yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((course) => {
            const p = byCourse.get(course.id)
            const total = Number(p?.cards_total ?? 0)
            const done = Number(p?.cards_done ?? 0)
            const passed = !!p?.passed
            const pct = passed ? 100 : total ? (done / total) * 100 : 0
            const state = passed ? "Passed" : done > 0 ? "In progress" : "Not started"
            return (
              <Link
                key={course.id}
                href={`/dashboard/learn/courses/${course.id}`}
                className={cn(
                  "group flex gap-5 rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring",
                  passed ? "border-success/40" : "border-border"
                )}
              >
                <ProgressRing value={pct} size={72} stroke={7} tone={passed ? "success" : "primary"} label={`${Math.round(pct)} percent complete`}>
                  {passed ? <Award className="h-6 w-6 text-success" /> : <span className="text-sm font-semibold tabular-nums">{Math.round(pct)}%</span>}
                </ProgressRing>
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="font-semibold leading-snug group-hover:text-primary">{course.title}</h2>
                    {course.summary && <p className="line-clamp-2 text-sm text-muted-foreground">{course.summary}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{course.cpd_hours} hrs</span>
                    <span>{done}/{total} cards</span>
                    <span className={cn("inline-flex items-center gap-1 font-medium", passed && "text-success")}>
                      {passed && <Check className="h-3.5 w-3.5" />}{state}
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1 font-medium text-foreground">
                      {passed ? "Review" : done > 0 ? "Continue" : "Start"}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
