import Link from "next/link"
import { redirect } from "next/navigation"
import { ChevronRight, Clock } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import CardActions from "@/components/card-actions"
import { MarkdownLite } from "@/components/markdown-lite"

export default async function CardPage({
  params,
}: Readonly<{ params: Promise<{ cardId: string }> }>) {
  const { cardId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/sign-in")

  const { data: card } = await supabase
    .from("cards")
    .select("id, course_id, title, body_md, estimated_minutes, status")
    .eq("id", cardId)
    .maybeSingle()
  if (!card) redirect("/dashboard/learn")

  const [{ data: course }, { data: siblings }, { data: done }] = await Promise.all([
    supabase.from("courses").select("id, title, stream_id").eq("id", card.course_id).maybeSingle(),
    supabase.from("cards").select("id, title, sort_order, status").eq("course_id", card.course_id).order("sort_order"),
    supabase.from("card_progress").select("card_id").eq("user_id", user.id),
  ])
  const { data: stream } = course
    ? await supabase.from("streams").select("slug, title").eq("id", course.stream_id).maybeSingle()
    : { data: null }

  const list = siblings ?? []
  const doneIds = new Set((done ?? []).map((d) => d.card_id))
  const index = list.findIndex((c) => c.id === card.id)
  const prev = index > 0 ? list[index - 1] : null
  const next = index >= 0 && index < list.length - 1 ? list[index + 1] : null
  const courseHref = `/dashboard/learn/courses/${card.course_id}`
  const doneCount = list.filter((c) => doneIds.has(c.id)).length

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        <Link href="/dashboard/learn" className="hover:text-foreground">Learn</Link>
        {stream && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/dashboard/learn/${stream.slug}`} className="hover:text-foreground">{stream.title}</Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={courseHref} className="hover:text-foreground">{course?.title ?? "Course"}</Link>
      </nav>

      <header className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Card {index + 1} of {list.length}</span>
            <span>{doneCount} of {list.length} completed</span>
          </div>
          <div className="flex gap-1" aria-hidden="true">
            {list.map((c) => (
              <span
                key={c.id}
                className={
                  "h-1.5 flex-1 rounded-full " +
                  (c.id === card.id ? "bg-primary" : doneIds.has(c.id) ? "bg-success" : "bg-muted")
                }
              />
            ))}
          </div>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{card.title}</h1>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          {card.estimated_minutes} min read
          {card.status !== "approved" && (
            <span className="ml-2 rounded-full bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning">
              {card.status === "draft" ? "Draft preview" : "In review"}
            </span>
          )}
        </p>
      </header>

      <article className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <MarkdownLite source={card.body_md} />
      </article>

      <CardActions
        cardId={card.id}
        approved={card.status === "approved"}
        complete={doneIds.has(card.id)}
        prevHref={prev ? `/dashboard/learn/cards/${prev.id}` : null}
        nextHref={next ? `/dashboard/learn/cards/${next.id}` : null}
        courseHref={courseHref}
      />
    </div>
  )
}
