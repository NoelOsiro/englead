import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Clock, FileText } from "lucide-react"

export default async function LearnPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/sign-in")
  }

  const { data: streams } = await supabase
    .from("streams")
    .select("id, slug, title, description, sort_order, status")
    .eq("status", "approved")
    .order("sort_order", { ascending: true })

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Learn</h1>
          <p className="text-muted-foreground">
            Browse streams, read cards, and complete quizzes to earn CPD points.
          </p>
        </div>
      </div>

      {(streams ?? []).length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-muted-foreground">No learning streams available yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(streams ?? []).map((stream) => (
            <Link
              key={stream.id}
              href={`/learn/${stream.slug}`}
              className="group block"
            >
              <Card className="hover:border-primary/50 transition-colors">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{stream.title}</CardTitle>
                    <BookOpen className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <CardDescription>{stream.description}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      <FileText className="mr-1.5 h-4 w-4" />
                      Approved content
                    </span>
                    <span>
                      <Clock className="mr-1.5 h-4 w-4" />
                      Stream {stream.sort_order}
                    </span>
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
