import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, Play } from "lucide-react"

export default async function StreamPage({
  params,
}: Readonly<{ params: Promise<{ streamSlug: string }> }>) {
  const { streamSlug } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/sign-in")
  }

  const { data: stream } = await supabase
    .from("streams")
    .select("id, slug, title, description")
    .eq("slug", streamSlug)
    .eq("status", "approved")
    .single()

  if (!stream) {
    redirect("/dashboard/learn")
  }

  const { data: courses } = await supabase
    .from("courses")
    .select("id, slug, title, summary, pass_mark, cpd_hours, sort_order, status")
    .eq("stream_id", stream.id)
    .eq("status", "approved")
    .order("sort_order", { ascending: true })

  const { data: progress } = await supabase
    .from("my_course_progress")
    .select("*")
    .eq("stream_id", stream.id)

  const progressMap = new Map(
    (progress ?? []).map((p) => [p.course_id, p])
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Link
          href="/dashboard/learn"
          className="text-sm text-muted-foreground hover:text-primary transition-colors w-fit"
        >
          ← Back to streams
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{stream.title}</h1>
          <p className="text-muted-foreground">{stream.description}</p>
        </div>
      </div>

      {(courses ?? []).length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-muted-foreground">No courses available in this stream yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(courses ?? []).map((course) => {
            const courseProgress = progressMap.get(course.id)
            const passed = courseProgress?.passed ?? false
            const cardsDone = courseProgress?.cards_done ?? 0
            const cardsTotal = courseProgress?.cards_total ?? 0

            return (
              <Link
                key={course.id}
                href={`/dashboard/learn/cards/${course.id}`}
                className="group block"
              >
                <Card
                  className={cn(
                    "h-full flex flex-col justify-between hover:border-primary/50 transition-colors",
                    passed ? "border-green-500/50" : ""
                  )}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg">{course.title}</CardTitle>
                      {passed ? (
                        <span className="shrink-0 text-xs font-medium text-green-600">
                          ✓ Passed
                        </span>
                      ) : (
                        <Play className="h-5 w-5 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
                      )}
                    </div>
                    <CardDescription>{course.summary}</CardDescription>
                  </CardHeader>

                  <CardFooter className="flex-col items-stretch gap-2">
                    <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 shrink-0" />
                        <span>{course.cpd_hours} hrs</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span>Pass: {course.pass_mark}%</span>
                      </div>
                      <div className="flex items-center justify-end gap-1">
                        <span>
                          {cardsDone}/{cardsTotal} cards
                        </span>
                      </div>
                    </div>

                    {cardsTotal > 0 && (
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-green-500 transition-all"
                          style={{
                            width: `${Math.min(
                              (cardsDone / cardsTotal) * 100,
                              100
                            )}%`,
                          }}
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