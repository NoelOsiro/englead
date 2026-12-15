import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, BookOpen, CheckCircle2, Layers } from "lucide-react"

export default async function LearnPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/sign-in")
  }

  const [{ data: streams, error: streamsError }, { data: progress }] = await Promise.all([
    supabase
      .from("streams")
      .select("id, slug, title, description, sort_order, status")
      .eq("status", "approved")
      .order("sort_order", { ascending: true }),
    supabase.from("my_course_progress").select("*"),
  ])

  const approvedStreams = streams ?? []
  const progressRows = progress ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-border pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Learning Streams</h2>
          <p className="text-sm text-muted-foreground">
            Work through approved cards and pass quizzes to credit CPD points automatically.
          </p>
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          {approvedStreams.length} {approvedStreams.length === 1 ? "stream" : "streams"} available
        </span>
      </div>

      {streamsError && (
        <p className="text-sm text-destructive">
          Could not load streams: {streamsError.message}
        </p>
      )}

      {approvedStreams.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader className="items-center text-center py-12">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">No approved streams yet</CardTitle>
            <CardDescription className="max-w-md">
              Content appears here once streams, courses, and cards are approved through review[cite: 12, 13].
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {approvedStreams.map((stream) => {
            const streamProgress = progressRows.filter((row) => row.stream_id === stream.id)
            const passedCount = streamProgress.filter((row) => row.passed).length
            const totalTrackedCourses = streamProgress.length

            return (
              <Link
                key={stream.id}
                href={`/dashboard/learn/${stream.slug}`}
                className="group block focus:outline-none"
              >
                <Card className="h-full flex flex-col justify-between border-border transition-all duration-150 hover:border-primary/50 hover:shadow-xs group-focus-visible:ring-2 group-focus-visible:ring-ring">
                  <CardHeader className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <Badge variant="secondary" className="text-[11px] font-normal">
                        Stream {stream.sort_order}
                      </Badge>
                    </div>

                    <div className="space-y-1">
                      <CardTitle className="text-base font-semibold tracking-tight group-hover:text-primary transition-colors">
                        {stream.title}
                      </CardTitle>
                      <CardDescription className="text-xs sm:text-sm leading-relaxed line-clamp-3">
                        {stream.description}
                      </CardDescription>
                    </div>
                  </CardHeader>

                  <CardFooter className="pt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      {passedCount > 0 ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>
                            {passedCount}/{totalTrackedCourses || passedCount} passed
                          </span>
                        </>
                      ) : (
                        <>
                          <Layers className="h-3.5 w-3.5 shrink-0" />
                          <span>Approved</span>
                        </>
                      )}
                    </span>

                    <span className="inline-flex items-center gap-1 font-medium text-foreground group-hover:text-primary transition-colors">
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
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