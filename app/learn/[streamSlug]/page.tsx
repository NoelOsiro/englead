import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, Play } from "lucide-react"

export default async function StreamPage({
  params,
}: Readonly<{ params: { streamSlug: string } }>) {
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
    .eq("slug", params.streamSlug)
    .eq("status", "approved")
    .single()

  if (!stream) {
    redirect("/learn")
  }

  const { data: courses } = await supabase
    .from("courses")
    .select("id, slug, title, summary, pass_mark, cpd_hours, sort_order, status")
    .eq("stream_id", stream.id)
    .eq("status", "approved")
    .order("sort_order", { ascending: true })

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <Link href="/learn" className="text-sm text-muted-foreground hover:text-primary transition-colors">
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
          {(courses ?? []).map((course) => (
            <Link
              key={course.id}
              href={`/learn/cards/${course.id}`}
              className="group block"
            >
              <Card className="hover:border-primary/50 transition-colors">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{course.title}</CardTitle>
                    <Play className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <CardDescription>{course.summary}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{course.cpd_hours} hrs</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>Pass: {course.pass_mark}%</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>Course {course.sort_order}</span>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
